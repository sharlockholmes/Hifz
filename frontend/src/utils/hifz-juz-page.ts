export const STANDARD_HIFZ_PAGES_PER_JUZ = 20;
export const LAST_STANDARD_HIFZ_JUZ = 29;

export type JuzPageOrderMode = "hifz" | "normal";

export interface HifzJuzPageCoordinate {
  juz: number;
  /** Hafizlik convention: 1 is the last page, 20 is the first page. */
  pageNumber: number;
  /** Absolute Mushaf page number (1-604). */
  mushafPage: number;
}

function isIntegerInRange(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

/**
 * Standard twenty-page Mushaf band for juz 1-29.
 *
 * Page 1 (Fatiha) sits before the numbered twenty-page band of juz 1.
 * Juz 30 intentionally returns null because its existing quiz behaviour is
 * surah-based and must not be replaced by the standard-page convention.
 */
export function standardHifzMushafPageRange(
  juz: number,
): { first: number; last: number } | null {
  if (!isIntegerInRange(juz, 1, LAST_STANDARD_HIFZ_JUZ)) return null;
  const first = 2 + (juz - 1) * STANDARD_HIFZ_PAGES_PER_JUZ;
  return { first, last: first + STANDARD_HIFZ_PAGES_PER_JUZ - 1 };
}

export function standardHifzMushafPagesForJuz(juz: number): number[] | null {
  const range = standardHifzMushafPageRange(juz);
  if (!range) return null;
  return Array.from(
    { length: STANDARD_HIFZ_PAGES_PER_JUZ },
    (_, index) => range.first + index,
  );
}

/** Resolve an absolute Mushaf page to the reversed hifz page coordinate. */
export function hifzJuzPageForMushafPage(
  mushafPage: number,
): HifzJuzPageCoordinate | null {
  if (!Number.isInteger(mushafPage)) return null;

  const firstStandardPage = 2;
  const lastStandardPage =
    firstStandardPage
    + LAST_STANDARD_HIFZ_JUZ * STANDARD_HIFZ_PAGES_PER_JUZ
    - 1;
  if (mushafPage < firstStandardPage || mushafPage > lastStandardPage) {
    return null;
  }

  const zeroBasedOffset = mushafPage - firstStandardPage;
  const juz = Math.floor(zeroBasedOffset / STANDARD_HIFZ_PAGES_PER_JUZ) + 1;
  const realIndex = (zeroBasedOffset % STANDARD_HIFZ_PAGES_PER_JUZ) + 1;

  return {
    juz,
    pageNumber: STANDARD_HIFZ_PAGES_PER_JUZ + 1 - realIndex,
    mushafPage,
  };
}

/** Inverse mapping used by quizzes and deterministic regression tests. */
export function mushafPageForHifzJuzPage(
  juz: number,
  pageNumber: number,
): number | null {
  const range = standardHifzMushafPageRange(juz);
  if (!range || !isIntegerInRange(pageNumber, 1, STANDARD_HIFZ_PAGES_PER_JUZ)) {
    return null;
  }
  const realIndex = STANDARD_HIFZ_PAGES_PER_JUZ + 1 - pageNumber;
  return range.first + realIndex - 1;
}

/**
 * Resolve a user-facing page number without duplicating the established hifz
 * mapping. Normal order walks the same canonical twenty-page band forward;
 * hifz order delegates to the production inverse helper above.
 */
export function mushafPageForJuzDisplayPage(
  juz: number,
  displayPage: number,
  orderMode: JuzPageOrderMode,
): number | null {
  if (orderMode === "hifz") {
    return mushafPageForHifzJuzPage(juz, displayPage);
  }

  const range = standardHifzMushafPageRange(juz);
  if (
    orderMode !== "normal"
    || !range
    || !isIntegerInRange(displayPage, 1, STANDARD_HIFZ_PAGES_PER_JUZ)
  ) {
    return null;
  }

  return range.first + displayPage - 1;
}
