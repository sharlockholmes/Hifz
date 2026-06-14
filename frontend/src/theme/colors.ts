// Color palette per design guidelines: Classic Islamic green + gold
export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  primaryHover: string;
  secondary: string;
  secondaryHover: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textOnPrimary: string;
  border: string;
  success: string;
  error: string;
  overlay: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  background: "#FDFCF8",
  surface: "#FFFFFF",
  surfaceSecondary: "#F3F5F1",
  primary: "#105D26",
  primaryHover: "#0C4A1E",
  secondary: "#D4AF37",
  secondaryHover: "#C5A059",
  accent: "#F59E0B",
  textPrimary: "#1A201B",
  textSecondary: "#5C6B61",
  textOnPrimary: "#FFFFFF",
  border: "#E5EBE6",
  success: "#16A34A",
  error: "#DC2626",
  overlay: "rgba(0,0,0,0.4)",
  shadow: "rgba(0,0,0,0.06)",
};

export const darkColors: ThemeColors = {
  background: "#09140D",
  surface: "#122117",
  surfaceSecondary: "#1A2E21",
  primary: "#22C55E",
  primaryHover: "#16A34A",
  secondary: "#D4AF37",
  secondaryHover: "#FCD34D",
  accent: "#FBBF24",
  textPrimary: "#F4F7F5",
  textSecondary: "#A3B3A8",
  textOnPrimary: "#0A1A0F",
  border: "#243B2A",
  success: "#4ADE80",
  error: "#EF4444",
  overlay: "rgba(0,0,0,0.6)",
  shadow: "rgba(0,0,0,0.4)",
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
