import { AYAHS, Ayah, SURAHS } from "@/src/data/ayahs";
import { Difficulty, Question, QuizMode } from "@/src/types";

// Madinah Mushaf juz starting pages (1-indexed absolute Mushaf page).
// Used to convert an absolute page → "X. Cüzün Y. Sayfası" relative pages
// because Hifz students reason about page numbers inside a juz, not the
// global 1-604 Mushaf index.
const JUZ_START_PAGE: Record<number, number> = {
  1: 1, 2: 22, 3: 42, 4: 62, 5: 82, 6: 102, 7: 121, 8: 142, 9: 162, 10: 182,
  11: 201, 12: 222, 13: 242, 14: 262, 15: 282, 16: 302, 17: 322, 18: 342, 19: 362, 20: 382,
  21: 402, 22: 422, 23: 442, 24: 462, 25: 482, 26: 502, 27: 522, 28: 542, 29: 562, 30: 582,
};

function pageWithinJuz(absolutePage: number, juz: number): number {
  const start = JUZ_START_PAGE[juz] ?? 1;
  return Math.max(1, absolutePage - start + 1);
}

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function pickDistractors<T>(pool: T[], correct: T, count: number, eq?: (a: T, b: T) => boolean): T[] {
  const isEq = eq ?? ((a, b) => a === b);
  const filtered = pool.filter((p) => !isEq(p, correct));
  return shuffle(filtered).slice(0, count);
}

function buildOptions<T>(correct: T, distractors: T[], toStr: (v: T) => string): { options: string[]; correctIndex: number } {
  const all = shuffle([correct, ...distractors]);
  const options = all.map(toStr);
  const correctIndex = all.indexOf(correct);
  return { options, correctIndex };
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function findAyah(id: string): Ayah | undefined {
  return AYAHS.find((a) => a.id === id);
}

// Page → ayahs map (deterministic ordering)
function ayahsByPage(): Map<number, Ayah[]> {
  const m = new Map<number, Ayah[]>();
  for (const a of AYAHS) {
    if (!m.has(a.page)) m.set(a.page, []);
    m.get(a.page)!.push(a);
  }
  for (const [k, list] of m.entries()) {
    list.sort((x, y) =>
      x.surahNumber === y.surahNumber ? x.ayahNumber - y.ayahNumber : x.surahNumber - y.surahNumber,
    );
    m.set(k, list);
  }
  return m;
}

const PAGES_INDEX = ayahsByPage();

function firstAyahOfPage(page: number): Ayah | undefined {
  const list = PAGES_INDEX.get(page);
  return list?.[0];
}

function lastAyahOfPage(page: number): Ayah | undefined {
  const list = PAGES_INDEX.get(page);
  return list?.[list.length - 1];
}

function splitArabicPrompt(ayah: Ayah): { shown: string; hidden: string } {
  const words = ayah.arabic.split(" ");
  if (words.length <= 2) {
    return { shown: words[0], hidden: words.slice(1).join(" ") };
  }
  const cut = Math.max(1, Math.floor(words.length / 2));
  return {
    shown: words.slice(0, cut).join(" "),
    hidden: words.slice(cut).join(" "),
  };
}

// ---- Question key for deduplication / recent tracking ----
export function questionKey(q: Question): string {
  return `${q.mode}:${q.ayahId}${q.ayahIdSecondary ? `+${q.ayahIdSecondary}` : ""}:${q.options[q.correctIndex]}`;
}

// ---- Individual mode generators ----
function genContinue(difficulty: Difficulty): Question {
  const ayah = rand(AYAHS.filter((a) => a.arabic.split(" ").length >= 2));
  const { shown, hidden } = splitArabicPrompt(ayah);
  const distractorPool = AYAHS.filter((x) => x.id !== ayah.id).map((x) => {
    const parts = x.arabic.split(" ");
    return parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" ");
  });
  const distractors = pickDistractors(distractorPool, hidden, 3);
  const { options, correctIndex } = buildOptions(hidden, distractors, (v) => v);
  return {
    id: uid(),
    mode: "continue",
    ayahId: ayah.id,
    prompt: "Ayetin devamı hangisidir?",
    arabicPrompt: shown,
    promptCaption: "DEVAM ETTİRİLECEK BÖLÜM",
    options,
    correctIndex,
    explanation: `${ayah.surahName} Suresi, ${ayah.ayahNumber}. ayet`,
    difficulty,
  };
}

function genPrevious(difficulty: Difficulty): Question | null {
  const candidates = AYAHS.filter((a) => findAyah(`${a.surahNumber}:${a.ayahNumber - 1}`));
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const previous = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber - 1}`)!;
  const distractors = pickDistractors(
    AYAHS.filter((x) => x.id !== previous.id),
    previous,
    3,
    (a, b) => a.id === b.id,
  );
  const { options, correctIndex } = buildOptions(previous, distractors, (v) => v.arabic);
  return {
    id: uid(),
    mode: "previous",
    ayahId: ayah.id,
    prompt: "Bu ayetin önceki ayeti hangisidir?",
    arabicPrompt: ayah.arabic,
    promptCaption: "VERİLEN AYET",
    options,
    correctIndex,
    explanation: `${ayah.surahName} ${ayah.ayahNumber - 1}. ayet`,
    difficulty,
  };
}

function genNext(difficulty: Difficulty): Question | null {
  const candidates = AYAHS.filter((a) => findAyah(`${a.surahNumber}:${a.ayahNumber + 1}`));
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const next = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber + 1}`)!;
  const distractors = pickDistractors(
    AYAHS.filter((x) => x.id !== next.id),
    next,
    3,
    (a, b) => a.id === b.id,
  );
  const { options, correctIndex } = buildOptions(next, distractors, (v) => v.arabic);
  return {
    id: uid(),
    mode: "next",
    ayahId: ayah.id,
    prompt: "Bu ayetin sonraki ayeti hangisidir?",
    arabicPrompt: ayah.arabic,
    promptCaption: "VERİLEN AYET",
    options,
    correctIndex,
    explanation: `${ayah.surahName} ${ayah.ayahNumber + 1}. ayet`,
    difficulty,
  };
}

function genSurah(difficulty: Difficulty): Question {
  const ayah = rand(AYAHS);
  const correct = SURAHS.find((s) => s.number === ayah.surahNumber)!;
  const distractors = pickDistractors(SURAHS, correct, 3, (a, b) => a.number === b.number);
  // Surah name only — NO verse counts, NO Arabic in parentheses (per user request)
  const { options, correctIndex } = buildOptions(correct, distractors, (v) => v.name);
  return {
    id: uid(),
    mode: "surah",
    ayahId: ayah.id,
    prompt: "Bu ayet hangi sureden?",
    arabicPrompt: ayah.arabic,
    promptCaption: "AYET METNİ",
    options,
    correctIndex,
    explanation: `${ayah.surahName} Suresi, ${ayah.ayahNumber}. ayet`,
    difficulty,
  };
}

function genJuz(difficulty: Difficulty): Question {
  const ayah = rand(AYAHS);
  const correct = ayah.juz;
  const allJuz = Array.from({ length: 30 }, (_, i) => i + 1);
  const distractors = pickDistractors(allJuz, correct, 3);
  const { options, correctIndex } = buildOptions(correct, distractors, (v) => `${v}. Cüz`);
  return {
    id: uid(),
    mode: "juz",
    ayahId: ayah.id,
    prompt: "Bu ayet hangi cüzde?",
    arabicPrompt: ayah.arabic,
    promptCaption: "AYET METNİ",
    options,
    correctIndex,
    explanation: `${ayah.juz}. Cüz - ${ayah.surahName} ${ayah.ayahNumber}`,
    difficulty,
  };
}

function genPageStart(difficulty: Difficulty): Question | null {
  const pages = Array.from(PAGES_INDEX.keys());
  if (pages.length < 4) return null;

  // 70% — Show a page-START verse, ask which juz+page it belongs to.
  // 30% — Show "X. Cüz, Y. sayfa", ask which VERSE starts it. (legacy variant)
  const askJuzPage = Math.random() < 0.7;

  if (askJuzPage) {
    const page = rand(pages);
    const correctAyah = firstAyahOfPage(page)!;
    const correctRel = pageWithinJuz(page, correctAyah.juz);
    const correct = { juz: correctAyah.juz, page, rel: correctRel };
    const wrongPages = pickDistractors(pages, page, 3);
    const distractors = wrongPages.map((p) => {
      const sample = firstAyahOfPage(p);
      const j = sample?.juz ?? correctAyah.juz;
      return { juz: j, page: p, rel: pageWithinJuz(p, j) };
    });
    const { options, correctIndex } = buildOptions(
      correct,
      distractors,
      (v) => `${v.juz}. Cüz — ${v.rel}. Sayfa`,
    );
    return {
      id: uid(),
      mode: "page_start",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi cüzün hangi sayfasının başındadır?",
      arabicPrompt: correctAyah.arabic,
      promptCaption: "SAYFA BAŞI AYETİ",
      options,
      correctIndex,
      explanation: `${correctAyah.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
      difficulty,
    };
  }

  // Legacy variant: which verse starts the given (juz, page)
  const page = rand(pages);
  const correct = firstAyahOfPage(page)!;
  const rel = pageWithinJuz(page, correct.juz);
  const otherFirsts = pages
    .filter((p) => p !== page)
    .map((p) => firstAyahOfPage(p)!)
    .filter(Boolean);
  const distractors = pickDistractors(otherFirsts, correct, 3, (a, b) => a.id === b.id);
  while (distractors.length < 3) {
    const extra = pickDistractors(
      AYAHS,
      correct,
      3 - distractors.length,
      (a, b) => a.id === b.id || distractors.some((d) => d.id === a.id),
    );
    distractors.push(...extra);
  }
  const { options, correctIndex } = buildOptions(correct, distractors.slice(0, 3), (v) => v.arabic);
  return {
    id: uid(),
    mode: "page_start",
    ayahId: correct.id,
    prompt: `${correct.juz}. cüzün ${rel}. sayfasının başlangıç ayeti hangisidir?`,
    promptCaption: `${correct.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${correct.juz}. Cüz ${rel}. Sayfa başı: ${correct.surahName} ${correct.ayahNumber}`,
    difficulty,
  };
}

function genPageEnd(difficulty: Difficulty): Question | null {
  const pages = Array.from(PAGES_INDEX.keys());
  if (pages.length < 4) return null;

  // 70% — Show page-END verse, ask which juz+page. 30% — legacy variant.
  const askJuzPage = Math.random() < 0.7;

  if (askJuzPage) {
    const page = rand(pages);
    const correctAyah = lastAyahOfPage(page)!;
    const correctRel = pageWithinJuz(page, correctAyah.juz);
    const correct = { juz: correctAyah.juz, page, rel: correctRel };
    const wrongPages = pickDistractors(pages, page, 3);
    const distractors = wrongPages.map((p) => {
      const sample = lastAyahOfPage(p);
      const j = sample?.juz ?? correctAyah.juz;
      return { juz: j, page: p, rel: pageWithinJuz(p, j) };
    });
    const { options, correctIndex } = buildOptions(
      correct,
      distractors,
      (v) => `${v.juz}. Cüz — ${v.rel}. Sayfa`,
    );
    return {
      id: uid(),
      mode: "page_end",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi cüzün hangi sayfasının sonundadır?",
      arabicPrompt: correctAyah.arabic,
      promptCaption: "SAYFA SONU AYETİ",
      options,
      correctIndex,
      explanation: `${correctAyah.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
      difficulty,
    };
  }

  // Legacy variant: which verse ends the given (juz, page)
  const page = rand(pages);
  const correct = lastAyahOfPage(page)!;
  const rel = pageWithinJuz(page, correct.juz);
  const otherLasts = pages
    .filter((p) => p !== page)
    .map((p) => lastAyahOfPage(p)!)
    .filter(Boolean);
  const distractors = pickDistractors(otherLasts, correct, 3, (a, b) => a.id === b.id);
  while (distractors.length < 3) {
    const extra = pickDistractors(
      AYAHS,
      correct,
      3 - distractors.length,
      (a, b) => a.id === b.id || distractors.some((d) => d.id === a.id),
    );
    distractors.push(...extra);
  }
  const { options, correctIndex } = buildOptions(correct, distractors.slice(0, 3), (v) => v.arabic);
  return {
    id: uid(),
    mode: "page_end",
    ayahId: correct.id,
    prompt: `${correct.juz}. cüzün ${rel}. sayfasının bitiş ayeti hangisidir?`,
    promptCaption: `${correct.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${correct.juz}. Cüz ${rel}. Sayfa sonu: ${correct.surahName} ${correct.ayahNumber}`,
    difficulty,
  };
}

function surahNameOf(ayah: Ayah): string {
  return ayah.surahName;
}

function genSimilar(difficulty: Difficulty): Question | null {
  // Pick two distinct ayahs from DIFFERENT surahs so the answer pair is meaningful.
  const surahsWithAyahs = Array.from(new Set(AYAHS.map((a) => a.surahNumber)));
  if (surahsWithAyahs.length < 4) return null;
  const [sA, sB] = shuffle(surahsWithAyahs).slice(0, 2);
  const ayahA = rand(AYAHS.filter((a) => a.surahNumber === sA));
  const ayahB = rand(AYAHS.filter((a) => a.surahNumber === sB));

  const correctPair: [string, string] = [surahNameOf(ayahA), surahNameOf(ayahB)];
  const pairKey = correctPair.join("|");

  // Random wrong pairs from other surahs
  const wrongPairs = new Set<string>();
  let safety = 30;
  while (wrongPairs.size < 3 && safety-- > 0) {
    const [a, b] = shuffle(surahsWithAyahs).slice(0, 2);
    const aN = SURAHS.find((s) => s.number === a)?.name;
    const bN = SURAHS.find((s) => s.number === b)?.name;
    if (!aN || !bN) continue;
    const key = `${aN}|${bN}`;
    if (key !== pairKey && !wrongPairs.has(key) && !wrongPairs.has(`${bN}|${aN}`)) {
      wrongPairs.add(key);
    }
  }
  const distractors = Array.from(wrongPairs).map((k) => k.split("|") as [string, string]);
  const { options, correctIndex } = buildOptions(
    correctPair,
    distractors,
    (v) => `${v[0]} — ${v[1]}`,
  );

  return {
    id: uid(),
    mode: "similar",
    ayahId: ayahA.id,
    ayahIdSecondary: ayahB.id,
    prompt: "Bu iki ayet hangi surelerdendir?",
    arabicPrompt: ayahA.arabic,
    arabicPromptSecondary: ayahB.arabic,
    promptCaption: "İKİ AYET — SİRAYLA",
    options,
    correctIndex,
    explanation: `${ayahA.surahName} ${ayahA.ayahNumber} & ${ayahB.surahName} ${ayahB.ayahNumber}`,
    difficulty,
  };
}

// ---- Public API ----
export function generateQuestion(mode: QuizMode, difficulty: Difficulty = "medium"): Question {
  let q: Question | null = null;
  switch (mode) {
    case "continue":
      q = genContinue(difficulty);
      break;
    case "previous":
      q = genPrevious(difficulty);
      break;
    case "next":
      q = genNext(difficulty);
      break;
    case "surah":
      q = genSurah(difficulty);
      break;
    case "juz":
      q = genJuz(difficulty);
      break;
    case "page_start":
      q = genPageStart(difficulty);
      break;
    case "page_end":
      q = genPageEnd(difficulty);
      break;
    case "similar":
      q = genSimilar(difficulty);
      break;
  }
  // Fall back to "continue" if a mode failed (very unlikely with our dataset)
  return q ?? genContinue(difficulty);
}

/**
 * Generate a quiz of `count` questions for `mode`.
 * Avoids repeating questions whose keys are in `avoidKeys` (recent history),
 * and also avoids duplicates within the same session.
 * If the mode has fewer unique questions than `count`, returns the maximum
 * unique set possible — never loops forever.
 */
export function generateQuiz(
  mode: QuizMode,
  count: number,
  difficulty: Difficulty = "medium",
  avoidKeys: string[] = [],
): Question[] {
  const out: Question[] = [];
  const localSeen = new Set<string>();
  const avoidSet = new Set(avoidKeys);
  const maxAttempts = count * 20;
  let attempts = 0;
  let consecutiveDupes = 0;
  const DUPE_LIMIT = count * 6; // bail once we hit a dead pool

  while (out.length < count && attempts < maxAttempts && consecutiveDupes < DUPE_LIMIT) {
    attempts += 1;
    const q = generateQuestion(mode, difficulty);
    const key = questionKey(q);
    if (localSeen.has(key)) {
      consecutiveDupes += 1;
      continue;
    }
    if (avoidSet.has(key) && attempts < maxAttempts - count) {
      // Recent — skip if we still have budget. Don't count as dead pool.
      continue;
    }
    consecutiveDupes = 0;
    localSeen.add(key);
    out.push(q);
  }

  // If we still don't have enough but did exit cleanly, do a final pass
  // that IGNORES the avoid set (cap by attempts so we still can't loop).
  let extraAttempts = 0;
  while (out.length < count && extraAttempts < count * 6) {
    extraAttempts += 1;
    const q = generateQuestion(mode, difficulty);
    const key = questionKey(q);
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(q);
  }

  return out;
}

export function generateExam(
  count: number,
  difficulty: Difficulty = "medium",
  avoidKeys: string[] = [],
): Question[] {
  // Weighted to favour priority modes (Sayfa Başı, Sayfa Sonu, Sure, Cüz).
  const weighted: QuizMode[] = [
    "page_start", "page_start",
    "page_end", "page_end",
    "surah", "surah",
    "juz", "juz",
    "continue",
    "previous",
    "next",
    "similar",
  ];
  const out: Question[] = [];
  const localSeen = new Set<string>();
  const avoidSet = new Set(avoidKeys);
  const maxAttempts = count * 20;
  let attempts = 0;
  let consecutiveDupes = 0;
  const DUPE_LIMIT = count * 6;
  while (out.length < count && attempts < maxAttempts && consecutiveDupes < DUPE_LIMIT) {
    attempts += 1;
    const q = generateQuestion(rand(weighted), difficulty);
    const key = questionKey(q);
    if (localSeen.has(key)) {
      consecutiveDupes += 1;
      continue;
    }
    if (avoidSet.has(key) && attempts < maxAttempts - count) continue;
    consecutiveDupes = 0;
    localSeen.add(key);
    out.push(q);
  }
  let extraAttempts = 0;
  while (out.length < count && extraAttempts < count * 6) {
    extraAttempts += 1;
    const q = generateQuestion(rand(weighted), difficulty);
    const key = questionKey(q);
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(q);
  }
  return out;
}
