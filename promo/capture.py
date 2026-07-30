import asyncio, json, datetime, os
from playwright.async_api import async_playwright

URL = "https://hafiz-exam-1.preview.emergentagent.com"
OUT = "/app/promo/raw"
os.makedirs(OUT, exist_ok=True)

# ---------- seed data ----------
completions = {}
for c in range(1, 3):
    for j in range(1, 31):
        completions[f"{c}-{j}"] = 1700000000000
for j in range(1, 7):
    completions[f"3-{j}"] = 1700000000000

settings = {
    "themeMode": "dark",
    "fontScale": 1,
    "soundEnabled": True,
    "memorizationRange": {"kind": "multiple_juz", "singleJuz": 30, "juzStart": 1, "juzEnd": 10, "surahs": []},
    "revisionCycle": {"activeCycle": 3, "activeJuz": 7, "completions": completions},
    "strictDistractors": False,
    "reminder": {"enabled": False, "weekdays": [1, 2, 3, 4, 5, 6, 7], "hour": 20, "minute": 0},
}

today = datetime.date.today()
daily = []
vals = [(24, 21), (30, 26), (18, 16), (36, 31), (28, 25), (40, 36), (22, 20),
        (32, 29), (26, 24), (38, 34), (30, 28), (34, 31), (42, 39), (16, 15)]
for i, (tot, cor) in enumerate(vals):
    d = today - datetime.timedelta(days=len(vals) - 1 - i)
    daily.append({"date": d.isoformat(), "total": tot, "correct": cor, "wrong": tot - cor})

now = int(datetime.datetime.now().timestamp() * 1000)


def mk_session(i, mode, correct, wrong):
    st = now - (i + 1) * 86400000 // 3
    return {"id": f"seed-{i}", "mode": mode, "startedAt": st, "finishedAt": st + 420000,
            "correct": correct, "wrong": wrong, "total": correct + wrong, "answers": []}


sessions = [mk_session(0, "surah", 9, 1), mk_session(1, "page_start", 8, 2),
            mk_session(2, "juz", 10, 0), mk_session(3, "continue", 7, 3)]
last_session = sessions[0]


def mk_mistake(i, mode, prompt, options, ci, si):
    return {"questionId": f"m-{i}", "ayahId": f"2:{140 + i}", "mode": mode,
            "selectedIndex": si, "correct": False, "prompt": prompt,
            "options": options, "correctIndex": ci, "timestamp": now - i * 3600000}


mistakes = [
    mk_mistake(0, "surah", "Bu ayet hangi sureden?",
               ["Bakara Suresi", "Âl-i İmrân Suresi", "Nisâ Suresi", "Mâide Suresi"], 1, 0),
    mk_mistake(1, "juz", "Bu ayet hangi cüzde?",
               ["3. Cüz", "5. Cüz", "7. Cüz", "9. Cüz"], 2, 1),
    mk_mistake(2, "page_start", "Bu ayet hangi sayfanın başındadır?",
               ["Sayfa 84", "Sayfa 92", "Sayfa 103", "Sayfa 117"], 0, 3),
    mk_mistake(3, "surah", "Bu ayet hangi sureden?",
               ["Enfâl Suresi", "Tevbe Suresi", "Yûnus Suresi", "Hûd Suresi"], 1, 2),
]

init = ""
for key, val in [("hafiz.settings.v1", settings), ("hafiz.stats.v1", daily),
                 ("hafiz.sessions.v1", sessions), ("hafiz.mistakes.v1", mistakes),
                 ("hafiz.lastSession.v1", last_session)]:
    # App persists via storage.setItem(key, JSON.stringify(obj)) which JSON.stringify's
    # again -> localStorage holds a double-encoded string. Mimic that exactly.
    init += f"localStorage.setItem({json.dumps(key)}, {json.dumps(json.dumps(json.dumps(val)))});\n"


async def shot(page, name):
    await page.wait_for_timeout(1200)
    await page.screenshot(path=f"{OUT}/{name}.png")
    print("captured", name)


async def main():
    pw = await async_playwright().start()
    browser = await pw.chromium.launch()
    ctx = await browser.new_context(
        viewport={"width": 390, "height": 844}, device_scale_factor=3,
        is_mobile=True, has_touch=True,
        user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
    await ctx.add_init_script(init)
    page = await ctx.new_page()

    # HOME
    await page.goto(URL, wait_until="networkidle", timeout=180000)
    await page.wait_for_selector('[data-testid="mode-card-surah"]', timeout=90000)
    await shot(page, "home")

    # STATS / MISTAKES / SETTINGS
    for route, name, sel in [("/stats", "stats", '[data-testid="stats-screen"]'),
                             ("/mistakes", "mistakes", None),
                             ("/settings", "settings", None)]:
        await page.goto(URL + route, wait_until="networkidle", timeout=120000)
        if sel:
            await page.wait_for_selector(sel, timeout=60000)
        await shot(page, name)

    # QUIZ question — reload fresh sessions until question 1 fits the viewport
    async def options_fit():
        box = await page.locator('[data-testid="option-3"]').bounding_box()
        return box is not None and (box["y"] + box["height"]) < 830

    for i in range(15):
        await page.evaluate("localStorage.removeItem('hafiz.inProgress.v1')")
        await page.goto(URL + "/quiz/surah", wait_until="networkidle", timeout=120000)
        await page.wait_for_selector('[data-testid="option-0"]', timeout=60000)
        await page.wait_for_timeout(400)
        if await options_fit():
            break
    print("question fits:", await options_fit())
    await shot(page, "quiz_question")

    # QUIZ feedback — retry until a correct answer lands
    ok = False
    for i in range(10):
        await page.click('[data-testid="option-0"]', force=True)
        await page.wait_for_timeout(700)
        body = await page.inner_text('[data-testid="quiz-screen"]')
        if "Doğru!" in body:
            ok = True
            break
        await page.click('[data-testid="next-question-btn"]', force=True)
        await page.wait_for_timeout(700)
    print("correct feedback found:", ok)
    await shot(page, "quiz_feedback_top")
    # scroll so the feedback card is visible
    try:
        await page.locator('[data-testid="next-question-btn"]').scroll_into_view_if_needed()
    except Exception as e:
        print("scroll err", e)
    await shot(page, "quiz_feedback")

    await browser.close()
    await pw.stop()

asyncio.run(main())
