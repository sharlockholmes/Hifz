/**
 * progress.ts
 * ───────────
 * Thin, backward-compatible facade over `src/repositories`. The rest of the
 * app already imports from here — keeping the exported function names lets
 * us swap the storage backend (local ↔ cloud) without touching screens.
 *
 * New code should feel free to import `repos` directly from
 * `@/src/repositories`. This file exists purely to preserve the existing
 * call sites.
 */

import { repos } from "@/src/repositories";
import {
  Answer,
  AppSettings,
  DailyStats,
  InProgressSession,
  SessionResult,
} from "@/src/types";

const RECENT_LIMIT = 60; // remember last 60 question keys to avoid repeats

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ----- Settings -----
export async function loadSettings(): Promise<AppSettings> {
  return repos.settings.load();
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await repos.settings.save(settings);
}

// ----- Stats -----
export async function loadDailyStats(): Promise<DailyStats[]> {
  return repos.stats.loadAll();
}

export async function addAnswerToStats(correct: boolean): Promise<void> {
  await repos.stats.addAnswer(correct, todayKey());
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
  await repos.sessions.add(session);
}

export async function getLastSession(): Promise<SessionResult | null> {
  return repos.sessions.last();
}

export async function getAllSessions(): Promise<SessionResult[]> {
  return repos.sessions.list();
}

// ----- Mistakes -----
export async function loadMistakes(): Promise<Answer[]> {
  return repos.mistakes.list();
}

export async function addMistake(answer: Answer): Promise<void> {
  await repos.mistakes.add(answer);
}

export async function removeMistake(answer: Answer): Promise<void> {
  await repos.mistakes.remove(answer);
}

// ----- In-progress quiz session (resume feature) -----
export async function saveInProgress(session: InProgressSession): Promise<void> {
  await repos.inProgress.save(session);
}

export async function loadInProgress(): Promise<InProgressSession | null> {
  return repos.inProgress.load();
}

export async function clearInProgress(): Promise<void> {
  await repos.inProgress.clear();
}

// ----- Recent question keys (for deduplication) -----
export async function loadRecentKeys(): Promise<string[]> {
  return repos.recentKeys.list();
}

export async function pushRecentKeys(keys: string[]): Promise<void> {
  await repos.recentKeys.push(keys, RECENT_LIMIT);
}

// ----- Full reset -----
export async function clearAllProgress(): Promise<void> {
  await repos.reset.resetAllProgress();
}
