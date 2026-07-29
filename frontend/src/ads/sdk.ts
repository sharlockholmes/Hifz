/**
 * Type-only entry so TypeScript users get a stable import path.
 * The actual runtime resolution is done by Metro via platform
 * extensions: it picks `sdk.native.ts` on iOS/Android and
 * `sdk.web.ts` on the web preview.
 *
 * NOTE: This file is intentionally NEVER bundled — Metro only reads
 * `.native.*` / `.web.*` variants. We keep it here so `tsc --noEmit`
 * still resolves the `@/src/ads/sdk` import cleanly.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export declare function getAdsSdk(): any | null;
