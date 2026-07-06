import { MushafPageMetadata, MushafProvider, RenderedAyah } from "./types";

/**
 * Image-based Mushaf provider. NOT yet implemented — kept as a placeholder
 * so screens can code against `MushafProvider` today and switch to real
 * Madinah Mushaf renderings later without refactoring.
 *
 * Blockers before this ships:
 *   1. License / permission to distribute a Mushaf image set.
 *   2. Storage strategy (bundled vs on-demand from a CDN).
 *   3. Ayah bounding-box data (per-page JSON).
 */
class ImageMushafProvider implements MushafProvider {
  readonly kind = "image" as const;
  readonly name = "Madinah Mushaf (image) — not enabled";

  getPageMetadata(_page: number): MushafPageMetadata | null {
    return null;
  }

  getPageAyahs(_page: number): RenderedAyah[] {
    return [];
  }

  getPageImageSource(_page: number): { uri: string } | null {
    return null;
  }
}

export const imageMushafProvider: MushafProvider = new ImageMushafProvider();
