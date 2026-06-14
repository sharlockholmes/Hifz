import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { QURAN_FONT } from "@/src/hooks/use-quran-font";

interface AyahCardProps {
  arabic: string;
  caption?: string;
  testID?: string;
  fontScale?: number;
}

/**
 * Mushaf-style ayah display.
 *
 * Typography rules — tuned for small mobile screens where harakat
 * (fatha/kasra/damma/shadda/madd/sukun/dagger-alif) tend to collide:
 *
 *  • Scheherazade New (SIL) — generous diacritic metrics by design.
 *  • Font size scales with the user's Settings preference but starts large
 *    (36px) so the marks are unambiguous even on a 360px-wide screen.
 *  • Line height = 2.4 × font size — generous vertical breathing room so
 *    shadda+fatha stacks never touch the line above.
 *  • letterSpacing stays at 0 — Arabic ligatures break with positive values.
 *  • Extra top/bottom padding so high marks (shadda+madda) don't clip the
 *    card's rounded border on rare wraps.
 *  • includeFontPadding:false — kills the Android extra leading that causes
 *    visible gaps inside an otherwise tightly-styled text container.
 */
export function AyahCard({ arabic, caption, testID, fontScale = 1 }: AyahCardProps) {
  const { colors } = useTheme();
  const size = Math.round(36 * fontScale);
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: colors.secondary }]} />
      {caption ? (
        <Text style={[styles.caption, { color: colors.textSecondary }]}>{caption}</Text>
      ) : null}
      <Text
        allowFontScaling={false}
        style={[
          styles.arabic,
          {
            color: colors.textPrimary,
            fontSize: size,
            lineHeight: Math.round(size * 2.4),
          },
        ]}
      >
        {arabic}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingTop: 22,
    paddingBottom: 28,
    paddingHorizontal: 24,
    paddingLeft: 28,
    position: "relative",
    overflow: "hidden",
  },
  accent: {
    position: "absolute",
    left: 0,
    top: 18,
    bottom: 18,
    width: 4,
    borderRadius: 2,
  },
  arabic: {
    fontFamily: QURAN_FONT,
    textAlign: "center",
    writingDirection: "rtl",
    letterSpacing: 0,
    paddingTop: 8,
    paddingBottom: 6,
    includeFontPadding: false,
  },
  caption: {
    fontSize: 11,
    marginBottom: 18,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    textAlign: "center",
    fontWeight: "700",
  },
});
