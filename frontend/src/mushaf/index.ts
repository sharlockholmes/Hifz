import { isEnabled } from "@/src/config/feature-flags";

import { imageMushafProvider } from "./image-provider";
import { textMushafProvider } from "./text-provider";
import { MushafProvider } from "./types";

/**
 * Currently active Mushaf provider. Resolved at module load — the app
 * doesn't need runtime switching yet. Once we do, expose a hook that
 * subscribes to the feature-flag store.
 */
export const activeMushaf: MushafProvider = isEnabled("mushafImagesEnabled")
  ? imageMushafProvider
  : textMushafProvider;

export * from "./types";
export { textMushafProvider, imageMushafProvider };
