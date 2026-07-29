/**
 * `<BannerSlot>` — DROP-IN banner ad placeholder.
 *
 * Behavior:
 *   • When `canShowAds()` is false (Expo Go, web preview, ads disabled,
 *     user is premium) → renders NOTHING (returns `null`).
 *   • When ads are enabled AND SDK is available → renders the real
 *     `<BannerAd>` from `react-native-google-mobile-ads`.
 *
 * Because ads are disabled by default (`ADS_ENABLED = false`), this
 * component is a `null` renderer in production today. When the product
 * owner flips the flag, existing screens that already embed
 * `<BannerSlot placement="home-top" />` will start showing ads with zero
 * additional code changes.
 */
import { View } from "react-native";

import { AD_UNIT_IDS, BannerPlacement, canShowAds } from "@/src/ads/runtime";
import { getAdsSdk } from "@/src/ads/sdk";

interface BannerSlotProps {
  placement: BannerPlacement;
  /** Optional style wrapper (e.g. horizontal padding). */
  paddingHorizontal?: number;
}

function unitIdFor(placement: BannerPlacement): string {
  switch (placement) {
    case "home-top":
      return AD_UNIT_IDS.bannerHomeTop;
    case "home-bottom":
      return AD_UNIT_IDS.bannerHomeBottom;
    case "quiz-bottom":
      return AD_UNIT_IDS.bannerQuizBottom;
  }
}

export function BannerSlot({ placement, paddingHorizontal = 0 }: BannerSlotProps) {
  if (!canShowAds()) return null;
  const sdk = getAdsSdk();
  if (!sdk) return null;

  const RealBanner = sdk.BannerAd;
  const size = sdk.BannerAdSize?.LARGE_ANCHORED_ADAPTIVE_BANNER ?? "SMART_BANNER";
  const unitId = unitIdFor(placement);

  return (
    <View style={{ alignItems: "center", paddingHorizontal }}>
      <RealBanner unitId={unitId} size={size} />
    </View>
  );
}
