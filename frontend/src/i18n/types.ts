/**
 * i18n type surface.
 *
 * The whole app uses one flat namespace of dotted keys — e.g.
 *   t("settings.memorizationRange.title")
 *
 * The Turkish catalog is the single source of truth. Every other locale
 * must implement the same key set; missing keys will fall back to the key
 * string itself in dev and log a warning.
 */

import type { tr } from "./locales/tr";

// Recursively flatten a nested string map into dotted keys, e.g.
//   { settings: { title: "..." } }  →  "settings.title"
type DotKeys<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : T[K] extends Record<string, unknown>
      ? DotKeys<T[K], `${Prefix}${K}.`>
      : never;
}[keyof T & string];

export type TranslationKey = DotKeys<typeof tr>;

export type Locale = "tr";

export type TranslationParams = Record<string, string | number>;
