/**
 * QuranTextRender — native implementation (Android / iOS)
 * ────────────────────────────────────────────────────────
 * Renders Qur'an verse text inside a Chromium-based WebView so Scheherazade
 * New's full OpenType feature set (mark positioning, contextual
 * substitutions, ligatures) is applied by HarfBuzz exactly as the font was
 * designed — independent of vendor-specific quirks in the OS text stack
 * that RN's native <Text> is subject to.
 *
 * Guarantees:
 *   • 100% offline — the font is embedded as a base64 data URI and a strict
 *     CSP (`default-src 'none'`) blocks every network request.
 *   • Transparent background, no scrollbars, non-interactive (touches pass
 *     through to the parent Touchable via pointerEvents="none").
 *   • Auto-height: the page reports its own height after fonts are ready.
 *   • Dark/Light theme via the `color` prop — the HTML has no background.
 *
 * Used ONLY where Qur'an verses are displayed (AyahCard prompt +
 * Arabic answer options). Every other Arabic/Turkish string keeps the
 * regular RN <Text> pipeline.
 *
 * The web build never reaches this file — Metro resolves the sibling
 * `QuranTextRender.web.tsx`, which delegates to the Text-based ArabicText
 * (the browser IS Chromium already, so typography is identical there).
 */

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

import { SCHEHERAZADE_FONT_BASE64 } from "@/src/components/arabic/scheherazade-font-base64";
import { ARABIC_VARIANTS, ArabicVariant, scaleVariant } from "@/src/theme/typography";

interface QuranTextRenderProps {
  children: string;
  variant?: ArabicVariant;
  /** Per-user font-size scaling from Settings (1 = default). */
  scale?: number;
  color?: string;
  /** Opaque host surface prevents a light WebView flash during load. */
  backgroundColor?: string;
  textAlign?: "center" | "right" | "left";
  /** Clamp to N lines with an ellipsis (mirrors Text numberOfLines). */
  numberOfLines?: number;
  testID?: string;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildHtml(
  text: string,
  fontSize: number,
  lineHeight: number,
  color: string,
  backgroundColor: string,
  align: string,
  paddingTop: number,
  paddingBottom: number,
  numberOfLines?: number,
): string {
  const clampCss = numberOfLines
    ? `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${numberOfLines};overflow:hidden;`
    : "";
  return `<!DOCTYPE html><html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline';">
<style>
@font-face{font-family:'ScheherazadeNew';src:url(data:font/ttf;base64,${SCHEHERAZADE_FONT_BASE64}) format('truetype');font-display:block;}
html,body{margin:0;padding:0;background:${backgroundColor};overflow:hidden;}
*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;}
.q{
  font-family:'ScheherazadeNew';
  direction:rtl;
  unicode-bidi:isolate;
  text-align:${align};
  font-size:${fontSize}px;
  line-height:${lineHeight}px;
  color:${color};
  padding:${paddingTop}px 0 ${paddingBottom}px 0;
  letter-spacing:0;
  font-feature-settings:"liga" 1,"calt" 1,"mark" 1,"mkmk" 1,"ccmp" 1;
  text-rendering:optimizeLegibility;
  -webkit-font-smoothing:antialiased;
  -webkit-text-size-adjust:100%;
  overflow-wrap:normal;
  word-break:keep-all;
  ${clampCss}
}
</style></head><body>
<div class="q">${escapeHtml(text)}</div>
<script>
(function(){
  function report(){
    // documentElement.scrollHeight can equal the WebView viewport height,
    // including a height left over from a previous long ayah.  Measure only
    // the actual verse box instead: its line boxes plus the deliberately
    // configured safe top/bottom padding.
    var verse = document.querySelector('.q');
    var h = verse ? Math.ceil(verse.getBoundingClientRect().height) : 0;
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(String(h));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(report);
  window.addEventListener('load', report);
  setTimeout(report, 300);
})();
</script></body></html>`;
}

function QuranTextRenderImpl({
  children,
  variant = "ayah",
  scale = 1,
  color = "#1a1a1a",
  backgroundColor = "transparent",
  textAlign,
  numberOfLines,
  testID,
}: QuranTextRenderProps) {
  const tokens = ARABIC_VARIANTS[variant];
  const { fontSize, lineHeight } = scaleVariant(tokens, scale);
  const align = textAlign ?? (variant === "option" ? "right" : "center");

  const minHeight = lineHeight + tokens.paddingTop + tokens.paddingBottom;
  const [height, setHeight] = useState(minHeight);

  // A WebView can keep its previous long content height while a new, shorter
  // verse is loading. Resetting to the current one-line minimum lets the next
  // intrinsic measurement grow or shrink the card to the new verse only.
  useEffect(() => {
    setHeight(minHeight);
  }, [children, minHeight]);

  const html = useMemo(
    () =>
      buildHtml(
        children,
        fontSize,
        lineHeight,
        color,
        backgroundColor,
        align,
        tokens.paddingTop,
        tokens.paddingBottom,
        numberOfLines,
      ),
    [
      children,
      fontSize,
      lineHeight,
      color,
      backgroundColor,
      align,
      tokens.paddingTop,
      tokens.paddingBottom,
      numberOfLines,
    ],
  );

  const onMessage = useCallback((e: WebViewMessageEvent) => {
    const h = Number(e.nativeEvent.data);
    if (Number.isFinite(h) && h > 4) setHeight(h);
  }, []);

  return (
    <View pointerEvents="none" testID={testID} style={{ height: Math.max(height, minHeight), width: "100%" }}>
      <WebView
        // A new verse gets a fresh document, so a delayed height message from
        // a previous long verse cannot enlarge the next short question card.
        key={children}
        source={{ html }}
        originWhitelist={["about:blank", "data:*"]}
        onMessage={onMessage}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        setSupportMultipleWindows={false}
        androidLayerType="hardware"
        javaScriptEnabled
        domStorageEnabled={false}
        allowsLinkPreview={false}
        style={{ flex: 1, backgroundColor }}
        containerStyle={{ backgroundColor }}
      />
    </View>
  );
}

export const QuranTextRender = memo(QuranTextRenderImpl);
