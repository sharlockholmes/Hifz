import { createContext, ReactNode, useContext, useMemo } from "react";

import { QURAN_FONT } from "@/src/hooks/use-quran-font";

export type ArabicFontKey = "scheherazade";

interface ArabicFontDescriptor {
  key: ArabicFontKey;
  fontFamily: string;
  displayName: string;
}

const SCHEHERAZADE: ArabicFontDescriptor = {
  key: "scheherazade",
  fontFamily: QURAN_FONT,
  displayName: "Scheherazade New",
};

interface ArabicFontContextValue {
  active: ArabicFontDescriptor;
  available: ArabicFontDescriptor[];
  selectionEnabled: false;
}

const ArabicFontContext = createContext<ArabicFontContextValue | undefined>(undefined);

export function ArabicFontProvider({ children }: { children: ReactNode }) {
  const value = useMemo<ArabicFontContextValue>(
    () => ({ active: SCHEHERAZADE, available: [SCHEHERAZADE], selectionEnabled: false }),
    [],
  );
  return <ArabicFontContext.Provider value={value}>{children}</ArabicFontContext.Provider>;
}

export function useArabicFont(): ArabicFontContextValue {
  return useContext(ArabicFontContext) ?? {
    active: SCHEHERAZADE,
    available: [SCHEHERAZADE],
    selectionEnabled: false,
  };
}

export const ARABIC_FONT_DESCRIPTORS = { scheherazade: SCHEHERAZADE } as const;
