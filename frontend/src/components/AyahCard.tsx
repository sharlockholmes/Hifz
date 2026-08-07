import { StyleSheet, Text, View } from "react-native";

import { QuranTextRender } from "@/src/components/arabic/QuranTextRender";
import { useTheme } from "@/src/context/ThemeContext";

interface AyahCardProps {
  arabic: string;
  caption?: string;
  testID?: string;
  fontScale?: number;
}

/**
 * Mushaf-style ayah display.
 *
 * Verse text renders through `QuranTextRender` — a Chromium (WebView)
 * pipeline on native for full Scheherazade OpenType fidelity, and the Text-based
 * ArabicText engine on web (already Chromium). Typography tokens live in
 * `src/theme/typography.ts`; this card is intentionally a thin visual shell.
 */
export function AyahCard({ arabic, caption, testID, fontScale = 1 }: AyahCardProps) {
  const { colors } = useTheme();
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
      <QuranTextRender
        variant="ayah"
        scale={fontScale}
        color={colors.textPrimary}
        backgroundColor={colors.surfaceSecondary}
      >
        {arabic}
      </QuranTextRender>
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
  caption: {
    fontSize: 11,
    marginBottom: 18,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    textAlign: "center",
    fontWeight: "700",
  },
});
