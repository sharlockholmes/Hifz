import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { QURAN_FONT } from "@/src/hooks/use-quran-font";

interface AyahCardProps {
  arabic: string;
  caption?: string;
  testID?: string;
  fontScale?: number;
}

export function AyahCard({ arabic, caption, testID, fontScale = 1 }: AyahCardProps) {
  const { colors } = useTheme();
  // Sized for Mushaf-style readability. Amiri Quran is a relatively compact
  // glyph, so we run a touch larger than a typical UI font and use 2× line
  // height so harakat (fatha/kasra/damma/shadda/madd/sukun) breathe.
  const size = 32 * fontScale;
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
        style={[
          styles.arabic,
          {
            color: colors.textPrimary,
            fontSize: size,
            lineHeight: size * 2,
          },
        ]}
        // Keep ligatures intact — never break with letterSpacing > 0.
      >
        {arabic}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    paddingTop: 18,
    paddingBottom: 22,
    paddingHorizontal: 22,
    paddingLeft: 26,
    position: "relative",
    overflow: "hidden",
  },
  accent: {
    position: "absolute",
    left: 0,
    top: 16,
    bottom: 16,
    width: 4,
    borderRadius: 2,
  },
  arabic: {
    fontFamily: QURAN_FONT,
    textAlign: "center",
    writingDirection: "rtl",
    // Larger letter spacing breaks Arabic ligatures; keep at 0.
    letterSpacing: 0,
    // Padding above the first line so the high diacritics (shadda, madd,
    // dagger-alif) don't get clipped by the caption / card top.
    paddingTop: 6,
    paddingBottom: 4,
    includeFontPadding: false,
  },
  caption: {
    fontSize: 11,
    marginBottom: 14,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    textAlign: "center",
    fontWeight: "700",
  },
});
