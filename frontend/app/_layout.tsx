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
import { useEffect, useMemo } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ArabicFontProvider } from "@/src/context/ArabicFontContext";
import { ThemeProvider, useTheme } from "@/src/context/ThemeContext";
import { useIconFonts } from "@/src/hooks/use-icon-fonts";
import { useQuranFont } from "@/src/hooks/use-quran-font";
import { adManager } from "@/src/ads/AdManager";
import { hydratePremium } from "@/src/premium";

// Keep the native splash visible from cold start until icon fonts register.
// Required because @expo/vector-icons' componentDidMount fallback fires
// Font.loadAsync against a broken vendor path if any <Icon> mounts before
// the family is registered — which throws on Android Expo Go.
SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { colors, mode } = useTheme();

  // Keep system window background in sync with our theme so the brief
  // moment between screens never shows the native white default.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  // Build a React Navigation theme so the navigator's underlying card /
  // background colors match the app theme. Without this, React Navigation
  // defaults to a white card background — visible as a white flash during
  // push/replace/back transitions.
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
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          navigationBarColor: colors.background,
          animation: "slide_from_right",
          animationDuration: 220,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quiz/[mode]" />
        <Stack.Screen name="exam" />
        <Stack.Screen name="settings/memorization-range" />
      </Stack>
    </NavThemeProvider>
  );
}

// Wrapper that fills the root view with the active theme background so the
// area BEHIND the navigator (visible during transition swaps) is never white.
function Background({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ flex: 1, backgroundColor: colors.background }}>{children}</View>;
}

export default function RootLayout() {
  const [iconsLoaded, iconsError] = useIconFonts();
  const [arabicLoaded, arabicError] = useQuranFont();
  const loaded = iconsLoaded && arabicLoaded;
  const error = iconsError || arabicError;

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  // Boot premium + ads infrastructure once at cold start.
  // Both are no-ops today (feature flags OFF) but wiring them here means
  // no further code changes are needed when the flags flip.
  useEffect(() => {
    let mounted = true;
    (async () => {
      await hydratePremium();
      if (!mounted) return;
      await adManager.bootstrap();
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ArabicFontProvider>
            <Background>
              <RootStack />
            </Background>
          </ArabicFontProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
