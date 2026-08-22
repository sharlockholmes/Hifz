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

/** Opens the official in-app review sheet when Android/iOS exposes one. */
export async function requestHifzReview(): Promise<"native" | "store"> {
  try {
    const [hasAction, isAvailable] = await Promise.all([
      StoreReview.hasAction(),
      StoreReview.isAvailableAsync(),
    ]);

    if (hasAction && isAvailable) {
      try {
        await StoreReview.requestReview();
        return "native";
      } catch {
        // Play Core may reject sideload/development builds; use the visible store fallback below.
      }
    }
  } catch {
    // Capability checks must never leave the settings action without a visible fallback.
  }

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
