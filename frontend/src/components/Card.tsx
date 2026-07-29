import { ReactNode } from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface CardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  /**
   * Visual weight of the card:
   *   - "flat":     regular card (default). Uses `surface` + subtle border.
   *   - "elevated": prominent card (hero stats, big info blocks). Uses
   *                 `surfaceElevated` + stronger border + deeper coloured
   *                 shadow so it visibly floats above `flat` cards.
   */
  variant?: "flat" | "elevated";
  /** When true, the border is drawn in the theme's `secondary` (gold) tone. */
  highlighted?: boolean;
  testID?: string;
}

export function Card({ children, style, highlighted, variant = "flat", testID }: CardProps) {
  const { colors, mode } = useTheme();
  const isDark = mode === "dark";
  const isElevated = variant === "elevated";

  const bg = isElevated ? colors.surfaceElevated : colors.surface;
  const borderColor = highlighted
    ? colors.secondary
    : isElevated
    ? colors.borderStrong
    : colors.border;

  // Coloured shadow gives the "premium app" glow without being loud.
  const shadowColor = isDark
    ? isElevated
      ? colors.glowPrimary // green-tinted shadow on elevated cards in dark
      : "#000000"
    : "#0a1d12";
  const shadowOpacity = isDark
    ? isElevated
      ? 0.9 // the glow color is already low-alpha
      : 0.45
    : isElevated
    ? 0.09
    : 0.06;
  const shadowRadius = isElevated ? 22 : 14;
  const elevation = isElevated ? 6 : 3;

  return (
    <View
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: isElevated ? 1 : StyleSheet.hairlineWidth * 2,
          shadowColor,
          shadowOpacity,
          shadowRadius,
          shadowOffset: { width: 0, height: isElevated ? 8 : 4 },
          elevation,
        },
        Platform.OS === "ios" ? null : { elevation },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
  },
});
