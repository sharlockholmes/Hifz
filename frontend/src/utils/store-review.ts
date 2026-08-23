import * as StoreReview from "expo-store-review";
import { Linking, Platform } from "react-native";

const ANDROID_STORE_URL = "market://details?id=com.gulstudios.hifz&showAllReviews=true";
const ANDROID_WEB_STORE_URL = "https://play.google.com/store/apps/details?id=com.gulstudios.hifz&showAllReviews=true";

async function tryOpenUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

async function openAndroidReviewPage(): Promise<"store"> {
  if (await tryOpenUrl(ANDROID_STORE_URL)) {
    return "store";
  }

  if (await tryOpenUrl(ANDROID_WEB_STORE_URL)) {
    return "store";
  }

  throw new Error("HIFZ Play Store review page could not be opened.");
}

/** Opens a deterministic, user-visible store review destination. */
export async function requestHifzReview(): Promise<"store"> {
  if (Platform.OS === "android") {
    return openAndroidReviewPage();
  }

  const storeUrl = StoreReview.storeUrl();
  if (storeUrl && (await tryOpenUrl(storeUrl))) {
    return "store";
  }

  throw new Error("HIFZ store review action is unavailable.");
}

export async function openHifzSupportUrl(url: string): Promise<void> {
  await Linking.openURL(url);
}
