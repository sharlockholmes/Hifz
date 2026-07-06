/**
 * @deprecated Use `ArabicText` from `@/src/components/arabic/ArabicText`
 *             instead. This file is a thin compatibility shim retained
 *             purely so any lingering imports keep compiling. Remove once
 *             the codebase is audited to be shim-free.
 */
import { StyleProp, TextStyle } from "react-native";

import { ArabicText } from "@/src/components/arabic/ArabicText";
import { ARABIC_VARIANTS, scaleVariant } from "@/src/theme/typography";

interface QuranTextProps {
  children: string;
  baseSize: number;
  lineHeight: number;
  annotationScale?: number;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * @deprecated Renders through the new `ArabicText` engine so waqf
 * annotations still shrink correctly. Callers should migrate to
 * `<ArabicText variant="..." scale={...}>`.
 */
export function QuranText({
  children,
  baseSize,
  style,
  testID,
}: QuranTextProps) {
  // Derive a scale factor that reproduces the caller's requested baseSize
  // using the "ayah" variant as the reference.
  const ayahBase = ARABIC_VARIANTS.ayah.baseSize;
  const scale = ayahBase > 0 ? baseSize / ayahBase : 1;
  // Sanity check line height (mostly for reference — ArabicText computes
  // its own value from the variant × scale multiplier).
  scaleVariant(ARABIC_VARIANTS.ayah, scale);
  return (
    <ArabicText variant="ayah" scale={scale} style={style} testID={testID}>
      {children}
    </ArabicText>
  );
}
