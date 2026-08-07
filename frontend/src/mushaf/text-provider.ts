import {
  Ayah,
  AYAHS_BY_PAGE,
  isBasmala,
} from "@/src/data/ayahs";

import { MushafPageMetadata, MushafProvider, RenderedAyah } from "./types";

/**
 * Text-based Mushaf provider — the current, always-available implementation.
 * Reads from the shared Quranpedia production provider with verified
 * display-only med annotations already applied to each ayah.
 */
class TextMushafProvider implements MushafProvider {
  readonly kind = "text" as const;
  readonly name = "Quranpedia Hafs v22";

  getPageMetadata(page: number): MushafPageMetadata | null {
    const list = AYAHS_BY_PAGE.get(page);
    if (!list || list.length === 0) return null;
    const nonBasmala = list.filter((a: Ayah) => !isBasmala(a.arabic));
    const first = nonBasmala[0] || list[0];
    const last = nonBasmala[nonBasmala.length - 1] || list[list.length - 1];
    return {
      page,
      juz: first.juz,
      firstAyahId: first.id,
      lastAyahId: last.id,
      surahNumbers: Array.from(new Set(list.map((a) => a.surahNumber))),
    };
  }

  getPageAyahs(page: number): RenderedAyah[] {
    const list = AYAHS_BY_PAGE.get(page) || [];
    return list.map((ayah) => ({ ayah, arabic: ayah.arabic }));
  }

  getPageImageSource(_page: number): { uri: string } | null {
    return null; // text provider — no image
  }
}

export const textMushafProvider: MushafProvider = new TextMushafProvider();
