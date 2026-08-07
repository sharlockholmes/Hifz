/**
 * QuranTextRender — web implementation.
 *
 * The web build already renders through Chromium/HarfBuzz, which applies
 * Scheherazade New OpenType tables correctly, so a WebView indirection
 * would add cost without improving typography. We simply delegate to the
 * Text-based ArabicText engine.
 */

import { ArabicText } from "@/src/components/arabic/ArabicText";
import { ArabicVariant } from "@/src/theme/typography";

interface QuranTextRenderProps {
  children: string;
  variant?: ArabicVariant;
  scale?: number;
  color?: string;
  backgroundColor?: string;
  textAlign?: "center" | "right" | "left";
  numberOfLines?: number;
  testID?: string;
}

export function QuranTextRender({
  children,
  variant = "ayah",
  scale = 1,
  color,
  textAlign,
  numberOfLines,
  testID,
}: QuranTextRenderProps) {
  return (
    <ArabicText
      variant={variant}
      scale={scale}
      color={color}
      textAlign={textAlign}
      numberOfLines={numberOfLines}
      testID={testID}
    >
      {children}
    </ArabicText>
  );
}
