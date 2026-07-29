import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";

// ── Bottom-tab dimensions ───────────────────────────────────────────
// The tab bar must fit BOTH the icon (~24 px) AND the label (font 11 with
// a 15 px line-height) plus breathing room for descenders (ğ, y, ş).
// Empirically the interior needs ≥ 54 px on top of the device's bottom
// safe area. On web / gesture-less Android devices `insets.bottom` is 0,
// so we clamp with a minimum bottom padding to avoid label clipping.
const TABBAR_INTERIOR_HEIGHT = 64;
const TABBAR_MIN_BOTTOM_PAD = 10;

export default function TabsLayout() {
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();

  const bottomPad = Math.max(insets.bottom, TABBAR_MIN_BOTTOM_PAD);

  return (
    <Tabs
      sceneContainerStyle={{ backgroundColor: colors.background }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          lineHeight: 15,
          marginTop: 2,
          // Reserve room for descenders so ğ / y in "Ana Sayfa" / "Ayarlar"
          // are never clipped.
          paddingBottom: Platform.OS === "android" ? 2 : 0,
          includeFontPadding: false,
        },
        tabBarIconStyle: {
          marginTop: Platform.OS === "android" ? 2 : 0,
        },
        tabBarStyle: {
          backgroundColor: colors.surfaceTabBar,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: TABBAR_INTERIOR_HEIGHT + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
          // Upward-facing shadow lifts the tab bar off the page and makes
          // the boundary visually distinct without needing a thick border.
          shadowColor: mode === "dark" ? "#000" : "#0a1d12",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: mode === "dark" ? 0.5 : 0.05,
          shadowRadius: 14,
          elevation: 12,
        },
        tabBarBackground: () => (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.surfaceTabBar },
            ]}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
          tabBarButtonTestID: "tab-home",
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t("tabs.stats"),
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} />,
          tabBarButtonTestID: "tab-stats",
        }}
      />
      <Tabs.Screen
        name="mistakes"
        options={{
          title: t("tabs.mistakes"),
          tabBarIcon: ({ color, size }) => <Ionicons name="bookmark" size={size} color={color} />,
          tabBarButtonTestID: "tab-mistakes",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
          tabBarButtonTestID: "tab-settings",
        }}
      />
    </Tabs>
  );
}
