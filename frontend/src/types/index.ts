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
// Lets a hifz student restrict all quiz questions to a specific portion of the
// Mushaf they are currently memorising, e.g. "last 5 pages" for the traditional
// 5-page daily revision method.
export type MemorizationRangeKind =
  | "all" // Entire Quran (default)
  | "current_juz" // Just the juz the user is currently studying
  | "last_5_pages" // Anchor page and the 4 pages preceding it
  | "last_10_pages" // Anchor page and the 9 pages preceding it
  | "custom_pages" // Explicit page range
  | "custom_juz"; // Explicit juz range

export interface MemorizationRange {
  kind: MemorizationRangeKind;
  // Anchor page — the user's "current" Mushaf page (bookmark).
  // Used by last_5_pages, last_10_pages and as a default for custom_pages.
  currentPage?: number;
  // Used by current_juz
  currentJuz?: number;
  // Used by custom_pages
  pageStart?: number;
  pageEnd?: number;
  // Used by custom_juz
  juzStart?: number;
  juzEnd?: number;
}

export const DEFAULT_MEMORIZATION_RANGE: MemorizationRange = {
  kind: "all",
  currentPage: 604, // last Mushaf page — reasonable default anchor
  currentJuz: 30,
  pageStart: 1,
  pageEnd: 604,
  juzStart: 1,
  juzEnd: 30,
};

export interface AppSettings {
  themeMode: "system" | "light" | "dark";
  fontScale: number;
  difficulty: Difficulty;
  soundEnabled: boolean;
  memorizationRange: MemorizationRange;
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
  strictDistractors: false,
};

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
