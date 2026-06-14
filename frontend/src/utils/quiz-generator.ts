import {
  AYAH_BY_ID,
  AYAHS,
  AYAHS_BY_JUZ,
  AYAHS_BY_PAGE,
  Ayah,
  NON_BASMALA_AYAHS,
  SURAHS,
  firstAyahOfPage as rawFirstAyahOfPage,
  firstAyahOfSurah,
  isBasmala,
  lastAyahOfPage as rawLastAyahOfPage,
  lastAyahOfSurah as rawLastAyahOfSurah,
  pageWithinJuz,
  truncateAyahWords,
} from "@/src/data/ayahs";
import { Difficulty, Question, QuizMode } from "@/src/types";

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

// Always returns the true final ayah of a surah; with the full dataset every
// surah is complete, so we never need to gate by totalAyahs anymore.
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

// All juzs that have at least one full page of data (always 1..30 with full dataset)
const ALL_JUZS: number[] = Array.from(AYAHS_BY_JUZ.keys()).sort((a, b) => a - b);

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

// ---- Individual mode generators ----
function genContinue(difficulty: Difficulty): Question {
  const ayah = rand(NON_BASMALA_AYAHS.filter((a) => a.arabic.split(" ").length >= 2));
  const { shown, hidden } = splitArabicPrompt(ayah);
  const distractorPool = NON_BASMALA_AYAHS.filter((x) => x.id !== ayah.id).map((x) => {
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
  // Both the source ayah AND its previous must be non-Basmala
  const candidates = NON_BASMALA_AYAHS.filter((a) => {
    const prev = findAyah(`${a.surahNumber}:${a.ayahNumber - 1}`);
    return prev && !isBasmala(prev.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const previous = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber - 1}`)!;
  const distractors = pickDistractors(
    NON_BASMALA_AYAHS.filter((x) => x.id !== previous.id),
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
  const candidates = NON_BASMALA_AYAHS.filter((a) => {
    const nx = findAyah(`${a.surahNumber}:${a.ayahNumber + 1}`);
    return nx && !isBasmala(nx.arabic);
  });
  if (candidates.length === 0) return null;
  const ayah = rand(candidates);
  const next = findAyah(`${ayah.surahNumber}:${ayah.ayahNumber + 1}`)!;
  const distractors = pickDistractors(
    NON_BASMALA_AYAHS.filter((x) => x.id !== next.id),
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
  const ayah = rand(NON_BASMALA_AYAHS);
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
  const ayah = rand(NON_BASMALA_AYAHS);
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
  if (AYAHS_BY_PAGE.size < 4) return null;

  // Pick a juz that has data
  const juz = rand(ALL_JUZS);

  // ---- Juz 30: SURAH-BASED logic ----
  if (juz === 30) {
    if (JUZ30_SURAH_STARTS.length < 4) {
      // Not enough surahs to make a 4-option question — fall through
      return null;
    }
    const askJuzSurah = Math.random() < 0.7;

    if (askJuzSurah) {
      // Primary: show first ayah of a surah → ask which surah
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

    // Legacy: show "X Suresi" → which Arabic ayah starts it?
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

  // ---- Juz 1-29: PAGE-BASED logic (juz-relative page numbers) ----
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = Array.from(new Set(juzAyahs.map((a) => a.page)));
  if (juzPages.length < 4) return null;
  const askJuzPage = Math.random() < 0.7;

  if (askJuzPage) {
    const page = rand(juzPages);
    const correctAyah = firstAyahOfPage(page)!;
    const correctRel = pageWithinJuz(page, correctAyah.juz);
    const correct = { juz: correctAyah.juz, page, rel: correctRel };
    const wrongPages = pickDistractors(juzPages, page, 3);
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

  const page = rand(juzPages);
  const correct = firstAyahOfPage(page)!;
  const rel = pageWithinJuz(page, correct.juz);
  const otherFirsts = juzPages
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

function genPageEnd(difficulty: Difficulty): Question | null {
  if (AYAHS_BY_PAGE.size < 4) return null;
  const juz = rand(ALL_JUZS);

  // ---- Juz 30: SURAH-BASED logic ----
  if (juz === 30) {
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

    // Legacy: show "X Suresi" → which Arabic ayah ends it?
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

  // ---- Juz 1-29: PAGE-BASED logic ----
  const juzAyahs = AYAHS_BY_JUZ.get(juz) || [];
  const juzPages = Array.from(new Set(juzAyahs.map((a) => a.page)));
  if (juzPages.length < 4) return null;
  const askJuzPage = Math.random() < 0.7;

  if (askJuzPage) {
    const page = rand(juzPages);
    const correctAyah = lastAyahOfPage(page)!;
    const correctRel = pageWithinJuz(page, correctAyah.juz);
    const correct = { juz: correctAyah.juz, page, rel: correctRel };
    const wrongPages = pickDistractors(juzPages, page, 3);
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

  const page = rand(juzPages);
  const correct = lastAyahOfPage(page)!;
  const rel = pageWithinJuz(page, correct.juz);
  const otherLasts = juzPages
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

function surahNameOf(ayah: Ayah): string {
  return ayah.surahName;
}

function genSimilar(difficulty: Difficulty): Question | null {
  // Pick two distinct ayahs from DIFFERENT surahs so the answer pair is meaningful.
  // Use the Basmala-filtered pool so we never train on Basmala recognition.
  const surahsWithAyahs = Array.from(new Set(NON_BASMALA_AYAHS.map((a) => a.surahNumber)));
  if (surahsWithAyahs.length < 4) return null;
  const [sA, sB] = shuffle(surahsWithAyahs).slice(0, 2);
  const ayahA = rand(NON_BASMALA_AYAHS.filter((a) => a.surahNumber === sA));
  const ayahB = rand(NON_BASMALA_AYAHS.filter((a) => a.surahNumber === sB));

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
