// Color palette per design guidelines: Classic Islamic green + gold
export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  // ─── Surfaces (increasing elevation) ────────────────────────────
  background: string;
  /** Standard card surface. */
  surface: string;
  /** Alternate surface for compact / grouped cards (settings rows). */
  surfaceSecondary: string;
  /** Higher-elevation surface for hero / stat / feature cards. */
  surfaceElevated: string;
  /** Bottom-tab bar background — visually distinct from page. */
  surfaceTabBar: string;

  // ─── Accents ────────────────────────────────────────────────────
  primary: string;
  primaryHover: string;
  /** A muted tint of primary — great for badges, chips, tiny highlights. */
  primaryMuted: string;
  secondary: string;
  secondaryHover: string;
  /** A muted tint of secondary — great for gold-tinted badge backgrounds. */
  secondaryMuted: string;
  accent: string;

  // ─── Text ───────────────────────────────────────────────────────
  textPrimary: string;
  textSecondary: string;
  textOnPrimary: string;

  // ─── Structural ─────────────────────────────────────────────────
  border: string;
  /** Slightly stronger border for elevated cards. */
  borderStrong: string;

  // ─── Feedback ───────────────────────────────────────────────────
  success: string;
  error: string;
  overlay: string;
  shadow: string;
  /** Coloured glow tint for premium shadow effects on hero cards. */
  glowPrimary: string;
  glowSecondary: string;

  // ─── Hero gradient stops ────────────────────────────────────────
  gradientHeroFrom: string;
  gradientHeroTo: string;
}

export const lightColors: ThemeColors = {
  background: "#FDFCF8",
  surface: "#FFFFFF",
  surfaceSecondary: "#F3F5F1",
  surfaceElevated: "#FFFFFF",
  surfaceTabBar: "#FFFFFF",
  primary: "#105D26",
  primaryHover: "#0C4A1E",
  primaryMuted: "#E7F1E9",
  secondary: "#D4AF37",
  secondaryHover: "#C5A059",
  secondaryMuted: "#FBF3DA",
  accent: "#F59E0B",
  textPrimary: "#1A201B",
  textSecondary: "#5C6B61",
  textOnPrimary: "#FFFFFF",
  border: "#E5EBE6",
  borderStrong: "#D2DAD3",
  success: "#16A34A",
  error: "#DC2626",
  overlay: "rgba(0,0,0,0.4)",
  shadow: "rgba(0,0,0,0.06)",
  glowPrimary: "rgba(16, 93, 38, 0.14)",
  glowSecondary: "rgba(212, 175, 55, 0.16)",
  gradientHeroFrom: "#105D26",
  gradientHeroTo: "#0C4A1E",
};

// ─── Dark palette v2 — warm, layered, premium ─────────────────────
// Design intent (per user redesign request):
//   • Not just "dark colors" — a genuinely REDESIGNED feel: warmer,
//     more airy, three separate elevation layers with visible tone
//     differences, tab bar visually distinct from page.
//   • Warm cream text (#F1EDE1) instead of cold pure white — calmer.
//   • Two vibrant-but-restful green accents (primary + hero-gradient).
//   • Gold used consistently: title accents, waqf hints, streak badges.
//   • Coloured glow shadows give the "premium app" feel without any
//     heavy visual noise.
export const darkColors: ThemeColors = {
  background: "#0D1614", // deep forest floor, faint warm undertone
  surface: "#1A2320", // regular card — one step up
  surfaceSecondary: "#141D1A", // settings-row style low-contrast surface
  surfaceElevated: "#24312B", // hero cards & elevated stats — clearly warmer
  surfaceTabBar: "#08110E", // DARKER than page so tab bar reads as its own layer
  primary: "#3FCB78", // vibrant Islamic green (WCAG-friendly on dark)
  primaryHover: "#33B268",
  primaryMuted: "#193A26", // green-tinted background for badges
  secondary: "#F1C568", // warm honey gold — consistent across app
  secondaryHover: "#F5D387",
  secondaryMuted: "#3B2E15", // dark gold background for streak / range pills
  accent: "#F0A93A",
  textPrimary: "#F1EDE1", // WARM cream, not cold white — reduces eye strain
  textSecondary: "#A6B4A8", // warm sage green
  textOnPrimary: "#082014",
  border: "#2A3730", // subtle divider
  borderStrong: "#3F5449", // elevated cards get a stronger perimeter
  success: "#4ADE80",
  error: "#F87171",
  overlay: "rgba(4,10,7,0.68)",
  shadow: "rgba(0,0,0,0.55)",
  glowPrimary: "rgba(63, 203, 120, 0.22)",
  glowSecondary: "rgba(241, 197, 104, 0.18)",
  gradientHeroFrom: "#22A15E", // fresh vibrant green top
  gradientHeroTo: "#0F3D22", // deep bottom for depth
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
