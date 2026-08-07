import type { DarkThemeStyle, QuizMode } from "@/src/types";

export type ThemeMode = "light" | "dark";

/**
 * Semantic application colors. Components consume these roles rather than
 * deciding their own light or dark colours.
 */
export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  card: string;
  cardSoft: string;
  surfaceTabBar: string;

  primary: string;
  primaryHover: string;
  primaryMuted: string;
  secondary: string;
  secondaryHover: string;
  secondaryMuted: string;
  secondaryAccent: string;
  secondarySoft: string;
  cyanAccent: string;
  cyanSoft: string;
  accent: string;
  accentPressed: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  textOnAccent: string;

  border: string;
  borderStrong: string;
  borderSoft: string;

  success: string;
  info: string;
  warning: string;
  error: string;
  overlay: string;
  shadow: string;
  glowPrimary: string;
  glowSecondary: string;

  gradientHeroFrom: string;
  gradientHeroTo: string;
  modeAccents: Record<QuizMode, string>;
}

export const lightColors: ThemeColors = {
  background: "#FDFCF8",
  surface: "#FFFFFF",
  surfaceSecondary: "#F3F5F1",
  surfaceElevated: "#FFFFFF",
  card: "#FFFFFF",
  cardSoft: "#F8F9F6",
  surfaceTabBar: "#FFFFFF",
  primary: "#105D26",
  primaryHover: "#0C4A1E",
  primaryMuted: "#E7F1E9",
  secondary: "#D4AF37",
  secondaryHover: "#C5A059",
  secondaryMuted: "#FBF3DA",
  secondaryAccent: "#A3617D",
  secondarySoft: "#F6E9EE",
  cyanAccent: "#2D6AA0",
  cyanSoft: "#E5F0F8",
  accent: "#F59E0B",
  accentPressed: "#D97706",
  textPrimary: "#1A201B",
  textSecondary: "#5C6B61",
  textMuted: "#78837C",
  textOnPrimary: "#FFFFFF",
  textOnAccent: "#241800",
  border: "#E5EBE6",
  borderStrong: "#D2DAD3",
  borderSoft: "#EEF1EC",
  success: "#16A34A",
  info: "#2D6AA0",
  warning: "#D97706",
  error: "#DC2626",
  overlay: "rgba(0,0,0,0.4)",
  shadow: "rgba(0,0,0,0.06)",
  glowPrimary: "rgba(16,93,38,0.14)",
  glowSecondary: "rgba(212,175,55,0.16)",
  gradientHeroFrom: "#105D26",
  gradientHeroTo: "#0C4A1E",
  modeAccents: {
    page_start: "#105D26", page_end: "#2D6AA0", surah: "#A3617D",
    juz: "#D4AF37", continue: "#A3617D", previous: "#2D6AA0", next: "#105D26",
  },
};

/** Deep, warm green-neutral layers with a controlled Hıfz green accent. */
export const darkGreenColors: ThemeColors = {
  background: "#0B1210",
  surface: "#111A17",
  surfaceSecondary: "#16211D",
  surfaceElevated: "#16211D",
  card: "#192620",
  cardSoft: "#142019",
  surfaceTabBar: "#111A17",
  primary: "#3DDC84",
  primaryHover: "#32C977",
  primaryMuted: "#183C2B",
  secondary: "#3DDC84",
  secondaryHover: "#32C977",
  secondaryMuted: "#183C2B",
  secondaryAccent: "#7EA6D8",
  secondarySoft: "#1D3044",
  cyanAccent: "#7CC7D9",
  cyanSoft: "#18323A",
  accent: "#3DDC84",
  accentPressed: "#32C977",
  textPrimary: "#F1F5F3",
  textSecondary: "#B7C3BD",
  textMuted: "#829189",
  textOnPrimary: "#0B1210",
  textOnAccent: "#0B1210",
  border: "#293A33",
  borderStrong: "#2B6B4C",
  borderSoft: "#1E2B25",
  success: "#3DDC84",
  info: "#7EA6D8",
  warning: "#F6C56A",
  error: "#F87171",
  overlay: "rgba(4,8,6,0.72)",
  shadow: "rgba(0,0,0,0.55)",
  glowPrimary: "rgba(61,220,132,0.12)",
  glowSecondary: "rgba(61,220,132,0.10)",
  gradientHeroFrom: "#192620",
  gradientHeroTo: "#16211D",
  modeAccents: {
    page_start: "#3DDC84", page_end: "#3DDC84", surah: "#3DDC84",
    juz: "#3DDC84", continue: "#3DDC84", previous: "#3DDC84", next: "#3DDC84",
  },
};

/** Obsidian: warm premium neutrals with champagne and soft plum accents. */
export const darkObsidianColors: ThemeColors = {
  background: "#0F0F12",
  surface: "#17161B",
  surfaceSecondary: "#201E25",
  surfaceElevated: "#201E25",
  card: "#24212A",
  cardSoft: "#1C1A20",
  surfaceTabBar: "#17161B",
  primary: "#D1B06B",
  primaryHover: "#B99555",
  primaryMuted: "#332B1F",
  secondary: "#B87592",
  secondaryHover: "#9E5F7A",
  secondaryMuted: "#302129",
  secondaryAccent: "#B87592",
  secondarySoft: "#302129",
  cyanAccent: "#7EA6D8",
  cyanSoft: "#203040",
  accent: "#D1B06B",
  accentPressed: "#B99555",
  textPrimary: "#F6F1E8",
  textSecondary: "#C9C1B8",
  textMuted: "#918A92",
  textOnPrimary: "#201A10",
  textOnAccent: "#201A10",
  border: "#35313C",
  borderStrong: "#4A4140",
  borderSoft: "#29262F",
  success: "#58B987",
  info: "#7EA6D8",
  warning: "#D8A34A",
  error: "#E06B75",
  overlay: "rgba(8,7,10,0.74)",
  shadow: "rgba(0,0,0,0.58)",
  glowPrimary: "rgba(209,176,107,0.12)",
  glowSecondary: "rgba(184,117,146,0.10)",
  gradientHeroFrom: "#24212A",
  gradientHeroTo: "#1C1A20",
  modeAccents: {
    page_start: "#D1B06B", page_end: "#7EA6D8", surah: "#B87592",
    juz: "#D8A34A", continue: "#B87592", previous: "#7EA6D8", next: "#D1B06B",
  },
};

/** Midnight Navy: quiet navy layers with champagne, ice-blue and cyan accents. */
export const darkMidnightColors: ThemeColors = {
  background: "#0B1220",
  surface: "#111827",
  surfaceSecondary: "#172033",
  surfaceElevated: "#172033",
  card: "#1B2638",
  cardSoft: "#141D2C",
  surfaceTabBar: "#111827",
  primary: "#D6B35E",
  primaryHover: "#B99543",
  primaryMuted: "#332B19",
  secondary: "#6EA8D9",
  secondaryHover: "#568EBE",
  secondaryMuted: "#172A40",
  secondaryAccent: "#6EA8D9",
  secondarySoft: "#172A40",
  cyanAccent: "#7CC7D9",
  cyanSoft: "#17313D",
  accent: "#D6B35E",
  accentPressed: "#B99543",
  textPrimary: "#F4F1EA",
  textSecondary: "#B8C2D1",
  textMuted: "#7F8A9A",
  textOnPrimary: "#211A0C",
  textOnAccent: "#211A0C",
  border: "#2E3A50",
  borderStrong: "#4A5263",
  borderSoft: "#222D40",
  success: "#58B987",
  info: "#6EA8D9",
  warning: "#D8A34A",
  error: "#E06B75",
  overlay: "rgba(5,9,16,0.76)",
  shadow: "rgba(0,0,0,0.60)",
  glowPrimary: "rgba(214,179,94,0.12)",
  glowSecondary: "rgba(110,168,217,0.10)",
  gradientHeroFrom: "#1B2638",
  gradientHeroTo: "#141D2C",
  modeAccents: {
    page_start: "#D6B35E", page_end: "#6EA8D9", surah: "#7CC7D9",
    juz: "#D8A34A", continue: "#6EA8D9", previous: "#7CC7D9", next: "#D6B35E",
  },
};

/**
 * Each dark style owns a complete semantic palette. Components consume only
 * ThemeColors, so a future non-green style can be added here without
 * scattering style-name checks across production UI code.
 */
export const darkPalettes: Record<DarkThemeStyle, ThemeColors> = {
  "hifz-green": darkGreenColors,
  obsidian: darkObsidianColors,
  midnight: darkMidnightColors,
};

export function getThemeColors(mode: ThemeMode, darkThemeStyle: DarkThemeStyle): ThemeColors {
  return mode === "light" ? lightColors : darkPalettes[darkThemeStyle];
}
