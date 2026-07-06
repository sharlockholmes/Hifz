/**
 * NumberStepper — simple accessible +/- picker for integer settings.
 * Used by the Memorization Range screen (page 1–604, juz 1–30).
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface NumberStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  step?: number;
  label?: string;
  suffix?: string;
  testID?: string;
}

export function NumberStepper({
  value,
  min,
  max,
  onChange,
  step = 1,
  label,
  suffix,
  testID,
}: NumberStepperProps) {
  const { colors } = useTheme();

  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const set = (n: number) => onChange(clamp(n));

  return (
    <View style={styles.wrap} testID={testID}>
      {label ? (
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.stepper,
          { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
        ]}
      >
        <TouchableOpacity
          testID={testID ? `${testID}-dec` : undefined}
          onPress={() => set(value - step)}
          disabled={value <= min}
          style={[
            styles.btn,
            { borderColor: colors.border },
            value <= min && { opacity: 0.35 },
          ]}
        >
          <Ionicons name="remove" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.valueWrap}>
          <Text style={[styles.value, { color: colors.textPrimary }]}>
            {value}
            {suffix ? (
              <Text style={[styles.suffix, { color: colors.textSecondary }]}>{` ${suffix}`}</Text>
            ) : null}
          </Text>
        </View>
        <TouchableOpacity
          testID={testID ? `${testID}-inc` : undefined}
          onPress={() => set(value + step)}
          disabled={value >= max}
          style={[
            styles.btn,
            { borderColor: colors.border },
            value >= max && { opacity: 0.35 },
          ]}
        >
          <Ionicons name="add" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  btn: {
    width: 52,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  valueWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  suffix: {
    fontSize: 13,
    fontWeight: "500",
  },
});
