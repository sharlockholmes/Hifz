/**
 * Central place for AsyncStorage keys. Bumping a schema version means
 * updating a single string here — never scatter version numbers through
 * the codebase.
 */
export const STORAGE_KEYS = {
  settings: "hafiz.settings.v1",
  stats: "hafiz.stats.v1", // DailyStats[]
  sessions: "hafiz.sessions.v1", // SessionResult[]
  mistakes: "hafiz.mistakes.v1", // Answer[] (incorrect only)
  lastSession: "hafiz.lastSession.v1", // SessionResult | null
  inProgress: "hafiz.inProgress.v1", // InProgressSession | null
  recent: "hafiz.recent.v1", // string[] question keys
} as const;

/** Every progress-related key (settings excluded) — used by "reset all". */
export const RESET_KEYS: readonly string[] = [
  STORAGE_KEYS.stats,
  STORAGE_KEYS.sessions,
  STORAGE_KEYS.mistakes,
  STORAGE_KEYS.lastSession,
  STORAGE_KEYS.inProgress,
  STORAGE_KEYS.recent,
];
