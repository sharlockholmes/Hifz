import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface CardProps {
  children: ReactNode;
  style?: ViewStyle | ViewStyle[];
  highlighted?: boolean;
  testID?: string;
}

export function Card({ children, style, highlighted, testID }: CardProps) {
  const { colors, mode } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: highlighted ? colors.secondary : colors.border,
          shadowColor: mode === "dark" ? "#000" : "#0a1d12",
          shadowOpacity: mode === "dark" ? 0.35 : 0.06,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 3,
  },
});
