import asyncio
from playwright.async_api import async_playwright

URL = "https://hafiz-exam-1.preview.emergentagent.com"

async def main():
    pw = await async_playwright().start()
    b = await pw.chromium.launch()
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    page = await ctx.new_page()
    await page.goto(URL + "/settings", wait_until="networkidle", timeout=180000)
    await page.wait_for_selector('[data-testid="theme-dark"]', timeout=90000)
    await page.click('[data-testid="theme-dark"]', force=True)
    await page.wait_for_timeout(1500)
    keys = await page.evaluate("Object.keys(localStorage)")
    print("localStorage keys:", keys)
    val = await page.evaluate("localStorage.getItem('hafiz.settings.v1')")
    print("settings raw:", repr(val)[:300])
    await b.close(); await pw.stop()

asyncio.run(main())
