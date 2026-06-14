import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface ProgressBarProps {
  value: number; // 0-1
  height?: number;
  label?: string;
  goldFill?: boolean;
  testID?: string;
}

export function ProgressBar({ value, height = 8, label, goldFill, testID }: ProgressBarProps) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View testID={testID} style={styles.container}>
      {label ? <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text> : null}
      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceSecondary, height, borderRadius: height / 2 },
        ]}
      >
        <View
          style={{
            width: `${pct}%`,
            height,
            borderRadius: height / 2,
            backgroundColor: goldFill ? colors.secondary : colors.primary,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  label: {
    fontSize: 12,
    marginBottom: 6,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  track: {
    width: "100%",
    overflow: "hidden",
  },
});
