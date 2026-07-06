/**
 * ArabicText
 * ──────────
 * The **single** component used everywhere Arabic text is rendered in the
 * app. It handles:
 *
 *   • Mushaf-correct waqf annotation shrinking (U+0610–U+061A, U+06D6–U+06ED)
 *   • RTL direction + Amiri Quran font by default
 *   • Consistent baseline / line-height across the app via typography tokens
 *   • Future font selection (Uthmani ↔ Naskh) via ArabicFontContext
 *   • Memoized token splitting so long ayahs don't re-parse on every render
 *   • Android quirks: `includeFontPadding:false`, `allowFontScaling:false`
 *
 * NEVER render raw Arabic strings with a plain `<Text fontFamily={QURAN_FONT}>`.
 * Always go through `<ArabicText variant="...">`, or diacritic collisions
 * and waqf-mark overflow will silently regress.
 */

import { memo, useMemo } from "react";
import { StyleProp, Text, TextStyle } from "react-native";

import { useArabicFont } from "@/src/context/ArabicFontContext";
import { ANNOTATION_RUN_RE } from "@/src/data/ayahs";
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

interface Segment {
  text: string;
  small: boolean;
}

/**
 * Split a string into runs of normal glyphs vs annotation glyphs.
 * Pure, cheap, memoised at the component level.
 */
function tokenizeAnnotations(input: string): Segment[] {
  const out: Segment[] = [];
  const re = new RegExp(ANNOTATION_RUN_RE.source, "g");
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    if (m.index > last) out.push({ text: input.slice(last, m.index), small: false });
    out.push({ text: m[0], small: true });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ text: input.slice(last), small: false });
  return out;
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
  const { fontSize, lineHeight, annotationSize } = useMemo(
    () => scaleVariant(tokens, scale),
    [tokens, scale],
  );
  const segments = useMemo(() => tokenizeAnnotations(children), [children]);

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
      {segments.map((s, i) =>
        s.small ? (
          <Text
            key={i}
            allowFontScaling={false}
            style={{
              fontFamily: font.active.fontFamily,
              fontSize: annotationSize,
              // Reuse parent line height so annotation runs never grow the row.
              lineHeight,
              color,
              includeFontPadding: false,
            }}
          >
            {s.text}
          </Text>
        ) : (
          s.text
        ),
      )}
    </Text>
  );
}

// Memoised so option-heavy screens (4+ Arabic buttons) don't re-tokenize
// unchanged strings on every parent re-render.
export const ArabicText = memo(ArabicTextImpl);
