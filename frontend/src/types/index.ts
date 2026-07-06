export type QuizMode =
  | "page_start" // Sayfa Başı Bulma (PRIORITY)
  | "page_end" // Sayfa Sonu Bulma (PRIORITY)
  | "surah" // Sure Bulma (PRIORITY)
  | "juz" // Cüz Bulma (PRIORITY)
  | "continue" // Ayet Devam Ettirme
  | "previous" // Önceki Ayet
  | "next"; // Sonraki Ayet

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  mode: QuizMode;
  ayahId: string; // primary reference ayah
  prompt: string; // Turkish prompt
  arabicPrompt?: string; // primary arabic shown to user
  promptCaption?: string; // optional caption above ayah cards (e.g. page number)
  arabicOptions?: boolean; // whether the option text is Arabic (so RTL/Quran font)
  options: string[];
  correctIndex: number;
  explanation?: string;
  difficulty: Difficulty;
}

export interface Answer {
  questionId: string;
  ayahId: string;
  mode: QuizMode;
  selectedIndex: number;
  correct: boolean;
  prompt: string;
  options: string[];
  correctIndex: number;
  timestamp: number;
}

export interface SessionResult {
  id: string;
  mode: QuizMode | "exam";
  startedAt: number;
  finishedAt: number;
  correct: number;
  wrong: number;
  total: number;
  answers: Answer[];
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  total: number;
  correct: number;
  wrong: number;
}

// ---- Memorization Range (Ezber Aralığı) ----
// Turkish hifz revision workflow. The user picks *which* portion of the
// Mushaf the quiz should draw from, using one of the classic Turkish hifz
// methods (e.g. "10 ile git" — last 10 pages of each juz, cycled through
// juz-by-juz in ordered revision cycles).
export type MemorizationRangeKind =
  | "all" // Tüm Kuran
  | "single_juz" // Tek Cüz
  | "multiple_juz" // Çoklu Cüz (aralık)
  | "individual_surahs" // Belirli Sureler
  | "ile_git_1" // 1 ile git — her cüzün son 1 sayfası
  | "ile_git_2" // 2 ile git
  | "ile_git_3" // 3 ile git
  | "ile_git_5" // 5 ile git
  | "ile_git_10"; // 10 ile git

export interface MemorizationRange {
  kind: MemorizationRangeKind;
  // Used by single_juz
  singleJuz?: number;
  // Used by multiple_juz
  juzStart?: number;
  juzEnd?: number;
  // Used by individual_surahs — 1-based surah numbers
  surahs?: number[];
}

/**
 * Revision cycle progress for the "İle Git" methods. Independent of which
 * ile_git level (1/2/3/5/10) is currently active — the student may switch
 * between levels while keeping their overall cycle & juz progress. Every
 * `MemorizationRange.kind === "ile_git_*"` uses the same cursor.
 *
 * There are 20 revision cycles in the traditional Turkish hifz workflow;
 * once cycle 20 is exhausted the app stays at cycle 20 (user resets manually).
 */
export interface RevisionCycleState {
  currentCycle: number; // 1..20
  currentJuz: number; // 1..30 — the next juz to revise
  totalJuzCompleted: number; // running total across all cycles (for stats)
  lastCompletedAt?: number; // ms epoch of the most recent "Juz X completed" tap
}

export const DEFAULT_MEMORIZATION_RANGE: MemorizationRange = {
  kind: "all",
  singleJuz: 30,
  juzStart: 1,
  juzEnd: 30,
  surahs: [],
};

export const DEFAULT_REVISION_CYCLE: RevisionCycleState = {
  currentCycle: 1,
  currentJuz: 1,
  totalJuzCompleted: 0,
};

export interface AppSettings {
  themeMode: "system" | "light" | "dark";
  fontScale: number;
  difficulty: Difficulty;
  soundEnabled: boolean;
  memorizationRange: MemorizationRange;
  revisionCycle: RevisionCycleState;
  /** When true, distractor options are restricted to the memorization
   *  range too. When false (default), distractors can be pulled from
   *  the entire Quran so the four options are always distinct. */
  strictDistractors: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: "system",
  fontScale: 1,
  difficulty: "medium",
  soundEnabled: true,
  memorizationRange: DEFAULT_MEMORIZATION_RANGE,
  revisionCycle: DEFAULT_REVISION_CYCLE,
  strictDistractors: false,
};

export const TOTAL_REVISION_CYCLES = 20;

// In-progress session for resume feature
export interface InProgressSession {
  mode: QuizMode; // never "exam" — exam is its own ephemeral flow
  isMistakesOnly: boolean;
  questions: Question[];
  idx: number;
  correctCount: number;
  wrongCount: number;
  answers: Answer[];
  startedAt: number;
  savedAt: number;
}
