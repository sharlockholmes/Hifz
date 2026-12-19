import {
  AYAHS_BY_JUZ,
  firstAyahOfSurah,
  JUZ_START_PAGE,
  lastAyahOfSurah,
  type Ayah,
} from "@/src/data/ayahs";
import { pageEdgesForMushafPage } from "@/src/features/page-edges/data";
import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

export interface LastJuzEntry {
  key: string;
  kind: "page" | "surah";
  title: string;
  subtitle: string;
  first: Ayah;
  last: Ayah;
}

// Page numbers always count forward from Nebe. Only the traversal order changes.
export function juzPage(ayah: Ayah): number {
  return ayah.page - JUZ_START_PAGE[30] + 1;
}

const verses = AYAHS_BY_JUZ.get(30) ?? [];
const pageNumbers = [...new Set(verses.map((ayah) => ayah.page))].sort((a, b) => a - b);
const surahNumbers = [...new Set(verses.map((ayah) => ayah.surahNumber))].sort((a, b) => a - b);

export const pages: LastJuzEntry[] = pageNumbers.map((page) => {
  const edges = pageEdgesForMushafPage(page);
  if (!edges || edges.firstAyah.juz !== 30 || edges.lastAyah.juz !== 30) {
    throw new Error(`30. cüzde sayfa sınırları bulunamadı (${page}).`);
  }
  const number = juzPage(edges.firstAyah);
  return {
    key: String(number), kind: "page", title: `${number}. sayfa`, subtitle: `Mushaf ${page}`,
    first: edges.firstAyah, last: edges.lastAyah,
  };
});

export const surahs: LastJuzEntry[] = surahNumbers.map((number) => {
  const first = firstAyahOfSurah(number);
  const last = lastAyahOfSurah(number);
  if (!first || !last || first.juz !== 30 || last.juz !== 30) {
    throw new Error(`30. cüzde sure sınırları bulunamadı (${number}).`);
  }
  return {
    key: `sure-${number}`, kind: "surah", title: first.surahName,
    subtitle: `${number}. sure`, first, last,
  };
});

// Include a surah even if only its middle verses occur on this page.
export function surahsOnPage(mushafPage: number): LastJuzEntry[] {
  return surahs.filter(({ first, last }) => first.page <= mushafPage && last.page >= mushafPage);
}

const reversedPages = [...pages].reverse();
export function entries(kind: LastJuzEntry["kind"], order: JuzPageOrderMode): LastJuzEntry[] {
  if (kind === "surah") return surahs;
  return order === "hifz" ? reversedPages : pages;
}

export function edgeSummary(kind: LastJuzEntry["kind"], ayah: Ayah): string {
  return kind === "surah" ? `${juzPage(ayah)}. sayfa` : `${ayah.surahName} ${ayah.ayahNumber}`;
}

export function edgeLocation(kind: LastJuzEntry["kind"], ayah: Ayah): string {
  if (kind === "surah") return `${juzPage(ayah)}. sayfa · Mushaf ${ayah.page}`;
  const label = `${ayah.surahName} · ${ayah.ayahNumber}. ayet`;
  if (ayah.ayahNumber === 1) return label + " · Sure başı";
  if (lastAyahOfSurah(ayah.surahNumber)?.id === ayah.id) return label + " · Sure sonu";
  return label;
}
