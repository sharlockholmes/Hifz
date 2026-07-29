/**
 * AdManager — top-level service for orchestrating interstitials.
 *
 * Design notes:
 *  • Bootstrapping is a no-op unless `canShowAds()` returns true.
 *  • Interstitials are pre-loaded so they can be shown instantly on
 *    trigger. If the current impression isn't ready, we silently skip
 *    (rather than blocking the UX for a network fetch).
 *  • Premium/entitlement check happens EVERY show, not just at boot,
 *    so a mid-session premium grant instantly stops ads.
 */
import { AD_UNIT_IDS, canShowAds, InterstitialTrigger } from "./runtime";
import { getAdsSdk } from "./sdk";

interface BootstrapResult {
  initialised: boolean;
  reason?: "disabled" | "premium" | "unsupported-runtime" | "sdk-missing" | "no-consent";
}

class AdManagerImpl {
  private booted = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private interstitial: any = null;
  private interstitialLoaded = false;
  private questionCounter = 0;

  /**
   * Call at app start. Idempotent — safe to call multiple times.
   * Returns a diagnostic object useful for future analytics.
   */
  async bootstrap(): Promise<BootstrapResult> {
    if (this.booted) return { initialised: true };
    if (!canShowAds()) return { initialised: false, reason: "disabled" };
    const sdk = getAdsSdk();
    if (!sdk) return { initialised: false, reason: "sdk-missing" };

    try {
      // European User Messaging Platform (UMP) consent — required for
      // EU/UK/EEA users to serve personalised ads. Gracefully skip if
      // module doesn't expose it (older SDK versions).
      if (sdk.AdsConsent?.gatherConsent) {
        await sdk.AdsConsent.gatherConsent();
        const info = await sdk.AdsConsent.getConsentInfo();
        if (info?.canRequestAds === false) {
          return { initialised: false, reason: "no-consent" };
        }
      }
      await sdk.mobileAds().initialize();
      this.booted = true;

      // Preload the first interstitial so `maybeShow` is instant.
      this.interstitial = sdk.InterstitialAd.createForAdRequest(
        AD_UNIT_IDS.interstitialAfterQuiz,
      );
      this.interstitial.addAdEventListener(sdk.AdEventType.LOADED, () => {
        this.interstitialLoaded = true;
      });
      this.interstitial.addAdEventListener(sdk.AdEventType.CLOSED, () => {
        this.interstitialLoaded = false;
        try {
          this.interstitial?.load();
        } catch {
          /* ignore */
        }
      });
      this.interstitial.load();
      return { initialised: true };
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[ads] bootstrap failed:", err);
      return { initialised: false, reason: "sdk-missing" };
    }
  }

  /**
   * Attempts to show an interstitial. Returns `true` if it was shown,
   * `false` if it was skipped (any reason: not booted, not ready, ads
   * disabled, user is premium, unsupported runtime, etc.).
   */
  async maybeShowInterstitial(trigger: InterstitialTrigger): Promise<boolean> {
    if (!canShowAds() || !this.booted) return false;
    if (!this.interstitial || !this.interstitialLoaded) return false;
    try {
      this.interstitial.show();
      this.interstitialLoaded = false;
      // Note: `everyNQuestions` counter is reset by the caller via
      // `resetQuestionCounter` — see `noteQuestionAnswered`.
      if (trigger === "everyNQuestions") this.questionCounter = 0;
      return true;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("[ads] interstitial show failed:", err);
      return false;
    }
  }

  /**
   * Increments the "every N questions" counter and returns true if the
   * threshold has been hit AND an interstitial was successfully shown.
   * Safe to call from any quiz submit handler.
   */
  async noteQuestionAnswered(threshold: number): Promise<boolean> {
    if (!canShowAds()) return false;
    this.questionCounter += 1;
    if (this.questionCounter < threshold) return false;
    return this.maybeShowInterstitial("everyNQuestions");
  }

  resetQuestionCounter() {
    this.questionCounter = 0;
  }
}

export const adManager = new AdManagerImpl();
