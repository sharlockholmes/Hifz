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

import { ArabicFontProvider } from "@/src/context/ArabicFontContext";
import { ThemeProvider, useTheme } from "@/src/context/ThemeContext";
import { useIconFonts } from "@/src/hooks/use-icon-fonts";
import { useQuranFont } from "@/src/hooks/use-quran-font";

// Keep the native splash visible from cold start until icon fonts register.
// Required because @expo/vector-icons' componentDidMount fallback fires
// Font.loadAsync against a broken vendor path if any <Icon> mounts before
// the family is registered — which throws on Android Expo Go.
// Keep the native exit animation subtle: this is only the hand-off to the
// first themed React frame, never an artificial minimum splash duration.
SplashScreen.setOptions({ duration: 160, fade: true });
SplashScreen.preventAutoHideAsync().catch(() => {});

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

// This boundary only mounts after persisted settings have hydrated because
// ThemeProvider holds its children until then. Hiding from the first layout
// therefore guarantees a themed, non-empty frame directly after the native
// splash rather than racing font readiness against settings hydration.
function StartupReadyBoundary({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const splashHidden = useRef(false);

  const onLayout = useCallback(() => {
    if (splashHidden.current) return;
    splashHidden.current = true;
    requestAnimationFrame(() => {
      SplashScreen.hideAsync().catch(() => {});
    });
  }, []);

  // Premium and ads are currently disabled/no-op. Keep their future boot
  // wiring, but never compete with settings hydration or the first frame.
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      void Promise.all([
        import("@/src/premium"),
        import("@/src/ads/AdManager"),
      ]).then(async ([premium, ads]) => {
        await premium.hydratePremium();
        await ads.adManager.bootstrap();
      }).catch(() => {});
    });
    return () => task.cancel();
  }, []);

  return (
    <View
      onLayout={onLayout}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      {children}
    </View>
  );
}

export default function RootLayout() {
  const [iconsLoaded, iconsError] = useIconFonts();
  // Native Quran text is rendered by the WebView's embedded Scheherazade
  // asset, so registering the same 331 KB font natively must not block the
  // Android launch. Web keeps the native Text fallback registration.
  const [arabicLoaded, arabicError] = useQuranFont(Platform.OS === "web");
  const loaded = iconsLoaded && arabicLoaded;
  const error = iconsError || arabicError;

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ArabicFontProvider>
            <StartupReadyBoundary>
              <RootStack />
            </StartupReadyBoundary>
          </ArabicFontProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
