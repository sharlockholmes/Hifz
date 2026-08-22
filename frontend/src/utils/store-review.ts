import * as StoreReview from "expo-store-review";
import { Linking } from "react-native";

const ANDROID_STORE_URL = "market://details?id=com.gulstudios.hifz";
const ANDROID_WEB_STORE_URL = "https://play.google.com/store/apps/details?id=com.gulstudios.hifz";

/** Opens the official in-app review sheet when Android/iOS exposes one. */
export async function requestHifzReview(): Promise<"native" | "store"> {
  if (await StoreReview.isAvailableAsync()) {
    await StoreReview.requestReview();
    return "native";
  }

  const canOpenMarket = await Linking.canOpenURL(ANDROID_STORE_URL);
  await Linking.openURL(canOpenMarket ? ANDROID_STORE_URL : ANDROID_WEB_STORE_URL);
  return "store";
}

export async function openHifzSupportUrl(url: string): Promise<void> {
  await Linking.openURL(url);
}
