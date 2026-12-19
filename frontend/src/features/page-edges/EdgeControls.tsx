import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { pageEdgeOrderLabel } from "@/src/features/page-edges/config";
import { OrderModeSelector } from "@/src/features/page-edges/OrderModeSelector";
import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

interface OrderProps {
  order: JuzPageOrderMode;
  onChange: (order: JuzPageOrderMode) => void;
}

export function PageOrder({ order, onChange }: OrderProps) {
  const { colors } = useTheme();
  return (
    <>
      <View style={styles.orderRow}>
        <View style={[styles.orderBadge, { backgroundColor: colors.primaryMuted, borderColor: colors.borderStrong }]}>
          <Ionicons name="swap-vertical" size={14} color={colors.primary} />
          <Text style={[styles.orderBadgeText, { color: colors.primary }]}>{pageEdgeOrderLabel(order)}</Text>
        </View>
      </View>
      <OrderModeSelector value={order} onChange={onChange} />
    </>
  );
}

interface NavigationProps {
  position: number;
  count: number;
  unit?: "page" | "surah";
  onSelect: (position: number) => void;
}

export function EdgeNavigation({ position, count, unit = "page", onSelect }: NavigationProps) {
  const { colors } = useTheme();
  const destination = unit === "page" ? "sayfaya" : "sureye";
  return (
    <View style={styles.navigation}>
      {([-1, 1] as const).map((step) => {
        const next = position + step;
        const disabled = next < 0 || next >= count;
        const forward = step === 1;
        const label = forward ? "Sonraki" : "Önceki";
        const color = forward ? colors.textOnPrimary : colors.textPrimary;
        return (
          <TouchableOpacity
            key={step}
            accessibilityRole="button"
            accessibilityLabel={label + " " + destination + " geç"}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => onSelect(next)}
            style={[
              styles.navButton,
              {
                backgroundColor: forward ? colors.primary : colors.surface,
                borderColor: forward ? colors.primary : colors.border,
                opacity: disabled ? 0.45 : 1,
              },
            ]}
          >
            {!forward && <Ionicons name="arrow-back" size={17} color={color} />}
            <Text style={[styles.navText, { color }]}>{label}</Text>
            {forward && <Ionicons name="arrow-forward" size={17} color={color} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  orderRow: { flexDirection: "row", marginTop: -2, marginBottom: 12 },
  orderBadge: {
    minHeight: 30,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  orderBadgeText: { fontSize: 12, fontWeight: "700" },
  navigation: { marginTop: 22, flexDirection: "row", justifyContent: "space-between", gap: 12 },
  navButton: {
    minHeight: 46,
    flex: 1,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  navText: { fontSize: 14, fontWeight: "700" },
});
