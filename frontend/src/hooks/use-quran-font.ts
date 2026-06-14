// Quran-specific Arabic font loader.
//
// Primary: **Scheherazade New** (SIL) — a Naskh-style font specifically
// engineered for readable Arabic on small screens. Its diacritic positioning
// metrics are unusually generous, which eliminates the harakat-collision
// problem common to many traditional Quran fonts.
//
// Secondary: **Amiri Quran** — the Uthmani-style fallback if you ever want a
// more printed-Mushaf look. Loaded as a second family so `fontFamily` can
// reference either without re-bundling.

import { useFonts } from "expo-font";

export const QURAN_FONT = "ScheherazadeNew";
export const QURAN_FONT_UTHMANI = "AmiriQuran";

const FONT_ASSETS = {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  [QURAN_FONT]: require("../../assets/fonts/ScheherazadeNew-Regular.ttf"),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  [QURAN_FONT_UTHMANI]: require("../../assets/fonts/AmiriQuran-Regular.ttf"),
};

export const useQuranFont = (): readonly [boolean, Error | null] =>
  useFonts(FONT_ASSETS);
