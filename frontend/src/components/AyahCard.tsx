import { StyleSheet, Text, View } from "react-native";

import { ArabicText } from "@/src/components/arabic/ArabicText";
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
 * All Arabic typography decisions live in the central `ArabicText` component
 * (see `src/components/arabic/ArabicText.tsx`) and its typography tokens
 * (`src/theme/typography.ts`). This card is intentionally a thin visual
 * shell around it — the Amiri Quran font, waqf-mark shrinking, RTL,
 * line-height and Android quirks are all handled centrally so every
 * screen that renders Arabic behaves identically.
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
      <ArabicText variant="ayah" scale={fontScale} color={colors.textPrimary}>
        {arabic}
      </ArabicText>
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
