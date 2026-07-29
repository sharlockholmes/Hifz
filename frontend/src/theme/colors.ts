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
  // ─── Premium calm Islamic dark palette ────────────────────────────
  // Design goals (per user request):
  //   • No pure black — soft dark-green greys instead
  //   • Three distinct elevation levels for clean card separation
  //     (background → surface → surfaceSecondary each ~1 step lighter)
  //   • WCAG-comfortable text contrast without harsh pure white
  //   • Warm secondary gold that reads well on dark green
  //   • Colors preserve the light-theme Islamic-green + gold design
  //     language so users don't feel like a different app.
  background: "#101815", // charcoal green, ≈ #101 shade
  surface: "#18221E", // cards
  surfaceSecondary: "#212D28", // elevated / secondary cards
  primary: "#3AB369", // vibrant Islamic green tuned for dark bg
  primaryHover: "#2E9557",
  secondary: "#E2C266", // warm gold, softer than #D4AF37
  secondaryHover: "#EED07A",
  accent: "#F4C36B",
  textPrimary: "#EAF0EC", // soft off-white — reduces eye fatigue vs pure #fff
  textSecondary: "#9DB0A4", // muted green-grey
  textOnPrimary: "#0B140F",
  border: "#2C3B34", // subtle card delineation
  success: "#4ADE80",
  error: "#F87171",
  overlay: "rgba(4,10,7,0.65)",
  shadow: "rgba(0,0,0,0.55)",
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
