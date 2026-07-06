import {
  AppSettings,
  DEFAULT_MEMORIZATION_RANGE,
  DEFAULT_REVISION_CYCLE,
  DEFAULT_SETTINGS,
  MemorizationRange,
  MemorizationRangeKind,
} from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { SettingsRepository } from "../types";

// Kinds that exist in the current schema.
const VALID_KINDS: MemorizationRangeKind[] = [
  "all",
  "single_juz",
  "multiple_juz",
  "individual_surahs",
  "ile_git_1",
  "ile_git_2",
  "ile_git_3",
  "ile_git_5",
  "ile_git_10",
];

/**
 * Coerce a persisted range payload (which may come from an older schema)
 * into the current MemorizationRange shape.
 *
 * Historical kinds we've seen in the wild:
 *   • "current_juz" | "last_5_pages" | "last_10_pages" | "custom_pages"
 *     | "custom_juz"  — earlier iterations of the memorization range that
 *     no longer exist. Migrated to "all" so quizzes keep working; users
 *     can re-pick their preferred range from the UI.
 */
function migrateRange(raw: unknown): MemorizationRange {
  if (!raw || typeof raw !== "object") return DEFAULT_MEMORIZATION_RANGE;
  const r = raw as Partial<MemorizationRange> & { kind?: string };
  const kind = (r.kind && VALID_KINDS.includes(r.kind as MemorizationRangeKind))
    ? (r.kind as MemorizationRangeKind)
    : "all";
  return {
    ...DEFAULT_MEMORIZATION_RANGE,
    ...r,
    kind,
    surahs: Array.isArray(r.surahs) ? r.surahs.filter((n) => typeof n === "number") : [],
  };
}

export class LocalSettingsRepository implements SettingsRepository {
  async load(): Promise<AppSettings> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.settings, "");
    if (!raw) return DEFAULT_SETTINGS;
    try {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        memorizationRange: migrateRange(parsed.memorizationRange),
        revisionCycle: {
          ...DEFAULT_REVISION_CYCLE,
          ...(parsed.revisionCycle || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  async save(settings: AppSettings): Promise<void> {
    await storage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }
}
