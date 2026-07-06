/**
 * Arabic Typography tokens
 * ────────────────────────
 * Single source of truth for every size / line-height / spacing decision
 * used by the app's Arabic text. Screens should NEVER hard-code these
 * numbers — always go through the `ArabicText` variant system so a future
 * font swap or scale tweak lands in one place.
 *
 * Line heights use the empirically-tuned 2.4× multiplier that clears
 * shadda+madda stacks on 360 px screens without wasted whitespace on
 * simpler ayahs. Annotation scale is set from a printed Mushaf reference —
 * waqf marks in the Madinah Mushaf are ~55% of the main glyph height.
 */

export type ArabicVariant = "ayah" | "option" | "inline" | "page-preview";

export interface ArabicVariantTokens {
  /** Base glyph size, will be multiplied by user's fontScale setting. */
  baseSize: number;
  /** Line-height multiplier applied to baseSize AFTER user scale. */
  lineHeightMultiplier: number;
  /** Annotation (waqf, small-high marks) relative size vs baseSize. */
  annotationScale: number;
  /** Minimum annotation size in px so tiny devices stay legible. */
  minAnnotationSize: number;
  /** Extra vertical padding above the text run. */
  paddingTop: number;
  /** Extra vertical padding below the text run. */
  paddingBottom: number;
}

export const ARABIC_VARIANTS: Record<ArabicVariant, ArabicVariantTokens> = {
  // Large, centred, Mushaf-quality display used in AyahCard.
  ayah: {
    baseSize: 36,
    lineHeightMultiplier: 2.4,
    annotationScale: 0.55,
    minAnnotationSize: 12,
    paddingTop: 8,
    paddingBottom: 6,
  },
  // Medium size for multiple-choice option buttons.
  option: {
    baseSize: 26,
    lineHeightMultiplier: 2.15,
    annotationScale: 0.58,
    minAnnotationSize: 11,
    paddingTop: 6,
    paddingBottom: 4,
  },
  // Small inline usage (e.g. explanation text with mixed Arabic snippets).
  inline: {
    baseSize: 18,
    lineHeightMultiplier: 2.0,
    annotationScale: 0.6,
    minAnnotationSize: 10,
    paddingTop: 0,
    paddingBottom: 0,
  },
  // Compact truncated preview (page-start / page-end ayah cues).
  "page-preview": {
    baseSize: 22,
    lineHeightMultiplier: 2.1,
    annotationScale: 0.58,
    minAnnotationSize: 10,
    paddingTop: 4,
    paddingBottom: 2,
  },
};

export function scaleVariant(v: ArabicVariantTokens, userScale: number): { fontSize: number; lineHeight: number; annotationSize: number } {
  const fontSize = Math.round(v.baseSize * userScale);
  const lineHeight = Math.round(fontSize * v.lineHeightMultiplier);
  const annotationSize = Math.max(v.minAnnotationSize, Math.round(fontSize * v.annotationScale));
  return { fontSize, lineHeight, annotationSize };
}
