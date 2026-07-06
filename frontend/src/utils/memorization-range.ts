// Memorization Range (Ezber Aralığı) — computes an "AyahScope" that
// restricts the pool of ayahs used by every quiz generator.
//
// Used by hifz students who want the app to only quiz them on the pages
// they are currently revising (traditional 5-page daily lesson method).

import {
  Ayah,
  AYAHS_BY_JUZ,
  AYAHS_BY_PAGE,
  MAX_PAGE,
  MIN_PAGE,
  NON_BASMALA_AYAHS,
  TOTAL_JUZS,
  isBasmala,
} from "@/src/data/ayahs";
import { MemorizationRange } from "@/src/types";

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
  /** Short label for badges — e.g. "Sayfa 598–602" */
  label: string;
  /** Full sentence — e.g. "Son 5 sayfa: 598–602 (30. Cüz)" */
  description: string;
}

const ALL_JUZS: number[] = Array.from({ length: TOTAL_JUZS }, (_, i) => i + 1);
const ALL_PAGES: number[] = Array.from(
  new Set(NON_BASMALA_AYAHS.map((a) => a.page)),
).sort((a, b) => a - b);

function clampPage(p: number): number {
  return Math.max(MIN_PAGE, Math.min(MAX_PAGE, Math.floor(p)));
}

function clampJuz(j: number): number {
  return Math.max(1, Math.min(TOTAL_JUZS, Math.floor(j)));
}

function ayahsInPageRange(startPage: number, endPage: number): Ayah[] {
  const out: Ayah[] = [];
  for (let p = startPage; p <= endPage; p++) {
    const list = AYAHS_BY_PAGE.get(p);
    if (!list) continue;
    for (const a of list) {
      if (!isBasmala(a.arabic)) out.push(a);
    }
  }
  return out;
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
 * Build a scope from persisted settings. Never throws — if the range is
 * malformed we return the full-quran scope so quiz generation keeps working.
 */
export function computeScope(range: MemorizationRange | undefined): AyahScope {
  if (!range || range.kind === "all") return allQuranScope();

  switch (range.kind) {
    case "current_juz": {
      const juz = clampJuz(range.currentJuz ?? 1);
      const ayahs = ayahsInJuzRange(juz, juz);
      if (ayahs.length === 0) return allQuranScope();
      return buildScope(
        ayahs,
        `${juz}. Cüz`,
        `Sadece ${juz}. Cüz`,
        false,
      );
    }

    case "last_5_pages":
    case "last_10_pages": {
      const size = range.kind === "last_5_pages" ? 5 : 10;
      const anchor = clampPage(range.currentPage ?? MAX_PAGE);
      const start = Math.max(MIN_PAGE, anchor - size + 1);
      const end = anchor;
      const ayahs = ayahsInPageRange(start, end);
      if (ayahs.length === 0) return allQuranScope();
      const juzsCovered = Array.from(new Set(ayahs.map((a) => a.juz))).sort((a, b) => a - b);
      const juzLabel =
        juzsCovered.length === 1
          ? ` (${juzsCovered[0]}. Cüz)`
          : ` (${juzsCovered[0]}–${juzsCovered[juzsCovered.length - 1]}. Cüz)`;
      return buildScope(
        ayahs,
        `Son ${size} sayfa · ${start}–${end}`,
        `Son ${size} sayfa: ${start}–${end}${juzLabel}`,
        false,
      );
    }

    case "custom_pages": {
      const rawStart = range.pageStart ?? MIN_PAGE;
      const rawEnd = range.pageEnd ?? MAX_PAGE;
      const start = clampPage(Math.min(rawStart, rawEnd));
      const end = clampPage(Math.max(rawStart, rawEnd));
      const ayahs = ayahsInPageRange(start, end);
      if (ayahs.length === 0) return allQuranScope();
      return buildScope(
        ayahs,
        `Sayfa ${start}–${end}`,
        `Özel sayfa aralığı: ${start}–${end}`,
        false,
      );
    }

    case "custom_juz": {
      const rawStart = range.juzStart ?? 1;
      const rawEnd = range.juzEnd ?? TOTAL_JUZS;
      const start = clampJuz(Math.min(rawStart, rawEnd));
      const end = clampJuz(Math.max(rawStart, rawEnd));
      const ayahs = ayahsInJuzRange(start, end);
      if (ayahs.length === 0) return allQuranScope();
      return buildScope(
        ayahs,
        `${start}–${end}. Cüz`,
        `Özel cüz aralığı: ${start}–${end}`,
        false,
      );
    }

    default:
      return allQuranScope();
  }
}

/** Short label for the home-screen badge. */
export function rangeBadgeLabel(range: MemorizationRange | undefined): string {
  return computeScope(range).label;
}

/**
 * How many *distinct* questions could plausibly be generated from this scope.
 * Rough heuristic — the number of eligible source ayahs. Used to warn users
 * before quiz generation when the pool is too small.
 */
export function scopeSize(scope: AyahScope): number {
  return scope.ayahs.length;
}

export { ALL_JUZS, ALL_PAGES };
