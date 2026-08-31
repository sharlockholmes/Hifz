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

/** Opens a deterministic, user-visible Play Store review destination. */
export async function openHifzReviewPage(): Promise<"store"> {
  if (Platform.OS === "android") {
    return openAndroidReviewPage();
  }

  if (await tryOpenUrl(ANDROID_WEB_STORE_URL)) {
    return "store";
  }

  throw new Error("HIFZ store review action is unavailable.");
}

export async function openHifzSupportUrl(url: string): Promise<void> {
  await Linking.openURL(url);
}
