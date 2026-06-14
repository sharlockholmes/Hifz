import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface AyahCardProps {
  arabic: string;
  caption?: string;
  testID?: string;
  fontScale?: number;
}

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
      <Text
        style={[
          styles.arabic,
          { color: colors.textPrimary, fontSize: 26 * fontScale, lineHeight: 48 * fontScale },
        ]}
      >
        {arabic}
      </Text>
      {caption ? <Text style={[styles.caption, { color: colors.textSecondary }]}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 22,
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
    textAlign: "right",
    writingDirection: "rtl",
    fontWeight: "500",
  },
  caption: {
    fontSize: 12,
    marginTop: 12,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
});
