/**
 * SDK loader — lazily requires react-native-google-mobile-ads only when
 * the current runtime can actually run it. Using dynamic `require` inside
 * a guarded function prevents Metro from crashing in Expo Go / web where
 * the native module doesn't exist.
 */
import { isAdsRuntimeSupported } from "./runtime";

// Cached module reference so we don't `require` on every call.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sdkModule: any | null = null;
let attempted = false;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAdsSdk(): any | null {
  if (!isAdsRuntimeSupported) return null;
  if (attempted) return sdkModule;
  attempted = true;
  try {
    // The first public build intentionally contains no advertising SDK.
    // Keep this feature-gated adapter inert until AdMob is explicitly added.
    sdkModule = null;
  } catch (err) {
    // Native module not linked (e.g. running in Expo Go despite the
    // guard). Fail silently — no ads will be shown, app keeps working.
    sdkModule = null;
    // eslint-disable-next-line no-console
    console.warn("[ads] SDK unavailable in this runtime:", err);
  }
  return sdkModule;
}
