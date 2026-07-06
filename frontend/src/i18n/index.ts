/**
 * i18n runtime.
 *
 * Deliberately tiny. Later we can drop in i18next by replacing the two
 * exported symbols (`t`, `useTranslation`) — no call site changes.
 *
 * Interpolation syntax mirrors i18next: `Merhaba {{name}}!` so the swap
 * would be free.
 */

import { useCallback } from "react";

import { tr } from "./locales/tr";
import { Locale, TranslationKey, TranslationParams } from "./types";

const LOCALES: Record<Locale, unknown> = { tr };
let activeLocale: Locale = "tr";

function lookup(key: string, table: unknown): string | undefined {
  const parts = key.split(".");
  let cur: unknown = table;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const v = params[name];
    return v === undefined || v === null ? `{{${name}}}` : String(v);
  });
}

/**
 * Translate a key. Missing keys log a warning in dev and return the key
 * itself so screens don't crash.
 */
export function t(key: TranslationKey, params?: TranslationParams): string {
  const table = LOCALES[activeLocale];
  const raw = lookup(key, table);
  if (raw === undefined) {
    if (__DEV__) {
      console.warn(`[i18n] missing key '${key}' in locale '${activeLocale}'`);
    }
    return key;
  }
  return interpolate(raw, params);
}

export function setLocale(locale: Locale): void {
  activeLocale = locale;
}

export function getLocale(): Locale {
  return activeLocale;
}

/**
 * React hook — forces re-render on locale change (future). For now the
 * app is locked to Turkish so this is functionally the same as calling
 * `t()` directly.
 */
export function useTranslation() {
  const translate = useCallback((key: TranslationKey, params?: TranslationParams) => t(key, params), []);
  return { t: translate, locale: activeLocale };
}

export type { TranslationKey };
