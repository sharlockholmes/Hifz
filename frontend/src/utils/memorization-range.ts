// Memorization Range (Ezber Aralığı) — computes an "AyahScope" that
// restricts the pool of ayahs used by every quiz generator.
//
// Turkish hifz workflow. Nine range kinds are supported:
//   • all                — the whole Mushaf
//   • single_juz         — a single juz
//   • multiple_juz       — a contiguous range of juz
//   • individual_surahs  — an arbitrary set of surahs
//   • ile_git_{1,2,3,5,10} — the traditional Turkish "N ile git"
//     revision methods: quiz only the LAST N pages of the juz the
//     student is currently revising. The juz cursor is stored in
//     `RevisionCycleState` (not in the range object) so the student
//     can freely switch between ile_git levels without losing progress.

import {
  Ayah,
  AYAHS_BY_JUZ,
  AYAHS_BY_PAGE,
  isBasmala,
  NON_BASMALA_AYAHS,
  SURAHS,
  TOTAL_JUZS,
} from "@/src/data/ayahs";
import {
  DEFAULT_REVISION_CYCLE,
  MemorizationRange,
  MemorizationRangeKind,
  RevisionCycleState,
} from "@/src/types";

export interface AyahScope {
  /** True when the scope covers the entire Quran — allows generators to
   *  keep their original branching (juz 30 surah logic etc). */
  isAll: boolean;
  /** Ayahs (non-basmala) available for this scope. */
  ayahs: Ayah[];
  /** Sorted set of pages covered. */
  pages: number[];
  /** Sorted set of juzs covered. */
  juzs: number[];
  /** Sorted set of surahs covered. */
  surahs: number[];
  /** Short label for badges — e.g. "10 ile git · Cüz 3" */
  label: string;
  /** Full sentence for the settings summary card. */
  description: string;
  /** When set, the scope was built via a Dönüş Modu (ile_git) range on
   *  this specific juz. Quiz generators use this to switch to the
   *  "1. Cüz - Son N. Sayfa" label format and, for juz 30, surah-based
   *  page questions. */
  donusModuActiveJuz?: number;
  /** How many pages `N` in ile_git_N — 1 / 2 / 3 / 5 / 10. */
  donusModuPageCount?: number;
}

const ALL_PAGES: number[] = Array.from(
  new Set(NON_BASMALA_AYAHS.map((a) => a.page)),
).sort((a, b) => a - b);
const ALL_JUZS: number[] = Array.from({ length: TOTAL_JUZS }, (_, i) => i + 1);

function clampJuz(j: number): number {
  return Math.max(1, Math.min(TOTAL_JUZS, Math.floor(j)));
}

function surahName(n: number): string {
  return SURAHS.find((s) => s.number === n)?.name ?? "";
}

function ayahsInJuzRange(startJuz: number, endJuz: number): Ayah[] {
  const out: Ayah[] = [];
  for (let j = startJuz; j <= endJuz; j++) {
    const list = AYAHS_BY_JUZ.get(j) || [];
    for (const a of list) {
      if (!isBasmala(a.arabic)) out.push(a);
    }
  }
  return out;
}

function ayahsInSurahs(surahs: number[]): Ayah[] {
  const set = new Set(surahs);
  return NON_BASMALA_AYAHS.filter((a) => set.has(a.surahNumber));
}

/** Returns the numeric page count for an ile_git kind. */
export function ileGitPageCount(kind: MemorizationRangeKind): number | null {
  switch (kind) {
    case "ile_git_1":
      return 1;
    case "ile_git_2":
      return 2;
    case "ile_git_3":
      return 3;
    case "ile_git_5":
      return 5;
    case "ile_git_10":
      return 10;
    default:
      return null;
  }
}

/** Returns true when the range is one of the Dönüş Modu / İle Git variants. */
export function isDonusModu(kind: MemorizationRangeKind): boolean {
  return ileGitPageCount(kind) !== null;
}

/** Returns the last N pages (as sorted absolute page numbers) of a juz. */
function lastPagesOfJuz(juz: number, n: number): number[] {
  const list = AYAHS_BY_JUZ.get(juz) || [];
  const pages = Array.from(new Set(list.map((a) => a.page))).sort((a, b) => a - b);
  return pages.slice(-Math.max(1, n));
}

/** Collect all ayahs (non-basmala) that live on the given absolute pages. */
function ayahsInPages(pages: number[]): Ayah[] {
  const out: Ayah[] = [];
  for (const p of pages) {
    const list = AYAHS_BY_PAGE.get(p) || [];
    for (const a of list) {
      if (!isBasmala(a.arabic)) out.push(a);
    }
  }
  return out;
}

function buildScope(
  ayahs: Ayah[],
  label: string,
  description: string,
  isAll: boolean,
): AyahScope {
  const pages = Array.from(new Set(ayahs.map((a) => a.page))).sort((a, b) => a - b);
  const juzs = Array.from(new Set(ayahs.map((a) => a.juz))).sort((a, b) => a - b);
  const surahs = Array.from(new Set(ayahs.map((a) => a.surahNumber))).sort((a, b) => a - b);
  return { isAll, ayahs, pages, juzs, surahs, label, description };
}

/** Cheap fallback used when the persisted range is somehow invalid. */
export function allQuranScope(): AyahScope {
  return buildScope(
    NON_BASMALA_AYAHS,
    "Tüm Kuran",
    "Tüm Kuran-ı Kerim (114 sure, 604 sayfa)",
    true,
  );
}

/**
 * Build a scope from the persisted range + revision cursor. Never throws —
 * if the range is malformed we return the full-quran scope so quiz
 * generation keeps working.
 */
export function computeScope(
  range: MemorizationRange | undefined,
  revision: RevisionCycleState | undefined,
): AyahScope {
  if (!range || range.kind === "all") return allQuranScope();
  const rev = revision ?? DEFAULT_REVISION_CYCLE;

  switch (range.kind) {
    case "single_juz": {
      const juz = clampJuz(range.singleJuz ?? 1);
      const ayahs = ayahsInJuzRange(juz, juz);
      if (ayahs.length === 0) return allQuranScope();
      return buildScope(ayahs, `${juz}. Cüz`, `Sadece ${juz}. Cüz`, false);
    }

    case "multiple_juz": {
      const s = clampJuz(Math.min(range.juzStart ?? 1, range.juzEnd ?? TOTAL_JUZS));
      const e = clampJuz(Math.max(range.juzStart ?? 1, range.juzEnd ?? TOTAL_JUZS));
      const ayahs = ayahsInJuzRange(s, e);
      if (ayahs.length === 0) return allQuranScope();
      return buildScope(
        ayahs,
        s === e ? `${s}. Cüz` : `${s}–${e}. Cüz`,
        `Cüz aralığı: ${s}–${e}`,
        false,
      );
    }

    case "individual_surahs": {
      const surahs = (range.surahs ?? []).filter(
        (n) => Number.isFinite(n) && n >= 1 && n <= 114,
      );
      if (surahs.length === 0) return allQuranScope();
      const ayahs = ayahsInSurahs(surahs);
      if (ayahs.length === 0) return allQuranScope();
      const label =
        surahs.length === 1
          ? `${surahName(surahs[0])} Suresi`
          : `${surahs.length} Sure`;
      const desc =
        surahs.length <= 3
          ? `Seçili sureler: ${surahs.map(surahName).join(", ")}`
          : `${surahs.length} sure seçili`;
      return buildScope(ayahs, label, desc, false);
    }

    case "ile_git_1":
    case "ile_git_2":
    case "ile_git_3":
    case "ile_git_5":
    case "ile_git_10": {
      const n = ileGitPageCount(range.kind)!;
      const juz = clampJuz(rev.activeJuz);
      const pages = lastPagesOfJuz(juz, n);
      const ayahs = ayahsInPages(pages);
      if (ayahs.length === 0) return allQuranScope();
      const first = pages[0];
      const last = pages[pages.length - 1];
      const pageRangeLabel = first === last ? `${first}` : `${first}–${last}`;
      const scope = buildScope(
        ayahs,
        `Dönüş ${rev.activeCycle} · ${n} ile git · ${juz}. Cüz`,
        `${n} ile git — Dönüş ${rev.activeCycle}, ${juz}. Cüzün son ${n} sayfası (${pageRangeLabel})`,
        false,
      );
      scope.donusModuActiveJuz = juz;
      scope.donusModuPageCount = n;
      return scope;
    }

    default:
      return allQuranScope();
  }
}

/** Short label for the home-screen badge. */
export function rangeBadgeLabel(
  range: MemorizationRange | undefined,
  revision: RevisionCycleState | undefined,
): string {
  return computeScope(range, revision).label;
}

/** How many *distinct* questions could plausibly be generated. */
export function scopeSize(scope: AyahScope): number {
  return scope.ayahs.length;
}

// ---- Revision cycle helpers ----
// The app is purely an organiser here — nothing auto-completes. All of
// these functions produce a new RevisionCycleState object; the caller is
// responsible for persisting it via `updateSettings`.

/** Composite key for the completion map. */
export function completionKey(cycle: number, juz: number): string {
  return `${cycle}-${juz}`;
}

/** Toggle a single (cycle, juz) cell on or off. */
export function toggleCompletion(
  state: RevisionCycleState,
  cycle: number,
  juz: number,
): RevisionCycleState {
  const key = completionKey(cycle, juz);
  const completions = { ...state.completions };
  if (completions[key]) delete completions[key];
  else completions[key] = Date.now();
  return { ...state, completions };
}

/** Set which (cycle, juz) is currently the focus of study. */
export function setActive(
  state: RevisionCycleState,
  cycle: number,
  juz: number,
): RevisionCycleState {
  return {
    ...state,
    activeCycle: Math.max(1, Math.min(TOTAL_REVISION_CYCLES_HELPER, Math.floor(cycle))),
    activeJuz: clampJuz(juz),
  };
}

/** Number of completed juz in a specific cycle. */
export function completionsInCycle(state: RevisionCycleState, cycle: number): number {
  let count = 0;
  const prefix = `${cycle}-`;
  for (const k of Object.keys(state.completions)) {
    if (k.startsWith(prefix)) count += 1;
  }
  return count;
}

/** Grand total completed cells across all cycles (max 600). */
export function totalCompletions(state: RevisionCycleState): number {
  return Object.keys(state.completions).length;
}

/** Whether a specific (cycle, juz) is currently marked complete. */
export function isCompleted(state: RevisionCycleState, cycle: number, juz: number): boolean {
  return state.completions[completionKey(cycle, juz)] !== undefined;
}

/** Wipe the whole revision progress (kept as an explicit user action). */
export function resetRevisionCycle(): RevisionCycleState {
  return { activeCycle: 1, activeJuz: 1, completions: {} };
}

// Local constant so this file doesn't create an import cycle with types.ts
const TOTAL_REVISION_CYCLES_HELPER = 20;

export { ALL_JUZS, ALL_PAGES };
