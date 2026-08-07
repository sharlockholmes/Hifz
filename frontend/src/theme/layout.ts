import type { ViewStyle } from "react-native";

/**
 * Tab scenes already end above React Navigation's bottom tab bar.
 * This is only the visual breathing room after the final piece of content;
 * it must not include the tab bar height or the device safe-area inset again.
 */
export const TAB_SCREEN_CONTENT_BOTTOM_PADDING = 24;

/**
 * Keeps phone layouts unchanged while preventing cards and reading surfaces
 * from stretching across the full width of tablets, foldables and landscape
 * windows. The content remains fluid below this limit.
 */
export const RESPONSIVE_CONTENT_MAX_WIDTH = 760;

export const RESPONSIVE_SCREEN_CONTENT: ViewStyle = {
  width: "100%",
  maxWidth: RESPONSIVE_CONTENT_MAX_WIDTH,
  alignSelf: "center",
};
