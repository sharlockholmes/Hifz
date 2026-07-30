/**
 * ArabicText
 * ──────────
 * The **single** component used everywhere Arabic text is rendered in the
 * app. It handles:
 *
 *   • RTL direction + KFGQPC HAFS Uthmanic font by default
 *   • Consistent baseline / line-height across the app via typography tokens
 *   • Future font selection (Uthmani ↔ Naskh) via ArabicFontContext
 *   • Android quirks: `includeFontPadding:false`, `allowFontScaling:false`
 *
 * The text is rendered as ONE unbroken run. The KFGQPC HAFS font draws
 * waqf marks and small-high annotation glyphs at mushaf-correct sizes
 * natively (they are designed into the font by the Qur'an Printing
 * Complex), so no manual shrinking is needed. Splitting the string into
 * nested <Text> runs — as the old Amiri-era annotation shrinker did —
 * detaches combining marks (e.g. U+06DF ۟) from their base letters, and
 * the shaper then renders an orphaned dotted-circle "phantom stop mark".
 * NEVER re-introduce per-character run splitting here.
 */

import { memo } from "react";
import { StyleProp, Text, TextStyle } from "react-native";

import { useArabicFont } from "@/src/context/ArabicFontContext";
import { ARABIC_VARIANTS, ArabicVariant, scaleVariant } from "@/src/theme/typography";

interface ArabicTextProps {
  children: string;
  variant?: ArabicVariant;
  /** Per-user font-size scaling from Settings (1 = default). */
  scale?: number;
  /** Overrides for advanced use — prefer variants when possible. */
  color?: string;
  textAlign?: TextStyle["textAlign"];
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

function ArabicTextImpl({
  children,
  variant = "ayah",
  scale = 1,
  color,
  textAlign,
  numberOfLines,
  style,
  testID,
}: ArabicTextProps) {
  const font = useArabicFont();
  const tokens = ARABIC_VARIANTS[variant];
  const { fontSize, lineHeight } = scaleVariant(tokens, scale);

  const align: TextStyle["textAlign"] = textAlign ?? (variant === "option" ? "right" : "center");

  return (
    <Text
      testID={testID}
      allowFontScaling={false}
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: font.active.fontFamily,
          fontSize,
          lineHeight,
          color,
          textAlign: align,
          writingDirection: "rtl",
          letterSpacing: 0,
          paddingTop: tokens.paddingTop,
          paddingBottom: tokens.paddingBottom,
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

// Memoised so option-heavy screens (4+ Arabic buttons) don't re-render
// unchanged strings on every parent re-render.
export const ArabicText = memo(ArabicTextImpl);
