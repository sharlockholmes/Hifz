import { isEnabled } from "@/src/config/feature-flags";

import { AdService } from "./types";

/**
 * Stub Ad service. When `adsEnabled` flag is turned on, swap this file's
 * export for a real AdMob-backed implementation. No call site needs to
 * change.
 */
class StubAdService implements AdService {
  isReady(): boolean {
    return isEnabled("adsEnabled");
  }

  async showInterstitial(_placement: string): Promise<void> {
    if (!this.isReady()) return;
    // TODO: integrate expo-ads-admob or react-native-google-mobile-ads
  }

  async preloadInterstitial(_placement: string): Promise<void> {
    if (!this.isReady()) return;
    // TODO
  }
}

export const adService: AdService = new StubAdService();
