import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { getThemeColors, ThemeColors, ThemeMode } from "@/src/theme/colors";
import { AppSettings, DarkThemeStyle, DEFAULT_SETTINGS } from "@/src/types";
import { loadSettings, saveSettings } from "@/src/utils/progress";
import { markStartup } from "@/src/utils/startup-profile";

interface ThemeContextValue { mode: ThemeMode; darkThemeStyle: DarkThemeStyle; colors: ThemeColors; settings: AppSettings; updateSettings: (patch: Partial<AppSettings>) => Promise<void>; ready: boolean; walkthroughWelcomeVisible: boolean; walkthroughVisible: boolean; walkthroughPending: boolean; walkthroughStep: number; setWalkthroughStep: (step: number) => void; acceptWalkthroughWelcome: () => void; skipWalkthroughWelcome: () => Promise<void>; startWalkthrough: () => void; completeWalkthrough: () => Promise<void>; restartWalkthrough: () => Promise<void>; }
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [walkthroughWelcomeVisible, setWalkthroughWelcomeVisible] = useState(false);
  const [walkthroughVisible, setWalkthroughVisible] = useState(false);
  const [walkthroughPending, setWalkthroughPending] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);

  useEffect(() => { (async () => {
    markStartup("settings hydration started");
    const hydratedSettings = await loadSettings();
    setSettings(hydratedSettings);
    if (!hydratedSettings.walkthroughCompleted) { setWalkthroughStep(0); setWalkthroughWelcomeVisible(true); }
    setReady(true);
    markStartup("settings hydration finished");
  })(); }, []);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => { const next = { ...settings, ...patch }; setSettings(next); await saveSettings(next); }, [settings]);
  const acceptWalkthroughWelcome = useCallback(() => { setWalkthroughWelcomeVisible(false); setWalkthroughStep(0); setWalkthroughPending(true); }, []);
  const skipWalkthroughWelcome = useCallback(async () => { setWalkthroughWelcomeVisible(false); setWalkthroughVisible(false); setWalkthroughPending(false); await updateSettings({ walkthroughCompleted: true }); }, [updateSettings]);
  const startWalkthrough = useCallback(() => { setWalkthroughPending(false); setWalkthroughVisible(true); }, []);
  const completeWalkthrough = useCallback(async () => { setWalkthroughWelcomeVisible(false); setWalkthroughVisible(false); setWalkthroughPending(false); await updateSettings({ walkthroughCompleted: true }); }, [updateSettings]);
  const restartWalkthrough = useCallback(async () => { setWalkthroughWelcomeVisible(false); setWalkthroughStep(0); setWalkthroughVisible(false); setWalkthroughPending(true); await updateSettings({ walkthroughCompleted: false }); }, [updateSettings]);
  const mode: ThemeMode = useMemo(() => settings.themeMode === "system" ? (system === "dark" ? "dark" : "light") : settings.themeMode, [settings.themeMode, system]);
  const colors = useMemo(() => getThemeColors(mode, settings.darkThemeStyle), [mode, settings.darkThemeStyle]);
  const value = useMemo(() => ({ mode, darkThemeStyle: settings.darkThemeStyle, colors, settings, updateSettings, ready, walkthroughWelcomeVisible, walkthroughVisible, walkthroughPending, walkthroughStep, setWalkthroughStep, acceptWalkthroughWelcome, skipWalkthroughWelcome, startWalkthrough, completeWalkthrough, restartWalkthrough }), [mode, colors, settings, updateSettings, ready, walkthroughWelcomeVisible, walkthroughVisible, walkthroughPending, walkthroughStep, acceptWalkthroughWelcome, skipWalkthroughWelcome, startWalkthrough, completeWalkthrough, restartWalkthrough]);
  return <ThemeContext.Provider value={value}>{ready ? children : null}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue { const ctx = useContext(ThemeContext); if (!ctx) throw new Error("useTheme must be used within ThemeProvider"); return ctx; }
