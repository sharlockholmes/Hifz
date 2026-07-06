/**
 * Repository interfaces — the single boundary between the app's business
 * logic and its persistence layer.
 *
 * Concrete implementations live under `./local` (AsyncStorage) and will one
 * day live under `./remote` (cloud sync). Everything above this line —
 * screens, hooks, quiz generator, statistics computation — talks to these
 * interfaces only.
 *
 * Contract rules:
 *   • All methods are async even when the concrete impl is sync — so a
 *     remote impl can be dropped in without changing call sites.
 *   • Methods return typed domain models from `src/types`, never raw JSON.
 *   • Repositories never throw for "key not found" — they return sensible
 *     defaults (null / [] / DEFAULT_*).
 *   • Repositories do NOT know about React. No hooks, no state, no context.
 */

import {
  Answer,
  AppSettings,
  DailyStats,
  InProgressSession,
  SessionResult,
} from "@/src/types";

export interface SettingsRepository {
  load(): Promise<AppSettings>;
  save(settings: AppSettings): Promise<void>;
}

export interface DailyStatsRepository {
  loadAll(): Promise<DailyStats[]>;
  saveAll(stats: DailyStats[]): Promise<void>;
  addAnswer(correct: boolean, todayKey: string): Promise<void>;
}

export interface SessionsRepository {
  add(session: SessionResult): Promise<void>;
  list(): Promise<SessionResult[]>;
  last(): Promise<SessionResult | null>;
}

export interface MistakesRepository {
  list(): Promise<Answer[]>;
  add(answer: Answer): Promise<void>;
  remove(answer: Answer): Promise<void>;
}

export interface InProgressRepository {
  load(): Promise<InProgressSession | null>;
  save(session: InProgressSession): Promise<void>;
  clear(): Promise<void>;
}

export interface RecentKeysRepository {
  list(): Promise<string[]>;
  push(keys: string[], limit: number): Promise<void>;
}

export interface DataResetRepository {
  /** Wipe all user progress, keeping settings intact. */
  resetAllProgress(): Promise<void>;
}

/**
 * Aggregate container so the rest of the app can inject repos with a
 * single object instead of six parameters.
 */
export interface Repositories {
  settings: SettingsRepository;
  stats: DailyStatsRepository;
  sessions: SessionsRepository;
  mistakes: MistakesRepository;
  inProgress: InProgressRepository;
  recentKeys: RecentKeysRepository;
  reset: DataResetRepository;
}
