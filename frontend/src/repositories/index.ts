/**
 * Repository registry — the single import point for the whole app.
 *
 *   import { repos } from "@/src/repositories";
 *   await repos.settings.load();
 *
 * Swap `LocalSettingsRepository` for a `RemoteSettingsRepository` here
 * (guarded by a feature flag) and the entire app talks to the cloud —
 * no other file needs to change.
 */

import {
  LocalDailyStatsRepository,
  LocalDataResetRepository,
  LocalInProgressRepository,
  LocalMistakesRepository,
  LocalRecentKeysRepository,
  LocalSessionsRepository,
  LocalSettingsRepository,
} from "./local";
import { Repositories } from "./types";

export const repos: Repositories = {
  settings: new LocalSettingsRepository(),
  stats: new LocalDailyStatsRepository(),
  sessions: new LocalSessionsRepository(),
  mistakes: new LocalMistakesRepository(),
  inProgress: new LocalInProgressRepository(),
  recentKeys: new LocalRecentKeysRepository(),
  reset: new LocalDataResetRepository(),
};

export * from "./types";
