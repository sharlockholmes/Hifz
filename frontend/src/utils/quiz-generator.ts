import { AYAHS, Ayah, SURAHS, SIMILAR_AYAH_IDS } from "@/src/data/ayahs";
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
  return AYAHS.find((a) => a.id === id);
}

function pickAyahByMode(mode: QuizMode): Ayah {
  if (mode === "previous") {
    const candidates = AYAHS.filter((a) => a.ayahNumber > 1);
    return rand(candidates);
  }
  if (mode === "next") {
    const candidates = AYAHS.filter((a) => {
      const nextId = `${a.surahNumber}:${a.ayahNumber + 1}`;
      return AYAHS.some((x) => x.id === nextId);
    });
    return rand(candidates);
  }
  if (mode === "continue") {
    // need full ayah text but show partial
    return rand(AYAHS.filter((a) => a.arabic.split(" ").length >= 2));
  }
  if (mode === "similar") {
    const pair = rand(SIMILAR_AYAH_IDS.filter((p) => p.every((id) => findAyah(id))));
    if (pair) {
      const a = findAyah(pair[0]);
      if (a) return a;
    }
    return rand(AYAHS);
  }
  return rand(AYAHS);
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

export function generateQuestion(mode: QuizMode, difficulty: Difficulty = "medium"): Question {
  const ayah = pickAyahByMode(mode);

  if (mode === "continue") {
    const { shown, hidden } = splitArabicPrompt(ayah);
    const distractorPool = AYAHS.filter((x) => x.id !== ayah.id).map((x) => {
      const parts = x.arabic.split(" ");
      return parts.slice(Math.max(1, Math.floor(parts.length / 2))).join(" ");
    });
    const distractors = pickDistractors(distractorPool, hidden, difficulty === "hard" ? 3 : 3);
    const { options, correctIndex } = buildOptions(hidden, distractors, (v) => v);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Ayetin devamı hangisidir?",
      arabicPrompt: shown,
      options,
      correctIndex,
      explanation: `${ayah.surahName} Suresi, ${ayah.ayahNumber}. ayet`,
      difficulty,
    };
  }

  if (mode === "previous") {
    const prevId = `${ayah.surahNumber}:${ayah.ayahNumber - 1}`;
    const previous = findAyah(prevId);
    if (!previous) return generateQuestion(mode, difficulty);
    const distractors = pickDistractors(
      AYAHS.filter((x) => x.id !== previous.id),
      previous,
      3,
      (a, b) => a.id === b.id,
    );
    const { options, correctIndex } = buildOptions(previous, distractors, (v) => v.arabic);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Bu ayetin önceki ayeti hangisidir?",
      arabicPrompt: ayah.arabic,
      options,
      correctIndex,
      explanation: `${ayah.surahName} ${ayah.ayahNumber - 1}. ayet`,
      difficulty,
    };
  }

  if (mode === "next") {
    const nextId = `${ayah.surahNumber}:${ayah.ayahNumber + 1}`;
    const nextA = findAyah(nextId);
    if (!nextA) return generateQuestion(mode, difficulty);
    const distractors = pickDistractors(
      AYAHS.filter((x) => x.id !== nextA.id),
      nextA,
      3,
      (a, b) => a.id === b.id,
    );
    const { options, correctIndex } = buildOptions(nextA, distractors, (v) => v.arabic);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Bu ayetin sonraki ayeti hangisidir?",
      arabicPrompt: ayah.arabic,
      options,
      correctIndex,
      explanation: `${ayah.surahName} ${ayah.ayahNumber + 1}. ayet`,
      difficulty,
    };
  }

  if (mode === "surah") {
    const correct = SURAHS.find((s) => s.number === ayah.surahNumber)!;
    const distractors = pickDistractors(SURAHS, correct, 3, (a, b) => a.number === b.number);
    const { options, correctIndex } = buildOptions(correct, distractors, (v) => `${v.name} (${v.nameArabic})`);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Bu ayet hangi sureden?",
      arabicPrompt: ayah.arabic,
      options,
      correctIndex,
      explanation: `${ayah.surahName} Suresi, ${ayah.ayahNumber}. ayet`,
      difficulty,
    };
  }

  if (mode === "juz") {
    const correct = ayah.juz;
    const allJuz = Array.from({ length: 30 }, (_, i) => i + 1);
    const distractors = pickDistractors(allJuz, correct, 3);
    const { options, correctIndex } = buildOptions(correct, distractors, (v) => `${v}. Cüz`);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Bu ayet hangi cüzde?",
      arabicPrompt: ayah.arabic,
      options,
      correctIndex,
      explanation: `${ayah.juz}. Cüz - ${ayah.surahName} ${ayah.ayahNumber}`,
      difficulty,
    };
  }

  if (mode === "page") {
    const correct = ayah.page;
    const offsets = difficulty === "easy" ? [-20, -10, 10, 20] : difficulty === "hard" ? [-2, -1, 1, 2] : [-5, -3, 3, 5];
    const distractorVals = offsets.map((o) => correct + o).filter((v) => v > 0 && v < 605);
    const distractors = pickDistractors(distractorVals, correct, 3);
    const { options, correctIndex } = buildOptions(correct, distractors, (v) => `Sayfa ${v}`);
    return {
      id: uid(),
      mode,
      ayahId: ayah.id,
      prompt: "Bu ayet hangi sayfada?",
      arabicPrompt: ayah.arabic,
      options,
      correctIndex,
      explanation: `Sayfa ${ayah.page} - ${ayah.surahName} ${ayah.ayahNumber}`,
      difficulty,
    };
  }

  // similar
  const pair = SIMILAR_AYAH_IDS.find((p) => p.includes(ayah.id) && p.every((id) => findAyah(id)));
  const otherAyah =
    pair && pair.find((id) => id !== ayah.id)
      ? findAyah(pair.find((id) => id !== ayah.id)!)
      : undefined;
  const distractorPool = AYAHS.filter((x) => x.id !== ayah.id && x.surahNumber !== ayah.surahNumber);
  const distractors: Ayah[] = otherAyah
    ? [otherAyah, ...pickDistractors(distractorPool, ayah, 2, (a, b) => a.id === b.id)]
    : pickDistractors(distractorPool, ayah, 3, (a, b) => a.id === b.id);
  const { options, correctIndex } = buildOptions(ayah, distractors, (v) => `${v.surahName} ${v.ayahNumber}`);
  return {
    id: uid(),
    mode,
    ayahId: ayah.id,
    prompt: "Bu ayet hangisidir? (Benzer ayetlere dikkat)",
    arabicPrompt: ayah.arabic,
    options,
    correctIndex,
    explanation: `${ayah.surahName} ${ayah.ayahNumber}`,
    difficulty,
  };
}

export function generateQuiz(mode: QuizMode, count: number, difficulty: Difficulty = "medium"): Question[] {
  const out: Question[] = [];
  const seen = new Set<string>();
  let safety = count * 4;
  while (out.length < count && safety-- > 0) {
    const q = generateQuestion(mode, difficulty);
    const key = `${q.mode}:${q.ayahId}:${q.correctIndex}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(q);
    }
  }
  return out;
}

export function generateExam(count: number, difficulty: Difficulty = "medium"): Question[] {
  const modes: QuizMode[] = ["continue", "previous", "next", "surah", "juz", "page", "similar"];
  const out: Question[] = [];
  for (let i = 0; i < count; i++) {
    out.push(generateQuestion(rand(modes), difficulty));
  }
  return out;
}
