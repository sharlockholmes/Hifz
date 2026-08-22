// Production Quran dataset loader.
// Quranpedia Hafs v22 is the immutable primary text source. A separate,
// text-free metadata file supplies verified Turkish surah and page/juz data.

import locationMetadataData from "./quran-location-metadata.json";
import quranpediaData from "./quranpedia-hafs-v22.json";

import { hifzJuzPageForMushafPage } from "@/src/utils/hifz-juz-page";
import { applyQuranMedAnnotations } from "@/src/utils/quran-med-annotation";
import { markStartup } from "@/src/utils/startup-profile";

export interface Ayah {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  /** Quranpedia base text plus verified display-only U+0653 annotations. */
  arabic: string;
  juz: number;
  page: number;
}

export interface Surah {
  number: number;
  name: string;
  nameArabic: string;
  englishName: string;
  totalAyahs: number;
  revelationType: string;
}

interface RawSurah {
  number: number;
  name: string;
  nameArabic: string;
  englishName: string;
  totalAyahs: number;
  revelationType: string;
}

interface LocationMetadataAyah {
  s: number;
  a: number;
  j: number;
  p: number;
}

interface LocationMetadataData {
  surahs: RawSurah[];
  ayahs: LocationMetadataAyah[];
}
markStartup("Quran module evaluation started");

interface QuranpediaAyah {
  surah: number;
  ayah: number;
  text: string;
}

interface QuranpediaData {
  ayat: QuranpediaAyah[];
}

const locationMetadata = locationMetadataData as LocationMetadataData;
const quranpedia = quranpediaData as QuranpediaData;

export const QURAN_TEXT_SOURCE = "Quranpedia Hafs v22" as const;

function assertProductionQuranIntegrity(): Map<string, QuranpediaAyah> {
  if (locationMetadata.surahs.length !== 114 || locationMetadata.ayahs.length !== 6236) {
    throw new Error("Quran location metadata is incomplete.");
  }
  if (quranpedia.ayat.length !== 6236) {
    throw new Error(`Quranpedia Hafs v22 must contain 6,236 ayahs; found ${quranpedia.ayat.length}.`);
  }

  const quranpediaById = new Map<string, QuranpediaAyah>();
  for (const ayah of quranpedia.ayat) {
    const id = `${ayah.surah}:${ayah.ayah}`;
    if (quranpediaById.has(id)) throw new Error(`Duplicate Quranpedia ayah ID: ${id}.`);
    quranpediaById.set(id, ayah);
  }
  if (quranpediaById.size !== 6236) throw new Error("Quranpedia ayah IDs are not unique.");

  const surahs = new Set(quranpedia.ayat.map((ayah) => ayah.surah));
  if (surahs.size !== 114) throw new Error(`Quranpedia must contain 114 surahs; found ${surahs.size}.`);

  for (const ayah of locationMetadata.ayahs) {
    const id = `${ayah.s}:${ayah.a}`;
    if (!quranpediaById.has(id)) throw new Error(`Missing Quranpedia ayah metadata match: ${id}.`);
  }
  return quranpediaById;
}

const QURANPEDIA_BY_ID = assertProductionQuranIntegrity();

export const SURAHS: Surah[] = locationMetadata.surahs.map((surah) => ({
  number: surah.number,
  name: surah.name,
  nameArabic: surah.nameArabic,
  englishName: surah.englishName,
  totalAyahs: surah.totalAyahs,
  revelationType: surah.revelationType,
}));

const SURAH_NAME_BY_NUM = new Map<number, string>(SURAHS.map((surah) => [surah.number, surah.name]));

export const AYAHS: Ayah[] = locationMetadata.ayahs.map((locationAyah) => {
  const id = `${locationAyah.s}:${locationAyah.a}`;
  const quranpediaAyah = QURANPEDIA_BY_ID.get(id);
  if (!quranpediaAyah) throw new Error(`No Quranpedia text for ${id}.`);

  return {
    id,
    surahNumber: locationAyah.s,
    surahName: SURAH_NAME_BY_NUM.get(locationAyah.s) || "",
    ayahNumber: locationAyah.a,
    // Annotation occurs on the complete ayah before any quiz slices words.
    arabic: applyQuranMedAnnotations(id, quranpediaAyah.text),
    juz: locationAyah.j,
    page: locationAyah.p,
  };
});

markStartup("Quran index and med annotations ready");
export const AYAH_BY_ID = new Map<string, Ayah>(AYAHS.map((ayah) => [ayah.id, ayah]));

export const AYAHS_BY_SURAH = new Map<number, Ayah[]>();
for (const ayah of AYAHS) {
  if (!AYAHS_BY_SURAH.has(ayah.surahNumber)) AYAHS_BY_SURAH.set(ayah.surahNumber, []);
  AYAHS_BY_SURAH.get(ayah.surahNumber)!.push(ayah);
}
for (const list of AYAHS_BY_SURAH.values()) list.sort((a, b) => a.ayahNumber - b.ayahNumber);

export const AYAHS_BY_PAGE = new Map<number, Ayah[]>();
for (const ayah of AYAHS) {
  if (!AYAHS_BY_PAGE.has(ayah.page)) AYAHS_BY_PAGE.set(ayah.page, []);
  AYAHS_BY_PAGE.get(ayah.page)!.push(ayah);
}
for (const list of AYAHS_BY_PAGE.values()) {
  list.sort((a, b) => (a.surahNumber === b.surahNumber ? a.ayahNumber - b.ayahNumber : a.surahNumber - b.surahNumber));
}

export const AYAHS_BY_JUZ = new Map<number, Ayah[]>();
for (const ayah of AYAHS) {
  if (!AYAHS_BY_JUZ.has(ayah.juz)) AYAHS_BY_JUZ.set(ayah.juz, []);
  AYAHS_BY_JUZ.get(ayah.juz)!.push(ayah);
}

export const JUZ_START_PAGE: Record<number, number> = {};
for (const [juz, list] of AYAHS_BY_JUZ.entries()) {
  JUZ_START_PAGE[juz] = Math.min(...list.map((ayah) => ayah.page));
}

export const TOTAL_JUZS = 30;
export const MAX_PAGE = AYAHS.reduce((max, ayah) => (ayah.page > max ? ayah.page : max), 1);
export const MIN_PAGE = AYAHS.reduce((min, ayah) => (ayah.page < min ? ayah.page : min), MAX_PAGE);

export function juzForPage(page: number): number {
  return AYAHS_BY_PAGE.get(page)?.[0]?.juz ?? 1;
}

export function juzsForPageRange(start: number, end: number): number[] {
  const juzs = new Set<number>();
  for (let page = start; page <= end; page += 1) juzs.add(juzForPage(page));
  return Array.from(juzs).sort((a, b) => a - b);
}

function skeleton(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/\u0671/g, "\u0627");
}

export function isBasmala(text: string): boolean {
  const compact = skeleton(text);
  return compact.startsWith("بسم") && compact.includes("الله") && compact.includes("الرحم");
}

export const NON_BASMALA_AYAHS: Ayah[] = AYAHS.filter((ayah) => !isBasmala(ayah.arabic));

export function firstAyahOfSurah(surahNumber: number): Ayah | undefined {
  return AYAHS_BY_SURAH.get(surahNumber)?.find((ayah) => !isBasmala(ayah.arabic));
}

export function lastAyahOfSurah(surahNumber: number): Ayah | undefined {
  const list = AYAHS_BY_SURAH.get(surahNumber);
  return list?.[list.length - 1];
}

export function firstAyahOfPage(page: number): Ayah | undefined {
  return AYAHS_BY_PAGE.get(page)?.find((ayah) => !isBasmala(ayah.arabic));
}

export function lastAyahOfPage(page: number): Ayah | undefined {
  const list = AYAHS_BY_PAGE.get(page);
  for (let index = (list?.length ?? 0) - 1; index >= 0; index -= 1) {
    const ayah = list![index];
    if (!isBasmala(ayah.arabic)) return ayah;
  }
  return undefined;
}

export function truncateAyahWords(text: string, maxWords = 7): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text;
  return `${words.slice(0, maxWords).join(" ")} …`;
}

export function pageWithinJuz(absolutePage: number, juz: number): number {
  const hifzCoordinate = hifzJuzPageForMushafPage(absolutePage);
  if (hifzCoordinate?.juz === juz) return hifzCoordinate.pageNumber;

  // Keep the pre-existing fallback for the non-standard page-1 and juz-30
  // paths. Juz 30 quiz questions keep their dedicated surah-based behaviour.
  return Math.max(1, absolutePage - (JUZ_START_PAGE[juz] ?? 1) + 1);
}
