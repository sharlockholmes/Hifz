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
import { Question, QuizMode } from "@/src/types";
import {
  hifzJuzPageForMushafPage,
  standardHifzMushafPagesForJuz,
} from "@/src/utils/hifz-juz-page";
import { AyahScope, allQuranScope } from "@/src/utils/memorization-range";

/**
 * Options that affect how every generator behaves.
 *   • strict: distractor pool is limited to `scope.ayahs` only. If the
 *     scope has fewer than 4 items we still return the correct answer
 *     plus whatever distractors are available (never crash).
 */
export interface GenerateOptions {
  strict?: boolean;
}

// ---------------------------------------------------------------------
// Module-level precomputed indexes — computed ONCE, reused across every
// question. This is the single biggest perf win: previously we were
// mapping over 6,236 ayahs on every distractor pick.
// ---------------------------------------------------------------------

/** Cache: absolute page numbers per juz, sorted ascending. */
const PAGES_BY_JUZ = new Map<number, number[]>();
for (const [juz, list] of AYAHS_BY_JUZ.entries()) {
  PAGES_BY_JUZ.set(
    juz,
    Array.from(new Set(list.map((a) => a.page))).sort((a, b) => a - b),
  );
}
function pagesOfJuz(juz: number): number[] {
  return PAGES_BY_JUZ.get(juz) || [];
}

interface PageQuizReference {
  juz: number;
  page: number;
  rel: number;
}

/**
 * Use the canonical twenty-page bands for standard juz page questions.
 * Raw juz metadata is retained only for juz 30 so its established special
 * behaviour is not changed. Dönüş Modu never calls this helper.
 */
function pagesForHifzPageQuiz(scope: AyahScope): number[] {
  const allowedPages = new Set<number>();
  for (const juz of scope.juzs) {
    const standardPages = standardHifzMushafPagesForJuz(juz);
    const pages = standardPages ?? (juz === 30 ? pagesOfJuz(juz) : []);
    for (const page of pages) allowedPages.add(page);
  }
  return scope.pages.filter((page) => allowedPages.has(page));
}

/** Build a label coordinate from the Mushaf page, not a boundary ayah's juz. */
function pageQuizReference(page: number, fallbackJuz: number): PageQuizReference {
  const hifzCoordinate = hifzJuzPageForMushafPage(page);
  if (hifzCoordinate) {
    return { juz: hifzCoordinate.juz, page, rel: hifzCoordinate.pageNumber };
  }
  return { juz: fallbackJuz, page, rel: pageWithinJuz(page, fallbackJuz) };
}

/** Cache: precomputed "second half" tail text per ayah. */
const AYAH_TAIL_BY_ID = new Map<string, string>();
for (const a of NON_BASMALA_AYAHS) {
  const parts = a.arabic.split(" ");
  AYAH_TAIL_BY_ID.set(
    a.id,
    parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" "),
  );
}
function tailOf(a: Ayah): string {
  const cached = AYAH_TAIL_BY_ID.get(a.id);
  if (cached !== undefined) return cached;
  const parts = a.arabic.split(" ");
  return parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" ");
}

/** Cache: all non-basmala tails as a flat array (built lazily). */
let _ALL_TAILS: string[] | null = null;
function allTails(): string[] {
  if (_ALL_TAILS === null) {
    _ALL_TAILS = NON_BASMALA_AYAHS.map((a) => tailOf(a));
  }
  return _ALL_TAILS;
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

function pickDistractors<T>(
  pool: T[],
  correct: T,
  count: number,
  eq?: (a: T, b: T) => boolean,
  key?: (v: T) => string | number,
): T[] {
  const isEq = eq ?? ((a, b) => a === b);
  const filtered = pool.filter((p) => !isEq(p, correct));
  // Dedupe pool items among themselves so a repeated ayah refrain
  // (e.g. Mursalat "وَيْلٌ يَوْمَئِذٍ لِّلْمُكَذِّبِينَ" appearing 10×) can't
  // create visually identical option strings.
  let unique: T[];
  if (key) {
    // O(n) dedup via a Map keyed by an explicit id/text function.
    const seen = new Map<string | number, T>();
    for (const item of filtered) {
      const k = key(item);
      if (!seen.has(k)) seen.set(k, item);
    }
    unique = Array.from(seen.values());
  } else if (!eq) {
    // Default equality — Set gives O(n) dedup for primitives/refs.
    unique = Array.from(new Set(filtered));
  } else {
    // Custom equality without a key extractor — O(n²) fallback. Only
    // safe on small pools.
    unique = [];
    for (const item of filtered) {
      if (!unique.some((u) => isEq(u, item))) unique.push(item);
    }
  }
  return shuffle(unique).slice(0, count);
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
  return `${q.mode}:${q.ayahId}:${q.options[q.correctIndex]}`;
}

// ---- Scope helpers ----
// When the user restricts the memorization range we still want distractor
// options to feel Quran-shaped. In *hybrid* mode (default) we draw from
// the scope first and only widen to the whole Quran when the scope is
// too tight to fill four options. In *strict* mode we never widen, so
// the user only sees ayahs from within their scope even for wrong
// answers — closer to the "revise these 5 pages" mental model.
function poolWithFallback<T>(primary: T[], fallback: T[], min: number, strict: boolean): T[] {
  if (strict) return primary;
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
function genContinue(scope: AyahScope, strict: boolean): Question | null {
  const cand = scope.ayahs.filter((a) => a.arabic.split(" ").length >= 2);
  if (cand.length === 0) return null;
  const ayah = rand(cand);
  const { shown, hidden } = splitArabicPrompt(ayah);

  const scopeTails = scope.ayahs
    .filter((x) => x.id !== ayah.id)
    .map((x) => tailOf(x));
  const globalTails = strict ? [] : allTails();
  const pool = poolWithFallback(scopeTails, globalTails, 4, strict);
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
  };
}

function genPrevious(scope: AyahScope, strict: boolean): Question | null {
  const candidates = scope.ayahs.filter((a) => {
    const prev = findAyah(`${a.surahNumber}:${a.ayahNumber - 1}`);
    return prev && !isBasmala(prev.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const previous = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber - 1}`)!;
  // Filter out ayahs whose Arabic text is identical to the correct answer
  // (e.g. Mursalat's repeated "وَيْلٌۭ يَوْمَئِذٍۢ لِّلْمُكَذِّبِينَ") so the
  // rendered options are always visually distinct.
  const scopePool = scope.ayahs.filter(
    (x) => x.id !== previous.id && x.arabic !== previous.arabic,
  );
  const globalPool = NON_BASMALA_AYAHS.filter(
    (x) => x.id !== previous.id && x.arabic !== previous.arabic,
  );
  const pool = poolWithFallback(scopePool, globalPool, 4, strict);
  const distractors = pickDistractors(pool, previous, 3, (a, b) => a.arabic === b.arabic, (v) => v.arabic);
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
  };
}

function genNext(scope: AyahScope, strict: boolean): Question | null {
  const candidates = scope.ayahs.filter((a) => {
    const nx = findAyah(`${a.surahNumber}:${a.ayahNumber + 1}`);
    return nx && !isBasmala(nx.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const next = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber + 1}`)!;
  const scopePool = scope.ayahs.filter(
    (x) => x.id !== next.id && x.arabic !== next.arabic,
  );
  const globalPool = NON_BASMALA_AYAHS.filter(
    (x) => x.id !== next.id && x.arabic !== next.arabic,
  );
  const pool = poolWithFallback(scopePool, globalPool, 4, strict);
  const distractors = pickDistractors(pool, next, 3, (a, b) => a.arabic === b.arabic, (v) => v.arabic);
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
  };
}

function genSurah(scope: AyahScope, strict: boolean): Question | null {
  if (scope.ayahs.length === 0) return null;
  const ayah = rand(scope.ayahs);
  const correct = SURAHS.find((s) => s.number === ayah.surahNumber)!;
  // If the scope covers only a handful of surahs, use them as the primary
  // distractor pool — feels more focused. Fall back to the full list of
  // surahs when we can't form 4 distinct options.
  const scopeSurahs = scope.surahs
    .map((n) => SURAHS.find((s) => s.number === n)!)
    .filter(Boolean);
  const pool = poolWithFallback(scopeSurahs, SURAHS, 4, strict);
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
  };
}

function genJuz(scope: AyahScope, strict: boolean): Question | null {
  if (scope.ayahs.length === 0) return null;
  const ayah = rand(scope.ayahs);
  const correct = ayah.juz;
  // Distractor pool: prefer scope juzs when there are enough of them,
  // otherwise use all 30 so the four options are always distinct.
  const pool = poolWithFallback(scope.juzs, Array.from({ length: 30 }, (_, i) => i + 1), 4, strict);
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
  };
}

// ---------- Dönüş Modu label helpers ----------
// The Turkish hifz workflow labels the last N pages of a juz with a
// countdown from the end: the very last page is "Son 1. Sayfa", the one
// before it is "Son 2. Sayfa", and so on. This is completely different
// from the generic "X. Cüzün Y. Sayfası" label used everywhere else.
function sonPageLabel(page: number, juz: number): string {
  const juzPages = pagesOfJuz(juz);
  const idx = juzPages.indexOf(page);
  if (idx < 0) return `${juz}. Cüz`;
  const sonIndex = juzPages.length - idx;
  return `${juz}. Cüz - Son ${sonIndex}. Sayfa`;
}

// ---------- page_start ----------
function genPageStart(scope: AyahScope, strict: boolean): Question | null {
  if (AYAHS_BY_PAGE.size < 4) return null;

  // Dönüş Modu: use the "Son N. Sayfa" label format on options and, for
  // juz 30, switch to a surah-based question.
  if (scope.donusModuActiveJuz !== undefined) {
    const juz = scope.donusModuActiveJuz;
    if (juz === 30) return genPageStartJuz30DonusModu(scope);
    return genPageStartDonusModu(scope, juz);
  }

  // When scope is All-Quran, keep original juz-random behaviour so the
  // Juz 30 surah-based branch still surfaces sometimes.
  if (scope.isAll) {
    const juz = rand(scope.juzs);
    if (juz === 30) return genPageStartJuz30Surahs();
    return genPageStartJuzPages(juz);
  }

  // Other scoped modes (single_juz / multiple_juz / individual_surahs)
  // still use the generic page-based path.
  return genPageStartFromPages(scope);
}

/**
 * Dönüş Modu page-start:
 *   • Prompt: the FIRST ayah of ONE OF the scope pages (the "seçilen"
 *     page from the last N pages of the active juz).
 *   • Options: 4 page references in "1. Cüz - Son X. Sayfa" format.
 *   • Distractors: for a 1-page scope we borrow from the rest of the
 *     active juz so the four options are always distinct.
 */
function genPageStartDonusModu(
  scope: AyahScope,
  juz: number,
): Question | null {
  const scopePages = scope.pages.filter((p) => pagesOfJuz(juz).includes(p));
  if (scopePages.length === 0) return null;

  const page = rand(scopePages);
  const correctAyah = firstAyahOfPage(page);
  if (!correctAyah) return null;
  const correctLabel = sonPageLabel(page, juz);

  // Distractors: the other pages of the active juz (not in the scope's
  // correct page). Fall back to all pages if the juz doesn't have enough.
  const juzPages = pagesOfJuz(juz).filter((p) => p !== page);
  const wrongPages = pickDistractors(juzPages, page, 3);
  const distractorLabels = wrongPages.map((p) => sonPageLabel(p, juz));

  const all = shuffle([correctLabel, ...distractorLabels]);
  const correctIndex = all.indexOf(correctLabel);
  return {
    id: uid(),
    mode: "page_start",
    ayahId: correctAyah.id,
    prompt: "Bu ayet hangi sayfanın başındadır?",
    arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
    promptCaption: "SAYFA BAŞI AYETİ",
    options: all,
    correctIndex,
    explanation: `${correctLabel} — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
  };
}

/**
 * Dönüş Modu, Juz 30 (Amma Cüzü) page-start:
 *   • Juz 30 is mostly short surahs — hifz students think of it in terms
 *     of surah names, not page numbers.
 *   • We restrict candidate surahs to those whose FIRST ayah lives on a
 *     page inside the scope.
 *   • Options are the four surah names.
 */
function genPageStartJuz30DonusModu(
  scope: AyahScope,
): Question | null {
  const scopePageSet = new Set(scope.pages);
  const scopedSurahs = JUZ30_SURAH_STARTS.filter((n) => {
    const first = firstAyahOfSurah(n);
    return first && scopePageSet.has(first.page);
  });
  if (scopedSurahs.length === 0) return null;

  const correctSurah = rand(scopedSurahs);
  const correctAyah = firstAyahOfSurah(correctSurah)!;

  // Distractor surahs: prefer other in-scope surahs; fall back to all
  // juz 30 surahs so we can always fill four options (they're still all
  // recognizable amma-cüzü surahs).
  let distractorPool = scopedSurahs.filter((n) => n !== correctSurah);
  if (distractorPool.length < 3) {
    for (const n of JUZ30_SURAH_STARTS) {
      if (n !== correctSurah && !distractorPool.includes(n)) distractorPool.push(n);
    }
  }
  const distractorSurahs = pickDistractors(distractorPool, correctSurah, 3);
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
  };
}

function genPageStartFromPages(scope: AyahScope): Question | null {
  const pages = pagesForHifzPageQuiz(scope);
  if (pages.length < 2) return null;
  const askByAyah = Math.random() < 0.7;

  if (askByAyah) {
    const page = rand(pages);
    const correctAyah = firstAyahOfPage(page);
    if (!correctAyah) return null;
    const correct = pageQuizReference(page, correctAyah.juz);
    const correctRel = correct.rel;
    const wrongPages = pickDistractors(pages, page, 3);
    const distractors = wrongPages.map((p) => {
      const sample = firstAyahOfPage(p);
      return pageQuizReference(p, sample?.juz ?? correct.juz);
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
      explanation: `${correct.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
    };
  }

  const page = rand(pages);
  const correct = firstAyahOfPage(page);
  if (!correct) return null;
  const reference = pageQuizReference(page, correct.juz);
  const rel = reference.rel;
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
    prompt: `${reference.juz}. Cüzün ${rel}. Sayfasının başlangıç ayeti hangisidir?`,
    promptCaption: `${reference.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${reference.juz}. Cüz ${rel}. Sayfa başı: ${correct.surahName} ${correct.ayahNumber}`,
  };
}

function genPageStartJuz30Surahs(): Question | null {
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
  };
}

function genPageStartJuzPages(juz: number): Question | null {
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = (standardHifzMushafPagesForJuz(juz) ?? pagesOfJuz(juz))
    .filter((page) => AYAHS_BY_PAGE.has(page));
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
  return genPageStartFromPages(scope);
}

// ---------- page_end ----------
function genPageEnd(scope: AyahScope, strict: boolean): Question | null {
  if (AYAHS_BY_PAGE.size < 4) return null;

  if (scope.donusModuActiveJuz !== undefined) {
    const juz = scope.donusModuActiveJuz;
    if (juz === 30) return genPageEndJuz30DonusModu(scope);
    return genPageEndDonusModu(scope, juz);
  }

  if (scope.isAll) {
    const juz = rand(scope.juzs);
    if (juz === 30) return genPageEndJuz30Surahs();
    return genPageEndJuzPages(juz);
  }

  return genPageEndFromPages(scope);
}

/**
 * Dönüş Modu page-end:
 *   • Prompt: the LAST ayah of ONE OF the scope pages.
 *   • Options: 4 page references in "1. Cüz - Son X. Sayfa" format.
 */
function genPageEndDonusModu(
  scope: AyahScope,
  juz: number,
): Question | null {
  const scopePages = scope.pages.filter((p) => pagesOfJuz(juz).includes(p));
  if (scopePages.length === 0) return null;

  const page = rand(scopePages);
  const correctAyah = lastAyahOfPage(page);
  if (!correctAyah) return null;
  const correctLabel = sonPageLabel(page, juz);

  const juzPages = pagesOfJuz(juz).filter((p) => p !== page);
  const wrongPages = pickDistractors(juzPages, page, 3);
  const distractorLabels = wrongPages.map((p) => sonPageLabel(p, juz));

  const all = shuffle([correctLabel, ...distractorLabels]);
  const correctIndex = all.indexOf(correctLabel);
  return {
    id: uid(),
    mode: "page_end",
    ayahId: correctAyah.id,
    prompt: "Bu ayet hangi sayfanın sonundadır?",
    arabicPrompt: truncateAyahWords(correctAyah.arabic, 7),
    promptCaption: "SAYFA SONU AYETİ",
    options: all,
    correctIndex,
    explanation: `${correctLabel} — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
  };
}

/**
 * Dönüş Modu, Juz 30 page-end — surah-based like page_start.
 * Restricts to surahs whose LAST ayah lives on a page inside scope.
 */
function genPageEndJuz30DonusModu(
  scope: AyahScope,
): Question | null {
  const scopePageSet = new Set(scope.pages);
  const scopedSurahs = JUZ30_SURAH_ENDS.filter((n) => {
    const last = lastAyahOfSurah(n);
    return last && scopePageSet.has(last.page);
  });
  if (scopedSurahs.length === 0) return null;

  const correctSurah = rand(scopedSurahs);
  const correctAyah = lastAyahOfSurah(correctSurah)!;

  let distractorPool = scopedSurahs.filter((n) => n !== correctSurah);
  if (distractorPool.length < 3) {
    for (const n of JUZ30_SURAH_ENDS) {
      if (n !== correctSurah && !distractorPool.includes(n)) distractorPool.push(n);
    }
  }
  const distractorSurahs = pickDistractors(distractorPool, correctSurah, 3);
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
  };
}

function genPageEndFromPages(scope: AyahScope): Question | null {
  const pages = pagesForHifzPageQuiz(scope);
  if (pages.length < 2) return null;
  const askByAyah = Math.random() < 0.7;

  if (askByAyah) {
    const page = rand(pages);
    const correctAyah = lastAyahOfPage(page);
    if (!correctAyah) return null;
    const correct = pageQuizReference(page, correctAyah.juz);
    const correctRel = correct.rel;
    const wrongPages = pickDistractors(pages, page, 3);
    const distractors = wrongPages.map((p) => {
      const sample = lastAyahOfPage(p);
      return pageQuizReference(p, sample?.juz ?? correct.juz);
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
      explanation: `${correct.juz}. Cüz, ${correctRel}. Sayfa — ${correctAyah.surahName} ${correctAyah.ayahNumber}`,
    };
  }

  const page = rand(pages);
  const correct = lastAyahOfPage(page);
  if (!correct) return null;
  const reference = pageQuizReference(page, correct.juz);
  const rel = reference.rel;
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
    prompt: `${reference.juz}. Cüzün ${rel}. Sayfasının bitiş ayeti hangisidir?`,
    promptCaption: `${reference.juz}. CÜZ · ${rel}. SAYFA`,
    options,
    correctIndex,
    explanation: `${reference.juz}. Cüz ${rel}. Sayfa sonu: ${correct.surahName} ${correct.ayahNumber}`,
  };
}

function genPageEndJuz30Surahs(): Question | null {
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
  };
}

function genPageEndJuzPages(juz: number): Question | null {
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = (standardHifzMushafPagesForJuz(juz) ?? pagesOfJuz(juz))
    .filter((page) => AYAHS_BY_PAGE.has(page));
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
  return genPageEndFromPages(scope);
}

// ---- Public API ----
export function generateQuestion(
  mode: QuizMode,
  scope: AyahScope = allQuranScope(),
  options: GenerateOptions = {},
): Question {
  const strict = options.strict === true;
  let q: Question | null = null;
  switch (mode) {
    case "continue":
      q = genContinue(scope, strict);
      break;
    case "previous":
      q = genPrevious(scope, strict);
      break;
    case "next":
      q = genNext(scope, strict);
      break;
    case "surah":
      q = genSurah(scope, strict);
      break;
    case "juz":
      q = genJuz(scope, strict);
      break;
    case "page_start":
      q = genPageStart(scope, strict);
      break;
    case "page_end":
      q = genPageEnd(scope, strict);
      break;
  }
  // If a mode failed entirely (very small scope), fall through modes in
  // order of tolerance. If everything fails, fall back to full-quran
  // continue so we always return *something*.
  if (!q) {
    q = genContinue(scope, strict)
      || genSurah(scope, strict)
      || genContinue(allQuranScope(), false)!;
  }
  return q;
}

export function generateQuiz(
  mode: QuizMode,
  count: number,
  avoidKeys: string[] = [],
  scope: AyahScope = allQuranScope(),
  options: GenerateOptions = {},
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
    const q = generateQuestion(mode, scope, options);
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
    const q = generateQuestion(mode, scope, options);
    const key = questionKey(q);
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(q);
  }

  return out;
}

export function generateExam(
  count: number,
  avoidKeys: string[] = [],
  scope: AyahScope = allQuranScope(),
  options: GenerateOptions = {},
): Question[] {
  const weighted: QuizMode[] = [
    "page_start", "page_start", "page_start",
    "page_end", "page_end", "page_end",
    "surah", "surah",
    "juz", "juz",
    "continue",
    "previous",
    "next",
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
    const q = generateQuestion(rand(weighted), scope, options);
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
    const q = generateQuestion(rand(weighted), scope, options);
    const key = questionKey(q);
    if (localSeen.has(key)) continue;
    localSeen.add(key);
    out.push(q);
  }
  return out;
}
