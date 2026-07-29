/**
 * Web shim — the AdMob native module cannot exist on web. This file is
 * automatically picked up by Metro's platform-extension resolver (see
 * `sdk.native.ts` for the real implementation).
 *
 * Renders no ads, no tracking, no crashes on web / dev preview.
 */
export function getAdsSdk(): null {
  return null;
}
