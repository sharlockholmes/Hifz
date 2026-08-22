import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavLightTheme,
  ThemeProvider as NavThemeProvider,
  Theme as NavTheme,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { InteractionManager, Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { FirstUseWalkthrough } from "@/src/components/FirstUseWalkthrough";
import { FirstUseWelcome } from "@/src/components/FirstUseWelcome";
import { ArabicFontProvider } from "@/src/context/ArabicFontContext";
import { ThemeProvider, useTheme } from "@/src/context/ThemeContext";
import { useIconFonts } from "@/src/hooks/use-icon-fonts";
import { useQuranFont } from "@/src/hooks/use-quran-font";
import { markStartup } from "@/src/utils/startup-profile";

markStartup("root module evaluated");
SplashScreen.setOptions({ duration: 160, fade: true });
SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { colors, mode } = useTheme();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  const navTheme = useMemo<NavTheme>(() => {
    const base = mode === "dark" ? NavDarkTheme : NavLightTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        primary: colors.primary,
        notification: colors.secondary,
      },
    };
  }, [mode, colors]);

  return (
    <NavThemeProvider value={navTheme}>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: "slide_from_right", animationDuration: 220 }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quiz/[mode]" />
        <Stack.Screen name="exam" />
        <Stack.Screen name="settings/memorization-range" />
      </Stack>
    </NavThemeProvider>
  );
}

function StartupReadyBoundary({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const splashHidden = useRef(false);

  const onLayout = useCallback(() => {
    if (splashHidden.current) return;
    splashHidden.current = true;
    markStartup("themed root laid out");
    requestAnimationFrame(() => {
      SplashScreen.hideAsync().catch(() => {});
      markStartup("splash hide requested");
    });
  }, []);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      void Promise.all([import("@/src/premium"), import("@/src/ads/AdManager")])
        .then(async ([premium, ads]) => {
          await premium.hydratePremium();
          await ads.adManager.bootstrap();
        })
        .catch(() => {});
    });
    return () => task.cancel();
  }, []);

  return <View onLayout={onLayout} style={{ flex: 1, backgroundColor: colors.background }}>{children}</View>;
}

export default function RootLayout() {
  const [iconsLoaded, iconsError] = useIconFonts();
  const [arabicLoaded, arabicError] = useQuranFont(Platform.OS === "web");
  const loaded = iconsLoaded && arabicLoaded;
  const error = iconsError || arabicError;

  useEffect(() => {
    if (loaded || error) markStartup("root font gate ready");
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ArabicFontProvider>
              <StartupReadyBoundary><RootStack /></StartupReadyBoundary>
          </ArabicFontProvider>
          <FirstUseWelcome />
          <FirstUseWalkthrough />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
