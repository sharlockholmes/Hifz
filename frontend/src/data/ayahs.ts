// Full Quran dataset loader — all 114 surahs, 6236 ayahs, 30 juz, 604 pages.
// Source: alquran.cloud Uthmani text, processed into a slim schema with
// Turkish surah names. See /tmp/process_quran.py for the build script.

import quranData from "./quran.json";

export interface Ayah {
  id: string; // "surahNumber:ayahNumber"
  surahNumber: number;
  surahName: string; // Turkish
  ayahNumber: number;
  arabic: string;
  juz: number;
  page: number; // absolute Madinah Mushaf page
}

export interface Surah {
  number: number;
  name: string; // Turkish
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

interface RawAyah {
  s: number;
  a: number;
  t: string;
  j: number;
  p: number;
}

interface RawData {
  surahs: RawSurah[];
  ayahs: RawAyah[];
}

const raw = quranData as RawData;

// We keep the FULL Quran text including waqf markers, end-of-ayah signs and
// other recitation annotations. The KFGQPC HAFS font renders these small
// superscript marks at mushaf-correct sizes natively, so ArabicText draws
// each string as one unbroken shaped run — no annotation splitting.

export const SURAHS: Surah[] = raw.surahs.map((s) => ({
  number: s.number,
  name: s.name,
  nameArabic: s.nameArabic,
  englishName: s.englishName,
  totalAyahs: s.totalAyahs,
  revelationType: s.revelationType,
}));

const SURAH_NAME_BY_NUM = new Map<number, string>(SURAHS.map((s) => [s.number, s.name]));

export const AYAHS: Ayah[] = raw.ayahs.map((a) => ({
  id: `${a.s}:${a.a}`,
  surahNumber: a.s,
  surahName: SURAH_NAME_BY_NUM.get(a.s) || "",
  ayahNumber: a.a,
  arabic: a.t,
  juz: a.j,
  page: a.p,
}));

// ---- Indexes (built once, reused for every question generation) ----
export const AYAH_BY_ID = new Map<string, Ayah>(AYAHS.map((a) => [a.id, a]));

export const AYAHS_BY_SURAH = new Map<number, Ayah[]>();
for (const a of AYAHS) {
  if (!AYAHS_BY_SURAH.has(a.surahNumber)) AYAHS_BY_SURAH.set(a.surahNumber, []);
  AYAHS_BY_SURAH.get(a.surahNumber)!.push(a);
}
for (const list of AYAHS_BY_SURAH.values()) {
  list.sort((x, y) => x.ayahNumber - y.ayahNumber);
}

export const AYAHS_BY_PAGE = new Map<number, Ayah[]>();
for (const a of AYAHS) {
  if (!AYAHS_BY_PAGE.has(a.page)) AYAHS_BY_PAGE.set(a.page, []);
  AYAHS_BY_PAGE.get(a.page)!.push(a);
}
for (const list of AYAHS_BY_PAGE.values()) {
  list.sort((x, y) =>
    x.surahNumber === y.surahNumber ? x.ayahNumber - y.ayahNumber : x.surahNumber - y.surahNumber,
  );
}

export const AYAHS_BY_JUZ = new Map<number, Ayah[]>();
for (const a of AYAHS) {
  if (!AYAHS_BY_JUZ.has(a.juz)) AYAHS_BY_JUZ.set(a.juz, []);
  AYAHS_BY_JUZ.get(a.juz)!.push(a);
}

// ---- Per-juz starting page (computed from real data) ----
// Used for "X. Cüzün Y. Sayfası" relative page labels.
export const JUZ_START_PAGE: Record<number, number> = {};
for (const [juz, list] of AYAHS_BY_JUZ.entries()) {
  JUZ_START_PAGE[juz] = Math.min(...list.map((a) => a.page));
}

// ---- Global Mushaf constants ----
export const TOTAL_JUZS = 30;
export const MAX_PAGE = AYAHS.reduce((m, a) => (a.page > m ? a.page : m), 1);
export const MIN_PAGE = AYAHS.reduce((m, a) => (a.page < m ? a.page : m), MAX_PAGE);

// Which juz a given absolute page belongs to (returns the first juz for a page)
export function juzForPage(page: number): number {
  const list = AYAHS_BY_PAGE.get(page);
  return list?.[0]?.juz ?? 1;
}

// Which juz a page range spans through
export function juzsForPageRange(start: number, end: number): number[] {
  const set = new Set<number>();
  for (let p = start; p <= end; p++) {
    const j = juzForPage(p);
    if (j) set.add(j);
  }
  return Array.from(set).sort((a, b) => a - b);
}

// ---- Basmala detection ----
// In the official KFGQPC hafs dataset only Fatiha 1:1 IS the Basmala —
// other surahs' first ayahs do NOT embed it (the printed Basmala header is
// not part of the ayah). We still detect by content so we're safe against
// future dataset changes. Detection is encoding-robust: strips harakat AND
// the small-mark range (U+06D6–U+06ED, e.g. the KFGQPC ۡ sukun) and folds
// alef-wasla (ٱ) to plain alef before comparing.
function skeleton(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/\u0671/g, "\u0627");
}

export function isBasmala(text: string): boolean {
  const c = skeleton(text);
  return c.startsWith("بسم") && c.includes("الله") && c.includes("الرحم");
}

// All ayahs minus any whose content is the Basmala. Used as the primary
// pool for question generation across every mode so we never train users
// to recognise the repeated Basmala text.
export const NON_BASMALA_AYAHS: Ayah[] = AYAHS.filter((a) => !isBasmala(a.arabic));

// ---- Convenience surah-level helpers ----
export function firstAyahOfSurah(surahNumber: number): Ayah | undefined {
  const list = AYAHS_BY_SURAH.get(surahNumber);
  // Skip a leading Basmala if it ever appears as the first ayah (Fatiha 1:1).
  return list?.find((a) => !isBasmala(a.arabic));
}

export function lastAyahOfSurah(surahNumber: number): Ayah | undefined {
  const list = AYAHS_BY_SURAH.get(surahNumber);
  return list?.[list.length - 1];
}

// First ayah of a page, skipping any Basmala leader on that page.
export function firstAyahOfPage(page: number): Ayah | undefined {
  const list = AYAHS_BY_PAGE.get(page);
  return list?.find((a) => !isBasmala(a.arabic));
}

export function lastAyahOfPage(page: number): Ayah | undefined {
  const list = AYAHS_BY_PAGE.get(page);
  // Basmala never appears at the end of a page, but filter anyway for safety
  for (let i = (list?.length ?? 0) - 1; i >= 0; i--) {
    const a = list![i];
    if (!isBasmala(a.arabic)) return a;
  }
  return undefined;
}

// Truncate an ayah to its first `maxWords` words for memorization-cue display.
export function truncateAyahWords(text: string, maxWords = 7): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + " …";
}

export function pageWithinJuz(absolutePage: number, juz: number): number {
  const start = JUZ_START_PAGE[juz] ?? 1;
  return Math.max(1, absolutePage - start + 1);
}
