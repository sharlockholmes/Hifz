/**
 * Feature Flags
 * ─────────────
 * Central switchboard for features that are architecturally scaffolded but
 * not yet exposed to end users (ads, premium, cloud sync, alternative Arabic
 * fonts, image-based Mushaf, etc).
 *
 * Currently backed by a static object so we can flip flags at build time.
 * The public API (`isEnabled`, `getFlags`, `overrideFlag` for tests) is
 * intentionally minimal — later we can swap the store for remote config
 * (Firebase / RevenueCat entitlements / server) without touching call
 * sites.
 *
 * NEVER call `overrideFlag` from product code — it's for tests / dev tools
 * only. Production code should read flags at boot and be reactive to a
 * single feature-flag context if needed.
 */

export type FeatureFlagKey =
  // ---- Content / Rendering ----
  | "arabicFontSelectionEnabled" // Multiple Arabic fonts (Uthmani/Naskh/IndoPak)
  | "mushafImagesEnabled"        // Real Madinah Mushaf page images (long-term)

  // ---- Monetisation ----
  | "adsEnabled"                 // AdMob banner/interstitial ads (Android first)
  | "premiumEnabled"             // In-app purchase / RevenueCat entitlements

  // ---- Sync ----
  | "cloudSyncEnabled"           // Progress sync to cloud (requires account)
  | "accountsEnabled"            // Account creation / sign-in

  // ---- Gamification ----
  | "gamificationEnabled"        // Badges, levels, streaks (planned)
  ;

export type FeatureFlags = Record<FeatureFlagKey, boolean>;

const DEFAULT_FLAGS: FeatureFlags = {
  arabicFontSelectionEnabled: false,
  mushafImagesEnabled: false,
  adsEnabled: false,
  premiumEnabled: false,
  cloudSyncEnabled: false,
  accountsEnabled: false,
  gamificationEnabled: false,
};

let currentFlags: FeatureFlags = { ...DEFAULT_FLAGS };

export function isEnabled(key: FeatureFlagKey): boolean {
  return currentFlags[key] === true;
}

export function getFlags(): Readonly<FeatureFlags> {
  return currentFlags;
}

/**
 * Test / dev-tools only. DO NOT call from product code — write against
 * `isEnabled()` instead so behaviour matches production.
 */
export function overrideFlag(key: FeatureFlagKey, value: boolean): void {
  currentFlags = { ...currentFlags, [key]: value };
}

/** Reset all flags to their build-time defaults. Test helper. */
export function resetFlags(): void {
  currentFlags = { ...DEFAULT_FLAGS };
}
