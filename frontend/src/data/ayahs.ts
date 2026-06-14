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

// ---- Convenience surah-level helpers ----
export function firstAyahOfSurah(surahNumber: number): Ayah | undefined {
  const list = AYAHS_BY_SURAH.get(surahNumber);
  return list?.[0];
}

export function lastAyahOfSurah(surahNumber: number): Ayah | undefined {
  const list = AYAHS_BY_SURAH.get(surahNumber);
  return list?.[list.length - 1];
}

export function pageWithinJuz(absolutePage: number, juz: number): number {
  const start = JUZ_START_PAGE[juz] ?? 1;
  return Math.max(1, absolutePage - start + 1);
}
