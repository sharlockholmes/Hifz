// Quran-specific Arabic font loader. Uses Amiri Quran (Uthmani style),
// the de-facto open-source font for printed Mushaf-style rendering.
// Bundled from /app/frontend/assets/fonts/AmiriQuran-Regular.ttf so it
// works fully offline.

import { useFonts } from "expo-font";

export const QURAN_FONT = "AmiriQuran";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const FONT_ASSET = require("../../assets/fonts/AmiriQuran-Regular.ttf");

export const useQuranFont = (): readonly [boolean, Error | null] =>
  useFonts({ [QURAN_FONT]: FONT_ASSET });
