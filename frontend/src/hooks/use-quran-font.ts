// Quran-specific Arabic font loader.
//
// Primary: **KFGQPC HAFS Uthmanic Script** (UthmanicHafs1 Ver18) — the
// official King Fahd Glorious Qur'an Printing Complex font used for the
// Madinah Mushaf. Its GPOS/GSUB tables position every harakat, shadda,
// madd and waqf mark exactly as printed, which fixes the rare diacritic
// drift Amiri showed on some Android shapers. Verified to cover 100% of
// the codepoints used by our Tanzil Uthmani text (69 unique chars).
//
// Secondary: **Scheherazade New** (SIL) — kept loaded for any future
// "Naskh style" toggle (better for very long-form reading mode).

import { useFonts } from "expo-font";

export const QURAN_FONT = "UthmanicHafs";
export const QURAN_FONT_NASKH = "ScheherazadeNew";

const FONT_ASSETS = {
  [QURAN_FONT]: require("../../assets/fonts/UthmanicHafs1Ver18.ttf"),
  [QURAN_FONT_NASKH]: require("../../assets/fonts/ScheherazadeNew-Regular.ttf"),
};

export const useQuranFont = (): readonly [boolean, Error | null] =>
  useFonts(FONT_ASSETS);
