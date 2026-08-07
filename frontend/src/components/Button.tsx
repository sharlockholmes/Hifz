import { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  onPress: () => void;
  title: string;
  icon?: ReactNode;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle | ViewStyle[];
  testID?: string;
}

export function Button({
  onPress,
  title,
  icon,
  variant = "primary",
  disabled,
  loading,
  fullWidth,
  style,
  testID,
}: ButtonProps) {
  const { colors, mode } = useTheme();
  const darkPrimary = mode === "dark" && variant === "primary";
  const bg =
    variant === "primary"
      ? darkPrimary
        ? colors.primaryMuted
        : colors.primary
      : variant === "secondary"
        ? "transparent"
        : "transparent";
  const border = darkPrimary
    ? colors.primary
    : variant === "secondary"
      ? colors.secondary
      : "transparent";
  const textColor =
    variant === "primary"
      ? darkPrimary
        ? colors.primary
        : colors.textOnPrimary
      : variant === "secondary"
        ? colors.secondary
        : colors.textPrimary;

  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: darkPrimary || variant === "secondary" ? 1.5 : 0,
          opacity: disabled ? 0.5 : 1,
          width: fullWidth ? "100%" : undefined,
        },
        style,
      ]}
    >
      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <>
            {icon}
            <Text style={[styles.text, { color: textColor }]}>{title}</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: 999,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
