import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface StatChipProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  accent?: "primary" | "gold";
  testID?: string;
}

export function StatChip({ icon, label, value, accent = "primary", testID }: StatChipProps) {
  const { colors, mode } = useTheme();
  const tone = accent === "gold"
    ? mode === "light" ? colors.secondary : colors.info
    : mode === "light" ? colors.primary : colors.success;
  return (
    <View
      testID={testID}
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.borderStrong,
          shadowColor: mode === "dark" ? "#000" : "#0a1d12",
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 12,
          shadowOpacity: mode === "dark" ? 0.35 : 0.05,
          elevation: 2,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: tone + "22" }]}>
        <Ionicons name={icon} size={18} color={tone} />
      </View>
      <View style={styles.textCol}>
        <Text style={[styles.value, { color: colors.textPrimary }]}>{value}</Text>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      </View>
    </View>
  );
}

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  testID?: string;
}

export function ScreenHeader({ title, subtitle, onBack, right, testID }: HeaderProps) {
  const { colors } = useTheme();
  return (
    <View testID={testID} style={styles.header}>
      {onBack ? (
        <TouchableOpacity
          testID="header-back-button"
          onPress={onBack}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : null}
      <View style={styles.titleCol}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  textCol: { flex: 1 },
  value: {
    fontSize: 18,
    fontWeight: "700",
  },
  label: {
    fontSize: 11,
    marginTop: 2,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  titleCol: { flex: 1 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
});
