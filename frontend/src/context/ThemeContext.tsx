import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { getThemeColors, ThemeColors, ThemeMode } from "@/src/theme/colors";
import { AppSettings, DarkThemeStyle, DEFAULT_SETTINGS } from "@/src/types";
import { loadSettings, saveSettings } from "@/src/utils/progress";

interface ThemeContextValue {
  mode: ThemeMode;
  darkThemeStyle: DarkThemeStyle;
  colors: ThemeColors;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  ready: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setSettings(s);
      setReady(true);
    })();
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await saveSettings(next);
    },
    [settings],
  );

  const mode: ThemeMode = useMemo(() => {
    if (settings.themeMode === "system") return system === "dark" ? "dark" : "light";
    return settings.themeMode;
  }, [settings.themeMode, system]);

  const colors = useMemo(
    () => getThemeColors(mode, settings.darkThemeStyle),
    [mode, settings.darkThemeStyle],
  );

  const value = useMemo(
    () => ({ mode, darkThemeStyle: settings.darkThemeStyle, colors, settings, updateSettings, ready }),
    [mode, colors, settings, updateSettings, ready],
  );

  // Hold children back until settings have been loaded from AsyncStorage.
  // Without this, screens (especially quiz generators) can run their
  // one-shot mount effects against the DEFAULT_SETTINGS placeholder and
  // never re-run when the persisted settings finally arrive — which
  // manifests as the memorization range being ignored.
  return (
    <ThemeContext.Provider value={value}>
      {ready ? children : null}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
