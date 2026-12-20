import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

export const PAGE_EDGE_JUZS = Array.from({ length: 30 }, (_, index) => index + 1);
export const PAGE_EDGE_DISPLAY_PAGES = Array.from({ length: 20 }, (_, index) => index + 1);
export const LAST_JUZ_DISPLAY_PAGES = Array.from({ length: 23 }, (_, index) => index + 1);
export const LAST_JUZ_SURAH_COUNT = 37;

export function pageEdgeJuzCaption(juz: number): string {
  return juz === 30
    ? `${LAST_JUZ_DISPLAY_PAGES.length} sayfa · ${LAST_JUZ_SURAH_COUNT} sure`
    : "20 sayfa";
}

export function parsePageEdgeOrder(value: string | string[] | undefined): JuzPageOrderMode {
  const normalized = Array.isArray(value) ? value[0] : value;
  return normalized === "normal" ? "normal" : "hifz";
}

export function parsePageEdgeJuz(value: string | string[] | undefined): number | null {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= PAGE_EDGE_JUZS.length ? parsed : null;
}

export function parsePageEdgeDisplayPage(value: string | string[] | undefined): number | null {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 20 ? parsed : null;
}

export function pageEdgeOrderLabel(order: JuzPageOrderMode): string {
  return order === "hifz" ? "Hafızlık Usulü" : "Normal Sıra";
}
