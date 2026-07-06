import { useMemo } from "react";
import { StyleProp, Text, TextStyle } from "react-native";

import { ANNOTATION_RUN_RE } from "@/src/data/ayahs";
import { QURAN_FONT } from "@/src/hooks/use-quran-font";

interface QuranTextProps {
  children: string;
  /** Base font size of the main Arabic glyphs (px). */
  baseSize: number;
  /** Line height of the surrounding line (px). Must match the parent so the
   *  smaller annotation glyphs sit on the same baseline. */
  lineHeight: number;
  /** Scale applied to annotation chars relative to baseSize. 0.55 ≈ printed
   *  Mushaf appearance (small superscript-like). */
  annotationScale?: number;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

interface Segment {
  text: string;
  small: boolean;
}

/**
 * Renders Quran text while shrinking waqf markers, end-of-ayah signs, and
 * other small-high recitation annotations (U+0610-U+061A, U+06D6-U+06ED) to
 * a ~55% inline size. The full Quranic text is preserved — only the visual
 * size of the marker glyphs is reduced so they look like the tiny
 * superscript marks in a printed Mushaf instead of full-height letters.
 *
 * Implementation: split the string into runs of "regular" vs "annotation"
 * chars and emit each as a nested <Text>. React Native cleanly inherits the
 * parent's font, color, RTL direction, and base size — we only override
 * fontSize / lineHeight on the small runs.
 */
export function QuranText({
  children,
  baseSize,
  lineHeight,
  annotationScale = 0.55,
  style,
  testID,
}: QuranTextProps) {
  const segments = useMemo<Segment[]>(() => {
    const out: Segment[] = [];
    const re = new RegExp(ANNOTATION_RUN_RE.source, "g");
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(children)) !== null) {
      if (m.index > last) out.push({ text: children.slice(last, m.index), small: false });
      out.push({ text: m[0], small: true });
      last = m.index + m[0].length;
    }
    if (last < children.length) out.push({ text: children.slice(last), small: false });
    return out;
  }, [children]);

  const smallSize = Math.max(10, Math.round(baseSize * annotationScale));

  return (
    <Text
      testID={testID}
      allowFontScaling={false}
      style={[
        {
          fontFamily: QURAN_FONT,
          fontSize: baseSize,
          lineHeight,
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
              fontFamily: QURAN_FONT,
              fontSize: smallSize,
              // Match parent line height so the annotation runs do not push
              // line height taller than the main glyphs.
              lineHeight,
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
