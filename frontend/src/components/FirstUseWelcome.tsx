import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/context/ThemeContext";

const AMBER = "#E8B84A";

export function FirstUseWelcome() {
  const { colors, walkthroughWelcomeVisible, acceptWalkthroughWelcome, skipWalkthroughWelcome } = useTheme();
  const insets = useSafeAreaInsets();

  if (!walkthroughWelcomeVisible) return null;

  return (
    <View
      accessibilityViewIsModal
      style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}
    >
      <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: "rgba(232, 184, 74, 0.48)" }]}>
        <View style={styles.iconWrap}>
          <Ionicons name="sparkles" size={22} color={AMBER} />
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Hıfz’a Hoş Geldin</Text>
        <View style={styles.accent} />
        <Text style={[styles.body, { color: colors.textSecondary }]}>Uygulamayı kısa bir turla tanımak ister misin?</Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Uygulamayı tanı"
          onPress={acceptWalkthroughWelcome}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryText}>Uygulamayı Tanı</Text>
          <Ionicons name="arrow-forward" size={17} color="#1D1607" />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Tanıtımı şimdilik geç"
          onPress={() => void skipWalkthroughWelcome()}
          style={[styles.secondaryButton, { borderColor: colors.border }]}
        >
          <Text style={[styles.secondaryText, { color: colors.textPrimary }]}>Şimdilik Geç</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
    elevation: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "100%",
    maxWidth: 410,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 7 },
    elevation: 10,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    backgroundColor: "rgba(232, 184, 74, 0.14)",
  },
  title: { fontSize: 21, lineHeight: 27, fontWeight: "800" },
  accent: { width: 34, height: 2, borderRadius: 999, backgroundColor: AMBER, marginTop: 7 },
  body: { marginTop: 12, fontSize: 15, lineHeight: 22 },
  primaryButton: {
    minHeight: 46,
    marginTop: 20,
    borderRadius: 13,
    paddingHorizontal: 16,
    backgroundColor: AMBER,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: { color: "#1D1607", fontSize: 15, fontWeight: "800" },
  secondaryButton: {
    minHeight: 44,
    marginTop: 9,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  secondaryText: { fontSize: 14, fontWeight: "700" },
});
