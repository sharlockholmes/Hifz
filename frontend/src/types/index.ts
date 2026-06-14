export type QuizMode =
  | "page_start" // Sayfa Başı Bulma (PRIORITY)
  | "page_end" // Sayfa Sonu Bulma (PRIORITY)
  | "surah" // Sure Bulma (PRIORITY)
  | "juz" // Cüz Bulma (PRIORITY)
  | "continue" // Ayet Devam Ettirme
  | "previous" // Önceki Ayet
  | "next" // Sonraki Ayet
  | "similar"; // Benzer Ayetler

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  mode: QuizMode;
  ayahId: string; // primary reference ayah
  ayahIdSecondary?: string; // for similar mode (two-ayah questions)
  prompt: string; // Turkish prompt
  arabicPrompt?: string; // primary arabic shown to user
  arabicPromptSecondary?: string; // secondary arabic (similar mode)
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

export interface AppSettings {
  themeMode: "system" | "light" | "dark";
  fontScale: number;
  difficulty: Difficulty;
  soundEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: "system",
  fontScale: 1,
  difficulty: "medium",
  soundEnabled: true,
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
