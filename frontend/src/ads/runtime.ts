/**
 * Ads runtime detection
 * ---------------------
 * Central place that decides whether Google AdMob is USABLE right now.
 *
 * Ads only work in a native build (development build via EAS or a
 * production build). They CANNOT run inside:
 *   • Expo Go (native module missing → runtime crash on require)
 *   • Web preview  (module is Android/iOS only)
 *
 * When the user later wants to actually SHOW ads, they only need to:
 *   1. Flip `ADS_ENABLED` to `true` in this file.
 *   2. Replace the placeholder AdMob App IDs in app.json with real ones.
 *   3. Set real ad unit IDs in `AD_UNIT_IDS` below.
 *   4. Rebuild the native binary (EAS build).
 *
 * Everything else — component gating, banner rendering, interstitial
 * frequency, premium bypass — is already wired.
 */
import Constants from "expo-constants";
import { Platform } from "react-native";

import { isPremium } from "@/src/premium";

// ─── MASTER SWITCH ───────────────────────────────────────────────────
// The user (product owner) toggles this to turn all ads on across the
// entire app. When `false`, NO ads request, NO SDK init, NO tracking.
export const ADS_ENABLED = false;

// ─── ENVIRONMENT ─────────────────────────────────────────────────────
export const isAdsRuntimeSupported: boolean =
  Platform.OS !== "web" &&
  // Expo Go reports `storeClient`; native dev/production reports `standalone` or `bare`.
  Constants.executionEnvironment !== "storeClient";

/**
 * Ultimate "can I show an ad right now?" check.
 * Combines: master flag + platform capability + premium entitlement.
 */
export function canShowAds(): boolean {
  if (!ADS_ENABLED) return false;
  if (!isAdsRuntimeSupported) return false;
  if (isPremium()) return false;
  return true;
}

// ─── AD UNIT IDs ─────────────────────────────────────────────────────
// Currently uses Google's official DEMO IDs — safe for development, no
// revenue impact, no policy violation. Replace with real AdMob unit IDs
// before releasing to production.
export const AD_UNIT_IDS = {
  bannerHomeTop: "ca-app-pub-3940256099942544/9214589741",
  bannerHomeBottom: "ca-app-pub-3940256099942544/9214589741",
  bannerQuizBottom: "ca-app-pub-3940256099942544/9214589741",
  interstitialAfterQuiz: "ca-app-pub-3940256099942544/1033173712",
  interstitialAfterSession: "ca-app-pub-3940256099942544/1033173712",
} as const;

export type BannerPlacement =
  | "home-top"
  | "home-bottom"
  | "quiz-bottom";

export type InterstitialTrigger =
  | "afterQuiz"
  | "afterSession"
  | "everyNQuestions";

/** How often (in questions) an interstitial may fire in `everyNQuestions` mode. */
export const INTERSTITIAL_QUESTION_INTERVAL = 25;
