import {
  AYAH_BY_ID,
  Ayah,
  AYAHS_BY_JUZ,
  AYAHS_BY_PAGE,
  isBasmala,
  NON_BASMALA_AYAHS,
  SURAHS,
  firstAyahOfPage as rawFirstAyahOfPage,
  firstAyahOfSurah,
  lastAyahOfPage as rawLastAyahOfPage,
  lastAyahOfSurah as rawLastAyahOfSurah,
  pageWithinJuz,
  truncateAyahWords,
} from "@/src/data/ayahs";
import { Difficulty, Question, QuizMode } from "@/src/types";
import { AyahScope, allQuranScope } from "@/src/utils/memorization-range";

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
  return AYAH_BY_ID.get(id);
}

function firstAyahOfPage(page: number): Ayah | undefined {
  return rawFirstAyahOfPage(page);
}

function lastAyahOfPage(page: number): Ayah | undefined {
  return rawLastAyahOfPage(page);
}

function lastAyahOfSurah(surahNumber: number): Ayah | undefined {
  return rawLastAyahOfSurah(surahNumber);
}

// Surahs in Juz 30 whose FIRST ayah is in Juz 30 (used for Juz 30 page_start).
const JUZ30_SURAH_STARTS: number[] = Array.from(
  new Set(
    SURAHS.filter((s) => firstAyahOfSurah(s.number)?.juz === 30).map((s) => s.number),
  ),
);

// Surahs in Juz 30 whose LAST ayah is in Juz 30 (used for Juz 30 page_end).
const JUZ30_SURAH_ENDS: number[] = Array.from(
  new Set(
    SURAHS.filter((s) => lastAyahOfSurah(s.number)?.juz === 30).map((s) => s.number),
  ),
);

function surahName(n: number): string {
  return SURAHS.find((s) => s.number === n)?.name ?? "";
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

// ---- Scope helpers ----
// When the user restricts the memorization range, we still want distractor
// options to feel Quran-shaped, so distractors are drawn from the scope
// first and only fall back to the whole Quran if the scope is too tight.
function poolWithFallback<T>(primary: T[], fallback: T[], min: number): T[] {
  if (primary.length >= min) return primary;
  const seen = new Set(primary);
  const merged: T[] = [...primary];
  for (const x of fallback) {
    if (!seen.has(x)) {
      merged.push(x);
      seen.add(x);
    }
  }
  return merged;
}

// ---- Individual mode generators (scope-aware) ----
function genContinue(scope: AyahScope, difficulty: Difficulty): Question | null {
  const cand = scope.ayahs.filter((a) => a.arabic.split(" ").length >= 2);
  if (cand.length === 0) return null;
  const ayah = rand(cand);
  const { shown, hidden } = splitArabicPrompt(ayah);

  const scopeTails = scope.ayahs
    .filter((x) => x.id !== ayah.id)
    .map((x) => {
      const parts = x.arabic.split(" ");
      return parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" ");
    });
  const globalTails = NON_BASMALA_AYAHS.filter((x) => x.id !== ayah.id).map((x) => {
    const parts = x.arabic.split(" ");
    return parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" ");
  });
  const pool = poolWithFallback(scopeTails, globalTails, 4);
  const distractors = pickDistractors(pool, hidden, 3);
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

function genPrevious(scope: AyahScope, difficulty: Difficulty): Question | null {
  const candidates = scope.ayahs.filter((a) => {
    const prev = findAyah(`${a.surahNumber}:${a.ayahNumber - 1}`);
    return prev && !isBasmala(prev.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const previous = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber - 1}`)!;
  const scopePool = scope.ayahs.filter((x) => x.id !== previous.id);
  const globalPool = NON_BASMALA_AYAHS.filter((x) => x.id !== previous.id);
  const pool = poolWithFallback(scopePool, globalPool, 4);
  const distractors = pickDistractors(pool, previous, 3, (a, b) => a.id === b.id);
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

function genNext(scope: AyahScope, difficulty: Difficulty): Question | null {
  const candidates = scope.ayahs.filter((a) => {
    const nx = findAyah(`${a.surahNumber}:${a.ayahNumber + 1}`);
    return nx && !isBasmala(nx.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const next = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber + 1}`)!;
  const scopePool = scope.ayahs.filter((x) => x.id !== next.id);
  const globalPool = NON_BASMALA_AYAHS.filter((x) => x.id !== next.id);
  const pool = poolWithFallback(scopePool, globalPool, 4);
  const distractors = pickDistractors(pool, next, 3, (a, b) => a.id === b.id);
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

function genSurah(scope: AyahScope, difficulty: Difficulty): Question | null {
  if (scope.ayahs.length === 0) return null;
  const ayah = rand(scope.ayahs);
  const correct = SURAHS.find((s) => s.number === ayah.surahNumber)!;
  // If the scope covers only a handful of surahs, use them as the primary
  // distractor pool — feels more focused. Fall back to the full list of
  // surahs when we can't form 4 distinct options.
  const scopeSurahs = scope.surahs
    .map((n) => SURAHS.find((s) => s.number === n)!)
    .filter(Boolean);
  const pool = poolWithFallback(scopeSurahs, SURAHS, 4);
  const distractors = pickDistractors(pool, correct, 3, (a, b) => a.number === b.number);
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

function genJuz(scope: AyahScope, difficulty: Difficulty): Question | null {
  if (scope.ayahs.length === 0) return null;
  const ayah = rand(scope.ayahs);
  const correct = ayah.juz;
  // Distractor pool: prefer scope juzs when there are enough of them,
  // otherwise use all 30 so the four options are always distinct.
  const pool = poolWithFallback(scope.juzs, Array.from({ length: 30 }, (_, i) => i + 1), 4);
  const distractors = pickDistractors(pool, correct, 3);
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

// ---------- page_start ----------
function genPageStart(scope: AyahScope, difficulty: Difficulty): Question | null {
  if (AYAHS_BY_PAGE.size < 4) return null;

  // When scope is All-Quran, keep original juz-random behaviour so the
  // Juz 30 surah-based branch still surfaces sometimes.
  if (scope.isAll) {
    const juz = rand(scope.juzs);
    if (juz === 30) return genPageStartJuz30Surahs(difficulty);
    return genPageStartJuzPages(juz, difficulty);
  }

  // Scoped mode: always treat as page-based, regardless of juz. This is
  // what a hifz student wants — "which page starts with this ayah in my
  // last 5 pages?" — never "which surah?".
  return genPageStartFromPages(scope, difficulty);
}

function genPageStartFromPages(scope: AyahScope, difficulty: Difficulty): Question | null {
  const pages = scope.pages;
  if (pages.length < 2) return null;
  const askByAyah = Math.random() < 0.7;

  if (askByAyah) {
    const page = rand(pages);
    const correctAyah = firstAyahOfPage(page);
    if (!correctAyah) return null;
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
      (v) => `${v.juz}. Cüzün ${v.rel}. Sayfası`,
    );
    return {
      id: uid(),
      mode: "page_start",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi cüzün hangi sayfasının başındadır?",
      arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
      promptCaption: "SAYFA BAŞI AYETİ",
      options,
      correctIndex,
      explanation: `${correctAyah.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
      difficulty,
    };
  }

  const page = rand(pages);
  const correct = firstAyahOfPage(page);
  if (!correct) return null;
  const rel = pageWithinJuz(page, correct.juz);
  const otherFirsts = pages
    .filter((p) => p !== page)
    .map((p) => firstAyahOfPage(p)!)
    .filter(Boolean);
  const distractors = pickDistractors(otherFirsts, correct, 3, (a, b) => a.id === b.id);
  const { options, correctIndex } = buildOptions(
    correct,
    distractors.slice(0, 3),
    (v) => truncateAyahWords(v.arabic, 7),
  );
  return {
    id: uid(),
    mode: "page_start",
    ayahId: correct.id,
    prompt: `${correct.juz}. Cüzün ${rel}. Sayfasının başlangıç ayeti hangisidir?`,
    promptCaption: `${correct.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${correct.juz}. Cüz ${rel}. Sayfa başı: ${correct.surahName} ${correct.ayahNumber}`,
    difficulty,
  };
}

function genPageStartJuz30Surahs(difficulty: Difficulty): Question | null {
  if (JUZ30_SURAH_STARTS.length < 4) return null;
  const askJuzSurah = Math.random() < 0.7;

  if (askJuzSurah) {
    const correctSurah = rand(JUZ30_SURAH_STARTS);
    const correctAyah = firstAyahOfSurah(correctSurah)!;
    const distractorSurahs = pickDistractors(JUZ30_SURAH_STARTS, correctSurah, 3);
    const { options, correctIndex } = buildOptions(
      correctSurah,
      distractorSurahs,
      (n) => `${surahName(n)} Suresi`,
    );
    return {
      id: uid(),
      mode: "page_start",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi surenin başıdır?",
      arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
      promptCaption: "SURE BAŞI AYETİ",
      options,
      correctIndex,
      explanation: `${surahName(correctSurah)} Suresi'nin ilk ayeti`,
      difficulty,
    };
  }

  const correctSurah = rand(JUZ30_SURAH_STARTS);
  const correct = firstAyahOfSurah(correctSurah)!;
  const distractorSurahs = pickDistractors(JUZ30_SURAH_STARTS, correctSurah, 3);
  const distractors = distractorSurahs.map((n) => firstAyahOfSurah(n)!).filter(Boolean);
  const { options, correctIndex } = buildOptions(
    correct,
    distractors,
    (v) => truncateAyahWords(v.arabic, 7),
  );
  return {
    id: uid(),
    mode: "page_start",
    ayahId: correct.id,
    prompt: `${surahName(correctSurah)} Suresi'nin başlangıç ayeti hangisidir?`,
    promptCaption: `${surahName(correctSurah).toUpperCase()} SURESİ`,
    options,
    correctIndex,
    explanation: `${surahName(correctSurah)} Suresi başı`,
    difficulty,
  };
}

function genPageStartJuzPages(juz: number, difficulty: Difficulty): Question | null {
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = Array.from(new Set(juzAyahs.map((a) => a.page)));
  if (juzPages.length < 4) return null;
  const scope: AyahScope = {
    isAll: false,
    ayahs: juzAyahs.filter((a) => !isBasmala(a.arabic)),
    pages: juzPages,
    juzs: [juz],
    surahs: Array.from(new Set(juzAyahs.map((a) => a.surahNumber))),
    label: `${juz}. Cüz`,
    description: `${juz}. Cüz`,
  };
  return genPageStartFromPages(scope, difficulty);
}

// ---------- page_end ----------
function genPageEnd(scope: AyahScope, difficulty: Difficulty): Question | null {
  if (AYAHS_BY_PAGE.size < 4) return null;

  if (scope.isAll) {
    const juz = rand(scope.juzs);
    if (juz === 30) return genPageEndJuz30Surahs(difficulty);
    return genPageEndJuzPages(juz, difficulty);
  }

  return genPageEndFromPages(scope, difficulty);
}

function genPageEndFromPages(scope: AyahScope, difficulty: Difficulty): Question | null {
  const pages = scope.pages;
  if (pages.length < 2) return null;
  const askByAyah = Math.random() < 0.7;

  if (askByAyah) {
    const page = rand(pages);
    const correctAyah = lastAyahOfPage(page);
    if (!correctAyah) return null;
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
      (v) => `${v.juz}. Cüzün ${v.rel}. Sayfası`,
    );
    return {
      id: uid(),
      mode: "page_end",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi cüzün hangi sayfasının sonundadır?",
      arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
      promptCaption: "SAYFA SONU AYETİ",
      options,
      correctIndex,
      explanation: `${correctAyah.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
      difficulty,
    };
  }

  const page = rand(pages);
  const correct = lastAyahOfPage(page);
  if (!correct) return null;
  const rel = pageWithinJuz(page, correct.juz);
  const otherLasts = pages
    .filter((p) => p !== page)
    .map((p) => lastAyahOfPage(p)!)
    .filter(Boolean);
  const distractors = pickDistractors(otherLasts, correct, 3, (a, b) => a.id === b.id);
  const { options, correctIndex } = buildOptions(
    correct,
    distractors.slice(0, 3),
    (v) => truncateAyahWords(v.arabic, 7),
  );
  return {
    id: uid(),
    mode: "page_end",
    ayahId: correct.id,
    prompt: `${correct.juz}. Cüzün ${rel}. Sayfasının bitiş ayeti hangisidir?`,
    promptCaption: `${correct.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${correct.juz}. Cüz ${rel}. Sayfa sonu: ${correct.surahName} ${correct.ayahNumber}`,
    difficulty,
  };
}

function genPageEndJuz30Surahs(difficulty: Difficulty): Question | null {
  if (JUZ30_SURAH_ENDS.length < 4) return null;
  const askJuzSurah = Math.random() < 0.7;

  if (askJuzSurah) {
    const correctSurah = rand(JUZ30_SURAH_ENDS);
    const correctAyah = lastAyahOfSurah(correctSurah)!;
    const distractorSurahs = pickDistractors(JUZ30_SURAH_ENDS, correctSurah, 3);
    const { options, correctIndex } = buildOptions(
      correctSurah,
      distractorSurahs,
      (n) => `${surahName(n)} Suresi`,
    );
    return {
      id: uid(),
      mode: "page_end",
      ayahId: correctAyah.id,
      prompt: "Bu ayet hangi surenin son ayetidir?",
      arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
      promptCaption: "SURE SONU AYETİ",
      options,
      correctIndex,
      explanation: `${surahName(correctSurah)} Suresi'nin son ayeti`,
      difficulty,
    };
  }

  const correctSurah = rand(JUZ30_SURAH_ENDS);
  const correct = lastAyahOfSurah(correctSurah)!;
  const distractorSurahs = pickDistractors(JUZ30_SURAH_ENDS, correctSurah, 3);
  const distractors = distractorSurahs.map((n) => lastAyahOfSurah(n)!).filter(Boolean);
  const { options, correctIndex } = buildOptions(
    correct,
    distractors,
    (v) => truncateAyahWords(v.arabic, 7),
  );
  return {
    id: uid(),
    mode: "page_end",
    ayahId: correct.id,
    prompt: `${surahName(correctSurah)} Suresi'nin son ayeti hangisidir?`,
    promptCaption: `${surahName(correctSurah).toUpperCase()} SURESİ`,
    options,
    correctIndex,
    explanation: `${surahName(correctSurah)} Suresi sonu`,
    difficulty,
  };
}

function genPageEndJuzPages(juz: number, difficulty: Difficulty): Question | null {
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = Array.from(new Set(juzAyahs.map((a) => a.page)));
  if (juzPages.length < 4) return null;
  const scope: AyahScope = {
    isAll: false,
    ayahs: juzAyahs.filter((a) => !isBasmala(a.arabic)),
    pages: juzPages,
    juzs: [juz],
    surahs: Array.from(new Set(juzAyahs.map((a) => a.surahNumber))),
    label: `${juz}. Cüz`,
    description: `${juz}. Cüz`,
  };
  return genPageEndFromPages(scope, difficulty);
}

// ---------- similar ----------
function genSimilar(scope: AyahScope, difficulty: Difficulty): Question | null {
  const surahsWithAyahs = scope.surahs;
  // Similar-ayahs mode is inherently about *two different surahs*, so if the
  // scope only covers one surah we widen to full Quran for the pair. This
  // keeps the mode useful for very tight ranges.
  const workingSurahs = surahsWithAyahs.length >= 2
    ? surahsWithAyahs
    : Array.from(new Set(NON_BASMALA_AYAHS.map((a) => a.surahNumber)));
  if (workingSurahs.length < 4) {
    if (workingSurahs.length < 2) return null;
    // fewer than 4 surahs still lets us try — buildOptions will just
    // return a shorter option list.
  }
  const [sA, sB] = shuffle(workingSurahs).slice(0, 2);

  const poolA = scope.ayahs.filter((a) => a.surahNumber === sA);
  const poolB = scope.ayahs.filter((a) => a.surahNumber === sB);
  const ayahA = poolA.length > 0 ? rand(poolA) : rand(NON_BASMALA_AYAHS.filter((a) => a.surahNumber === sA));
  const ayahB = poolB.length > 0 ? rand(poolB) : rand(NON_BASMALA_AYAHS.filter((a) => a.surahNumber === sB));

  const correctPair: [string, string] = [ayahA.surahName, ayahB.surahName];
  const pairKey = correctPair.join("|");

  const wrongPairs = new Set<string>();
  let safety = 30;
  while (wrongPairs.size < 3 && safety-- > 0) {
    const [a, b] = shuffle(workingSurahs).slice(0, 2);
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
export function generateQuestion(
  mode: QuizMode,
  difficulty: Difficulty = "medium",
  scope: AyahScope = allQuranScope(),
): Question {
  let q: Question | null = null;
  switch (mode) {
    case "continue":
      q = genContinue(scope, difficulty);
      break;
    case "previous":
      q = genPrevious(scope, difficulty);
      break;
    case "next":
      q = genNext(scope, difficulty);
      break;
    case "surah":
      q = genSurah(scope, difficulty);
      break;
    case "juz":
      q = genJuz(scope, difficulty);
      break;
    case "page_start":
      q = genPageStart(scope, difficulty);
      break;
    case "page_end":
      q = genPageEnd(scope, difficulty);
      break;
    case "similar":
      q = genSimilar(scope, difficulty);
      break;
  }
  // If a mode failed entirely (very small scope), fall through modes in
  // order of tolerance. If everything fails, fall back to full-quran
  // continue so we always return *something*.
  if (!q) {
    q = genContinue(scope, difficulty)
      || genSurah(scope, difficulty)
      || genContinue(allQuranScope(), difficulty)!;
  }
  return q;
}

export function generateQuiz(
  mode: QuizMode,
  count: number,
  difficulty: Difficulty = "medium",
  avoidKeys: string[] = [],
  scope: AyahScope = allQuranScope(),
): Question[] {
  const out: Question[] = [];
  const localSeen = new Set<string>();
  const avoidSet = new Set(avoidKeys);
  const maxAttempts = count * 20;
  let attempts = 0;
  let consecutiveDupes = 0;
  const DUPE_LIMIT = count * 6;

  while (out.length < count && attempts < maxAttempts && consecutiveDupes < DUPE_LIMIT) {
    attempts += 1;
    const q = generateQuestion(mode, difficulty, scope);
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

  // Final pass ignoring the avoid set so we always try to hit `count`.
  let extraAttempts = 0;
  while (out.length < count && extraAttempts < count * 6) {
    extraAttempts += 1;
    const q = generateQuestion(mode, difficulty, scope);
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
  scope: AyahScope = allQuranScope(),
): Question[] {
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
    const q = generateQuestion(rand(weighted), difficulty, scope);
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
    const q = generateQuestion(rand(weighted), difficulty, scope);
    const key = questionKey(q);
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(q);
  }
  return out;
}
