/**
 * Service interfaces — externally-facing, side-effect-heavy integrations.
 * Kept behind feature flags and never invoked directly from screens.
 *
 *   • AdService       — banner / interstitial ads (AdMob when enabled)
 *   • PremiumService  — entitlement checks (RevenueCat when enabled)
 *   • CloudSyncService — remote progress sync
 *
 * All methods must remain **safe no-ops when the corresponding feature
 * flag is off** so screens can call them unconditionally.
 */

export interface AdService {
  /** True when ads are configured, initialised and allowed to display. */
  isReady(): boolean;
  /** Show a full-screen interstitial. No-op when unready. */
  showInterstitial(placement: string): Promise<void>;
  /** Preload an interstitial (call after ad-triggering event). */
  preloadInterstitial(placement: string): Promise<void>;
}

export type PremiumTier = "free" | "lifetime" | "monthly" | "yearly";

export interface PremiumEntitlement {
  tier: PremiumTier;
  active: boolean;
  expiresAt?: number;
}

export interface PremiumService {
  isReady(): boolean;
  getEntitlement(): Promise<PremiumEntitlement>;
  purchase(sku: string): Promise<PremiumEntitlement>;
  restore(): Promise<PremiumEntitlement>;
}

export interface CloudSyncService {
  isReady(): boolean;
  isSignedIn(): Promise<boolean>;
  push(): Promise<void>;
  pull(): Promise<void>;
}
