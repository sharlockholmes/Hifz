// Production Quran font loader: Scheherazade New Regular 4.500.
// The WebView renderer embeds the same font as a data URI; registering the
// asset also keeps native Arabic text consistent on web and fallback paths.

import { useFonts } from "expo-font";

export const QURAN_FONT = "ScheherazadeNew";

const FONT_ASSETS = {
  [QURAN_FONT]: require("../../assets/fonts/ScheherazadeNew-Regular.ttf"),
};

export const useQuranFont = (
  enabled = true,
): readonly [boolean, Error | null] => useFonts(enabled ? FONT_ASSETS : {});
