import { isEnabled } from "@/src/config/feature-flags";

import { PremiumEntitlement, PremiumService } from "./types";

const FREE_ENTITLEMENT: PremiumEntitlement = { tier: "free", active: false };

/**
 * Stub Premium service. Real impl (RevenueCat) is behind `premiumEnabled`.
 * Until then every call returns the free tier so gated UI can render
 * safely.
 */
class StubPremiumService implements PremiumService {
  isReady(): boolean {
    return isEnabled("premiumEnabled");
  }

  async getEntitlement(): Promise<PremiumEntitlement> {
    return FREE_ENTITLEMENT;
  }

  async purchase(_sku: string): Promise<PremiumEntitlement> {
    return FREE_ENTITLEMENT;
  }

  async restore(): Promise<PremiumEntitlement> {
    return FREE_ENTITLEMENT;
  }
}

export const premiumService: PremiumService = new StubPremiumService();
