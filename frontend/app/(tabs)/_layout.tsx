import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TourHighlight } from "@/src/components/TourHighlight";
import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";

const TABBAR_INTERIOR_HEIGHT = 64;
const TABBAR_MIN_BOTTOM_PAD = 10;

function GuidedTabButton({ tourStep, ...props }: { tourStep: number } & Record<string, unknown>) {
  const { walkthroughVisible, walkthroughStep } = useTheme();
  const highlighted = walkthroughVisible && walkthroughStep === tourStep;
  const buttonProps = props as any;
  return <TouchableOpacity {...buttonProps} style={[buttonProps.style, highlighted && styles.tourTab]}>
    {buttonProps.children}
    <TourHighlight active={highlighted} radius={14} />
  </TouchableOpacity>;
}

export default function TabsLayout() {
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, TABBAR_MIN_BOTTOM_PAD);
  const pageEdgesTabLabel = t("tabs.page");
  return <Tabs screenOptions={{
    animation: "fade",
    sceneStyle: { backgroundColor: colors.background }, headerShown: false,
    tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textSecondary, tabBarShowLabel: true,
    tabBarLabelStyle: { fontSize: 11, fontWeight: "600", lineHeight: 15, marginTop: 2, paddingBottom: Platform.OS === "android" ? 2 : 0, includeFontPadding: false },
    tabBarIconStyle: { marginTop: Platform.OS === "android" ? 2 : 0 },
    tabBarStyle: { backgroundColor: colors.surfaceTabBar, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, height: TABBAR_INTERIOR_HEIGHT + bottomPad, paddingBottom: bottomPad, paddingTop: 6, shadowColor: mode === "dark" ? "#000" : "#0a1d12", shadowOffset: { width: 0, height: -4 }, shadowOpacity: mode === "dark" ? 0.5 : 0.05, shadowRadius: 14, elevation: 12 },
    tabBarBackground: () => <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceTabBar }]} />,
  }}>
    <Tabs.Screen name="index" options={{ title: t("tabs.home"), tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />, tabBarButtonTestID: "tab-home" }} />
    <Tabs.Screen name="stats" options={{ title: t("tabs.stats"), tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} />, tabBarButtonTestID: "tab-stats", tabBarButton: (props) => <GuidedTabButton {...props} tourStep={3} /> }} />
    <Tabs.Screen name="mistakes" options={{ title: t("tabs.mistakes"), tabBarIcon: ({ color, size }) => <Ionicons name="bookmark" size={size} color={color} />, tabBarButtonTestID: "tab-mistakes", tabBarButton: (props) => <GuidedTabButton {...props} tourStep={4} /> }} />
    <Tabs.Screen name="page-edges" options={{ title: pageEdgesTabLabel, tabBarAccessibilityLabel: t("tabs.pageAccessibility"), tabBarIcon: ({ color, size }) => <Ionicons name="book" size={size} color={color} />, tabBarButtonTestID: "tab-page-edges", tabBarButton: (props) => <GuidedTabButton {...props} tourStep={5} /> }} />
    <Tabs.Screen name="settings" options={{ title: t("tabs.settings"), tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />, tabBarButtonTestID: "tab-settings", tabBarButton: (props) => <GuidedTabButton {...props} tourStep={6} /> }} />
  </Tabs>;
}

const styles = StyleSheet.create({ tourTab: { position: "relative" } });
