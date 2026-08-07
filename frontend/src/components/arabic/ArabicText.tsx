/** Shared native Text fallback for Arabic text outside the WebView renderer. */

import { memo } from "react";
import { StyleProp, Text, TextStyle } from "react-native";

import { useArabicFont } from "@/src/context/ArabicFontContext";
import { ARABIC_VARIANTS, ArabicVariant, scaleVariant } from "@/src/theme/typography";

interface ArabicTextProps {
  children: string;
  variant?: ArabicVariant;
  scale?: number;
  color?: string;
  textAlign?: TextStyle["textAlign"];
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

function ArabicTextImpl({
  children,
  variant = "ayah",
  scale = 1,
  color,
  textAlign,
  numberOfLines,
  style,
  testID,
}: ArabicTextProps) {
  const font = useArabicFont();
  const tokens = ARABIC_VARIANTS[variant];
  const { fontSize, lineHeight } = scaleVariant(tokens, scale);
  const align: TextStyle["textAlign"] = textAlign ?? (variant === "option" ? "right" : "center");

  return (
    <Text
      testID={testID}
      allowFontScaling={false}
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: font.active.fontFamily,
          fontSize,
          lineHeight,
          color,
          textAlign: align,
          writingDirection: "rtl",
          letterSpacing: 0,
          paddingTop: tokens.paddingTop,
          paddingBottom: tokens.paddingBottom,
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export const ArabicText = memo(ArabicTextImpl);
