/**
 * Arabic Font Context
 * ───────────────────
 * Provides the currently-active Arabic font family to every ArabicText
 * consumer. Today the app is locked to KFGQPC HAFS Uthmanic Script (the
 * official Madinah Mushaf font), but the API is designed for a future
 * user-facing toggle between:
 *
 *   • Uthmani (KFGQPC HAFS)           — default, Madinah Mushaf look
 *   • Naskh (Scheherazade New / SIL)  — easier long-form reading
 *   • IndoPak                         — future, requires new font asset
 *
 * When `arabicFontSelectionEnabled` flag flips to true the settings screen
 * will surface the choice. Until then this context returns the default.
 */

import { createContext, ReactNode, useContext, useMemo } from "react";

import { isEnabled } from "@/src/config/feature-flags";
import { QURAN_FONT, QURAN_FONT_NASKH } from "@/src/hooks/use-quran-font";

export type ArabicFontKey = "uthmani" | "naskh";

interface ArabicFontDescriptor {
  key: ArabicFontKey;
  fontFamily: string;
  displayName: string;
}

const FONT_DESCRIPTORS: Record<ArabicFontKey, ArabicFontDescriptor> = {
  uthmani: {
    key: "uthmani",
    fontFamily: QURAN_FONT,
    displayName: "Uthmani (KFGQPC Medine Mushafı)",
  },
  naskh: {
    key: "naskh",
    fontFamily: QURAN_FONT_NASKH,
    displayName: "Nesih (Uzun Okuma)",
  },
};

interface ArabicFontContextValue {
  active: ArabicFontDescriptor;
  available: ArabicFontDescriptor[];
  /** True when the user can choose a font. Controlled by feature flag. */
  selectionEnabled: boolean;
}

const ArabicFontContext = createContext<ArabicFontContextValue | undefined>(undefined);

export function ArabicFontProvider({ children }: { children: ReactNode }) {
  const selectionEnabled = isEnabled("arabicFontSelectionEnabled");
  const value = useMemo<ArabicFontContextValue>(
    () => ({
      active: FONT_DESCRIPTORS.uthmani,
      available: [FONT_DESCRIPTORS.uthmani, FONT_DESCRIPTORS.naskh],
      selectionEnabled,
    }),
    [selectionEnabled],
  );
  return <ArabicFontContext.Provider value={value}>{children}</ArabicFontContext.Provider>;
}

export function useArabicFont(): ArabicFontContextValue {
  const ctx = useContext(ArabicFontContext);
  // Safe fallback so ArabicText still renders when used outside the
  // provider (e.g. in isolated component snapshots). This avoids throwing
  // in early boot before the provider mounts.
  if (!ctx) {
    return {
      active: FONT_DESCRIPTORS.uthmani,
      available: [FONT_DESCRIPTORS.uthmani, FONT_DESCRIPTORS.naskh],
      selectionEnabled: false,
    };
  }
  return ctx;
}

export const ARABIC_FONT_DESCRIPTORS = FONT_DESCRIPTORS;
