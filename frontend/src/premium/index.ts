/**
 * Premium / entitlement infrastructure
 * ------------------------------------
 * Premium ONLY toggles ads off. All hifz features — quiz, Ezber Aralığı,
 * Dönüş Modu, Hata Defteri, İstatistik, Ayarlar — remain 100% free
 * FOREVER for everyone. This file exists so that when the user decides
 * to activate premium (via in-app purchase or manual grant), the rest of
 * the app already knows how to consume the entitlement.
 *
 * Current state: SYSTEM DISABLED.
 *   • `premiumEnabled` compile-time flag is `false` — no UI hook is
 *     wired up, no purchase flow, no receipt validation.
 *   • `isPremium()` always returns `false` until the flag is flipped.
 *   • When ready, replace the stub loader with a real IAP integration
 *     (react-native-iap or expo-in-app-purchases) and set
 *     `premiumEnabled = true`.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@quiz/premium";
const PREMIUM_ENABLED = false; // ⛔ master kill-switch. Flip to enable.

interface PremiumState {
  entitled: boolean;
  /** Milliseconds since epoch. `null` = perpetual once granted. */
  expiresAt: number | null;
  /** Where the entitlement came from — useful for future analytics. */
  source: "iap" | "promo" | "dev" | null;
}

const DEFAULT_STATE: PremiumState = {
  entitled: false,
  expiresAt: null,
  source: null,
};

let cache: PremiumState = DEFAULT_STATE;
let hydrated = false;

async function hydrate(): Promise<PremiumState> {
  if (hydrated) return cache;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) cache = { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    // ignore — keep defaults
  }
  hydrated = true;
  return cache;
}

/**
 * Synchronous premium check for render code. Call `hydratePremium()` at
 * app start so this returns the correct value on first render. Until the
 * feature is enabled it ALWAYS returns false regardless of storage.
 */
export function isPremium(): boolean {
  if (!PREMIUM_ENABLED) return false;
  if (!cache.entitled) return false;
  if (cache.expiresAt !== null && cache.expiresAt < Date.now()) return false;
  return true;
}

/** Hydrate premium state from persistent storage. Idempotent. */
export async function hydratePremium(): Promise<boolean> {
  if (!PREMIUM_ENABLED) return false;
  await hydrate();
  return isPremium();
}

/**
 * Grant premium locally. This is a stub for when IAP is wired later —
 * the caller would pass the validated receipt data. Currently it just
 * writes to AsyncStorage.
 */
export async function grantPremium(source: PremiumState["source"] = "iap", expiresAt: number | null = null) {
  if (!PREMIUM_ENABLED) {
    // eslint-disable-next-line no-console
    console.warn("[premium] grantPremium called while PREMIUM_ENABLED = false; no-op");
    return;
  }
  cache = { entitled: true, expiresAt, source };
  hydrated = true;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // best-effort — memory copy still updated
  }
}

/** Explicitly revoke premium (refund, dev reset, expired subscription). */
export async function revokePremium() {
  cache = DEFAULT_STATE;
  hydrated = true;
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function isPremiumFeatureFlagEnabled(): boolean {
  return PREMIUM_ENABLED;
}
