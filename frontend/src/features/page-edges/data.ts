import type { Ayah } from "@/src/data/ayahs";
import { firstAyahOfPage, lastAyahOfPage } from "@/src/data/ayahs";

export interface PageEdges {
  mushafPage: number;
  firstAyah: Ayah;
  lastAyah: Ayah;
}

/**
 * Uses the same production indexes as page-start/page-end quizzes. Quranpedia
 * text already contains the verified display-only med annotation layer here.
 */
export function pageEdgesForMushafPage(mushafPage: number): PageEdges | null {
  const firstAyah = firstAyahOfPage(mushafPage);
  const lastAyah = lastAyahOfPage(mushafPage);
  if (!firstAyah || !lastAyah) return null;
  return { mushafPage, firstAyah, lastAyah };
}
