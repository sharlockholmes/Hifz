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
    paddingTop: 8,
    paddingBottom: 6,
  },
  // Medium size for multiple-choice option buttons.
  option: {
    baseSize: 26,
    lineHeightMultiplier: 2.15,
    paddingTop: 6,
    paddingBottom: 4,
  },
  // Small inline usage (e.g. explanation text with mixed Arabic snippets).
  inline: {
    baseSize: 18,
    lineHeightMultiplier: 2.0,
    paddingTop: 0,
    paddingBottom: 0,
  },
  // Compact truncated preview (page-start / page-end ayah cues).
  "page-preview": {
    baseSize: 22,
    lineHeightMultiplier: 2.1,
    paddingTop: 4,
    paddingBottom: 2,
  },
};

export function scaleVariant(v: ArabicVariantTokens, userScale: number): { fontSize: number; lineHeight: number } {
  const fontSize = Math.round(v.baseSize * userScale);
  const lineHeight = Math.round(fontSize * v.lineHeightMultiplier);
  return { fontSize, lineHeight };
}
