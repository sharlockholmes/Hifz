import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { pageEdgeOrderLabel } from "@/src/features/page-edges/config";
import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

interface OrderModeSelectorProps {
  value: JuzPageOrderMode;
  onChange: (value: JuzPageOrderMode) => void;
}

const OPTIONS: JuzPageOrderMode[] = ["hifz", "normal"];

export function OrderModeSelector({ value, onChange }: OrderModeSelectorProps) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.container, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}
    >
      {OPTIONS.map((option) => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={pageEdgeOrderLabel(option) + " sıralamasını seç"}
            onPress={() => onChange(option)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected ? colors.primary : colors.card,
                borderColor: selected ? colors.primary : colors.borderSoft,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              },
            ]}
          >
            <Text style={[styles.label, { color: selected ? colors.textOnPrimary : colors.textSecondary }]}>
              {pageEdgeOrderLabel(option)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 50,
    padding: 3,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 3,
  },
  option: {
    minHeight: 44,
    flex: 1,
    paddingHorizontal: 10,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
});
