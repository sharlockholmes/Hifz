import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useTheme } from "@/src/context/ThemeContext";
import { QURAN_FONT } from "@/src/hooks/use-quran-font";

interface OptionButtonProps {
  label: string;
  index: number;
  arabic?: boolean;
  selected?: boolean;
  correct?: boolean;
  wrong?: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
}

const LETTERS = ["A", "B", "C", "D", "E"];

export function OptionButton({
  label,
  index,
  arabic,
  selected,
  correct,
  wrong,
  disabled,
  onPress,
  testID,
}: OptionButtonProps) {
  const { colors } = useTheme();

  const borderColor = correct
    ? colors.success
    : wrong
      ? colors.error
      : selected
        ? colors.secondary
        : colors.border;

  const bg = correct
    ? colors.success + "1F"
    : wrong
      ? colors.error + "1F"
      : colors.surface;

  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.opt,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: selected || correct || wrong ? 2 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.letter,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.letterText, { color: colors.textPrimary }]}>{LETTERS[index] || ""}</Text>
      </View>
      <Text
        style={[
          arabic ? styles.arabic : styles.latin,
          { color: colors.textPrimary },
        ]}
        numberOfLines={arabic ? 3 : 4}
      >
        {label}
      </Text>
      {correct ? (
        <Ionicons name="checkmark-circle" size={22} color={colors.success} style={styles.icon} />
      ) : wrong ? (
        <Ionicons name="close-circle" size={22} color={colors.error} style={styles.icon} />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  opt: {
    minHeight: 64,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  letter: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  letterText: {
    fontWeight: "700",
    fontSize: 14,
  },
  latin: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    lineHeight: 22,
  },
  arabic: {
    flex: 1,
    fontFamily: QURAN_FONT,
    fontSize: 26,
    lineHeight: 56,
    textAlign: "right",
    writingDirection: "rtl",
    letterSpacing: 0,
    paddingTop: 6,
    paddingBottom: 4,
    includeFontPadding: false,
  },
  icon: {
    marginLeft: 4,
  },
});
