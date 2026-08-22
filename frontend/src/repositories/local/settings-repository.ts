import {
  AppSettings,
  DarkThemeStyle,
  DEFAULT_MEMORIZATION_RANGE,
  DEFAULT_REVISION_CYCLE,
  DEFAULT_SETTINGS,
  MemorizationRange,
  MemorizationRangeKind,
  RevisionCycleState,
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

// Legacy alias: earlier builds used a single "donus_modu" kind. Map it to
// the default 1 ile git variant so those users don't lose their range.
const LEGACY_DONUS_MODU = "donus_modu";
const VALID_DARK_THEME_STYLES: DarkThemeStyle[] = ["hifz-green", "obsidian", "midnight"];

/**
 * Coerce a persisted range payload (which may come from an older schema)
 * into the current MemorizationRange shape.
 */
function migrateRange(raw: unknown): MemorizationRange {
  if (!raw || typeof raw !== "object") return DEFAULT_MEMORIZATION_RANGE;
  const r = raw as Omit<Partial<MemorizationRange>, "kind"> & { kind?: string };
  let kind: MemorizationRangeKind = "all";
  if (r.kind && VALID_KINDS.includes(r.kind as MemorizationRangeKind)) {
    kind = r.kind as MemorizationRangeKind;
  } else if (r.kind === LEGACY_DONUS_MODU) {
    kind = "ile_git_1";
  }
  return {
    ...DEFAULT_MEMORIZATION_RANGE,
    ...r,
    kind,
    surahs: Array.isArray(r.surahs) ? r.surahs.filter((n) => typeof n === "number") : [],
  };
}

/**
 * The revision cycle schema was refactored: earlier drafts stored
 * `currentJuz` / `currentCycle` / `totalJuzCompleted`. The current schema
 * uses `activeJuz` / `activeCycle` and a sparse completion map. We coerce
 * old payloads forward so users don't lose their bookmark.
 */
function migrateRevisionCycle(raw: unknown): RevisionCycleState {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_REVISION_CYCLE };
  const r = raw as Partial<RevisionCycleState> & {
    currentCycle?: number;
    currentJuz?: number;
  };
  return {
    activeCycle: r.activeCycle ?? r.currentCycle ?? DEFAULT_REVISION_CYCLE.activeCycle,
    activeJuz: r.activeJuz ?? r.currentJuz ?? DEFAULT_REVISION_CYCLE.activeJuz,
    completions:
      r.completions && typeof r.completions === "object" && !Array.isArray(r.completions)
        ? (r.completions as Record<string, number>)
        : {},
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
        darkThemeStyle: VALID_DARK_THEME_STYLES.includes(parsed.darkThemeStyle as DarkThemeStyle)
          ? (parsed.darkThemeStyle as DarkThemeStyle)
          : DEFAULT_SETTINGS.darkThemeStyle,
        // Existing installs predate the intro, so never surprise them with it.
        walkthroughCompleted: typeof parsed.walkthroughCompleted === "boolean"
          ? parsed.walkthroughCompleted
          : true,
        memorizationRange: migrateRange(parsed.memorizationRange),
        revisionCycle: migrateRevisionCycle(parsed.revisionCycle),
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  async save(settings: AppSettings): Promise<void> {
    await storage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }
}
