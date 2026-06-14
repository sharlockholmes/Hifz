export type QuizMode =
  | "continue" // Ayet Devam Ettirme
  | "previous" // Önceki Ayet
  | "next" // Sonraki Ayet
  | "surah" // Sure Bulma
  | "juz" // Cüz Bulma
  | "page" // Sayfa Bulma
  | "similar"; // Benzer Ayetler

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  mode: QuizMode;
  ayahId: string; // reference ayah
  prompt: string; // Turkish prompt
  arabicPrompt?: string; // ayah arabic shown to user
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
  fontScale: number; // 0.9 - 1.3
  difficulty: Difficulty;
  soundEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: "system",
  fontScale: 1,
  difficulty: "medium",
  soundEnabled: true,
};
