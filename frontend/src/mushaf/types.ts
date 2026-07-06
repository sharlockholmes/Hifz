/**
 * Mushaf provider abstraction.
 *
 * The app is currently text-based (see `TextMushafProvider`). When we're
 * ready to license and ship real Madinah Mushaf page renderings we can
 * ship a second `ImageMushafProvider` implementation and toggle it via
 * the `mushafImagesEnabled` feature flag — no other file needs to change.
 */

import { Ayah } from "@/src/data/ayahs";

export interface MushafPageMetadata {
  page: number;
  juz: number;
  firstAyahId: string;
  lastAyahId: string;
  surahNumbers: number[];
}

/**
 * A single ayah as rendered by the provider. For text providers this is
 * the same string that comes out of `Ayah.arabic`. Image providers would
 * additionally return glyph coordinates on a specific page image.
 */
export interface RenderedAyah {
  ayah: Ayah;
  arabic: string;
  // Image providers only — pixel bounding box on the page image:
  bbox?: { x: number; y: number; w: number; h: number };
}

export type MushafKind = "text" | "image";

export interface MushafProvider {
  readonly kind: MushafKind;
  readonly name: string;

  getPageMetadata(page: number): MushafPageMetadata | null;
  getPageAyahs(page: number): RenderedAyah[];

  /**
   * Image providers return an image source (uri or require). Text providers
   * return null so callers can fall back to the text renderer.
   */
  getPageImageSource(page: number): { uri: string } | null;
}
