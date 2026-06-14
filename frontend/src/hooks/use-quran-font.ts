// Quran-specific Arabic font loader.
//
// Primary: **Amiri Quran** (Uthmani style) — chosen because it renders the
// classical Hafiz Osman / Madinah-style Mushaf look the user wants. The
// previous diacritic-collision problem was caused by our small font size
// and tight line-height, NOT by Amiri itself. With the current 36 px /
// 2.4× line-height settings every harakat has room to breathe.
//
// Secondary: **Scheherazade New** (SIL) — kept loaded for any future
// "Naskh style" toggle (better for very long-form reading mode).

import { useFonts } from "expo-font";

export const QURAN_FONT = "AmiriQuran";
export const QURAN_FONT_NASKH = "ScheherazadeNew";

const FONT_ASSETS = {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  [QURAN_FONT]: require("../../assets/fonts/AmiriQuran-Regular.ttf"),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  [QURAN_FONT_NASKH]: require("../../assets/fonts/ScheherazadeNew-Regular.ttf"),
};

export const useQuranFont = (): readonly [boolean, Error | null] =>
  useFonts(FONT_ASSETS);
