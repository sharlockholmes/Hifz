import { storage } from "@/src/utils/storage";
import {
  Answer,
  AppSettings,
  DailyStats,
  DEFAULT_SETTINGS,
  InProgressSession,
  SessionResult,
} from "@/src/types";

const KEYS = {
  settings: "hafiz.settings.v1",
  stats: "hafiz.stats.v1", // DailyStats[]
  sessions: "hafiz.sessions.v1", // SessionResult[]
  mistakes: "hafiz.mistakes.v1", // Answer[] (incorrect only)
  lastSession: "hafiz.lastSession.v1", // SessionResult | null
  inProgress: "hafiz.inProgress.v1", // InProgressSession | null
  recent: "hafiz.recent.v1", // string[] question keys
} as const;

// All keys that should be wiped by "Reset all data".
// Settings are kept so user doesn't lose theme/font/difficulty preferences.
const RESET_KEYS: string[] = [
  KEYS.stats,
  KEYS.sessions,
  KEYS.mistakes,
  KEYS.lastSession,
  KEYS.inProgress,
  KEYS.recent,
];

const RECENT_LIMIT = 60; // remember last 60 question keys to avoid repeats

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ----- Settings -----
export async function loadSettings(): Promise<AppSettings> {
  const raw = await storage.getItem<string>(KEYS.settings, "");
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await storage.setItem(KEYS.settings, JSON.stringify(settings));
}

// ----- Stats -----
export async function loadDailyStats(): Promise<DailyStats[]> {
  const raw = await storage.getItem<string>(KEYS.stats, "");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DailyStats[];
  } catch {
    return [];
  }
}

async function saveDailyStats(stats: DailyStats[]): Promise<void> {
  await storage.setItem(KEYS.stats, JSON.stringify(stats));
}

export async function addAnswerToStats(correct: boolean): Promise<void> {
  const today = todayKey();
  const stats = await loadDailyStats();
  let entry = stats.find((s) => s.date === today);
  if (!entry) {
    entry = { date: today, total: 0, correct: 0, wrong: 0 };
    stats.push(entry);
  }
  entry.total += 1;
  if (correct) entry.correct += 1;
  else entry.wrong += 1;
  await saveDailyStats(stats);
}

export interface AggregateStats {
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
  streak: number;
  today: DailyStats;
  daily: DailyStats[];
}

export function computeAggregate(daily: DailyStats[]): AggregateStats {
  const total = daily.reduce((s, d) => s + d.total, 0);
  const correct = daily.reduce((s, d) => s + d.correct, 0);
  const wrong = daily.reduce((s, d) => s + d.wrong, 0);
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  const dayMap = new Map(daily.map((d) => [d.date, d]));
  let streak = 0;
  const cursor = new Date();
  const todayStr = todayKey();
  if (!dayMap.get(todayStr) || dayMap.get(todayStr)!.total === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const k = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    const e = dayMap.get(k);
    if (e && e.total > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  const today = dayMap.get(todayStr) || { date: todayStr, total: 0, correct: 0, wrong: 0 };
  return { total, correct, wrong, accuracy, streak, today, daily };
}

export function getWeeklyStats(daily: DailyStats[]): DailyStats[] {
  const out: DailyStats[] = [];
  const cursor = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(cursor.getDate() - i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push(daily.find((x) => x.date === k) || { date: k, total: 0, correct: 0, wrong: 0 });
  }
  return out;
}

export function getMonthlyStats(daily: DailyStats[]): DailyStats[] {
  const out: DailyStats[] = [];
  const cursor = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(cursor.getDate() - i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push(daily.find((x) => x.date === k) || { date: k, total: 0, correct: 0, wrong: 0 });
  }
  return out;
}

// ----- Sessions -----
export async function saveSession(session: SessionResult): Promise<void> {
  const raw = await storage.getItem<string>(KEYS.sessions, "");
  let list: SessionResult[] = [];
  try {
    list = raw ? (JSON.parse(raw) as SessionResult[]) : [];
  } catch {
    list = [];
  }
  list.unshift(session);
  list = list.slice(0, 100);
  await storage.setItem(KEYS.sessions, JSON.stringify(list));
  await storage.setItem(KEYS.lastSession, JSON.stringify(session));
}

export async function getLastSession(): Promise<SessionResult | null> {
  const raw = await storage.getItem<string>(KEYS.lastSession, "");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionResult;
  } catch {
    return null;
  }
}

export async function getAllSessions(): Promise<SessionResult[]> {
  const raw = await storage.getItem<string>(KEYS.sessions, "");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SessionResult[];
  } catch {
    return [];
  }
}

// ----- Mistakes -----
export async function loadMistakes(): Promise<Answer[]> {
  const raw = await storage.getItem<string>(KEYS.mistakes, "");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Answer[];
  } catch {
    return [];
  }
}

export async function addMistake(answer: Answer): Promise<void> {
  const list = await loadMistakes();
  const key = `${answer.mode}:${answer.ayahId}:${answer.prompt}`;
  const filtered = list.filter((m) => `${m.mode}:${m.ayahId}:${m.prompt}` !== key);
  filtered.unshift(answer);
  await storage.setItem(KEYS.mistakes, JSON.stringify(filtered.slice(0, 500)));
}

export async function removeMistake(answer: Answer): Promise<void> {
  const list = await loadMistakes();
  const key = `${answer.mode}:${answer.ayahId}:${answer.prompt}`;
  const filtered = list.filter((m) => `${m.mode}:${m.ayahId}:${m.prompt}` !== key);
  await storage.setItem(KEYS.mistakes, JSON.stringify(filtered));
}

// ----- In-progress quiz session (resume feature) -----
export async function saveInProgress(session: InProgressSession): Promise<void> {
  await storage.setItem(KEYS.inProgress, JSON.stringify(session));
}

export async function loadInProgress(): Promise<InProgressSession | null> {
  const raw = await storage.getItem<string>(KEYS.inProgress, "");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as InProgressSession;
  } catch {
    return null;
  }
}

export async function clearInProgress(): Promise<void> {
  await storage.removeItem(KEYS.inProgress);
}

// ----- Recent question keys (for deduplication) -----
export async function loadRecentKeys(): Promise<string[]> {
  const raw = await storage.getItem<string>(KEYS.recent, "");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export async function pushRecentKeys(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const current = await loadRecentKeys();
  // Newest first, then drop dupes, then trim
  const merged: string[] = [];
  const seen = new Set<string>();
  for (const k of [...keys, ...current]) {
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(k);
    }
    if (merged.length >= RECENT_LIMIT) break;
  }
  await storage.setItem(KEYS.recent, JSON.stringify(merged));
}

// ----- Full reset -----
export async function clearAllProgress(): Promise<void> {
  // Iterate explicitly so a single failing key doesn't skip the rest
  for (const k of RESET_KEYS) {
    await storage.removeItem(k);
  }
}
