export type QuizMode =
  | "page_start" // Sayfa Başı Bulma (PRIORITY)
  | "page_end" // Sayfa Sonu Bulma (PRIORITY)
  | "surah" // Sure Bulma (PRIORITY)
  | "juz" // Cüz Bulma (PRIORITY)
  | "continue" // Ayet Devam Ettirme
  | "previous" // Önceki Ayet
  | "next"; // Sonraki Ayet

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
  | "ile_git_1" // 1 ile git — aktif cüzün son 1 sayfası
  | "ile_git_2" // 2 ile git — aktif cüzün son 2 sayfası
  | "ile_git_3" // 3 ile git — aktif cüzün son 3 sayfası
  | "ile_git_5" // 5 ile git — aktif cüzün son 5 sayfası
  | "ile_git_10"; // 10 ile git — aktif cüzün son 10 sayfası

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

export const DEFAULT_MEMORIZATION_RANGE: MemorizationRange = {
  kind: "all",
  singleJuz: 30,
  juzStart: 1,
  juzEnd: 30,
  surahs: [],
};

/**
 * Revision cycle progress for the "İle Git" methods.
 *
 * The Turkish hifz workflow has 20 revision cycles, and each cycle
 * contains all 30 juz — a full 20 × 30 = 600 cell grid. The app is a
 * **passive organiser** here:
 *
 *   • It never assumes a juz has been completed.
 *   • It never auto-advances the user to the next juz or cycle.
 *   • The user picks any (cycle, juz) freely, in any order, at any time.
 *   • Completion is a manual toggle the user flips on/off per cell.
 *
 * Storage layout: an active bookmark pair `(activeCycle, activeJuz)` that
 * the scope generator reads for ile_git kinds, and a completion map keyed
 * by `${cycle}-${juz}` for O(1) look-ups.
 */
export interface RevisionCycleState {
  /** Cycle currently in focus in the UI (1..20). */
  activeCycle: number;
  /** Juz currently in focus (1..30). */
  activeJuz: number;
  /** Sparse "completed" map: key is `${cycle}-${juz}`, value is ms epoch. */
  completions: Record<string, number>;
}

export const DEFAULT_REVISION_CYCLE: RevisionCycleState = {
  activeCycle: 1,
  activeJuz: 1,
  completions: {},
};

export type DarkThemeStyle = "hifz-green" | "obsidian" | "midnight";

export interface AppSettings {
  themeMode: "system" | "light" | "dark";
  /** Selected dark palette. Kept separately from light/dark mode for future styles. */
  darkThemeStyle: DarkThemeStyle;
  fontScale: number;
  soundEnabled: boolean;
  memorizationRange: MemorizationRange;
  revisionCycle: RevisionCycleState;
  /** When true, distractor options are restricted to the memorization
   *  range too. When false (default), distractors can be pulled from
   *  the entire Quran so the four options are always distinct. */
  strictDistractors: boolean;
  /** Three-step introduction is shown only to a new install. */
  walkthroughCompleted: boolean;
  /** Local reminder ("Tekrarı Hatırlat") — off by default, no
   *  permission requested until the user explicitly enables it. */
  reminder: {
    enabled: boolean;
    /** ISO weekdays 1=Mon .. 7=Sun */
    weekdays: number[];
    /** Local time-of-day, 24h */
    hour: number;
    minute: number;
  };
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: "light",
  darkThemeStyle: "hifz-green",
  fontScale: 1,
  soundEnabled: true,
  memorizationRange: DEFAULT_MEMORIZATION_RANGE,
  revisionCycle: DEFAULT_REVISION_CYCLE,
  strictDistractors: false,
  walkthroughCompleted: false,
  reminder: {
    enabled: false,
    weekdays: [],
    hour: 20,
    minute: 0,
  },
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
