/*
 * Production Quran migration regression check.
 * This is deliberately standalone: it reads immutable source JSON and proves
 * that display annotations add only U+0653 and can be stripped losslessly.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
const quranpedia = readJson("src/data/quranpedia-hafs-v22.json");
const locationMetadata = readJson("src/data/quran-location-metadata.json");
const annotationDocument = readJson("src/data/quran-med-marks.json");

const MADDAH = "\u0653";
const SUKUN = "\u0652";
const QURANIC_SMALL_HIGH_DOTLESS_HEAD = "\u06E1";
const isBaseLetter = (character) => /\p{L}/u.test(character) && character !== "\u0640";
const isMark = (character) => /\p{M}/u.test(character);
const count = (text, character) => Array.from(text).filter((value) => value === character).length;
const fail = (message) => {
  throw new Error(message);
};

function clusters(text) {
  const result = [];
  let current = "";
  for (const character of text) {
    if (isBaseLetter(character)) {
      if (current) result.push(current);
      current = character;
    } else if (current && isMark(character)) {
      current += character;
    } else {
      if (current) result.push(current);
      current = "";
      result.push(character);
    }
  }
  if (current) result.push(current);
  return result;
}

function annotate(id, baseText) {
  const verseAnnotations = annotationDocument.annotations[id] ?? [];
  const marksByCarrier = new Map();
  for (const annotation of verseAnnotations) {
    if (annotation.mark !== MADDAH) fail(`${id} has a non-maddah annotation.`);
    const marks = marksByCarrier.get(annotation.carrier) ?? [];
    marks.push(annotation.mark);
    marksByCarrier.set(annotation.carrier, marks);
  }

  let carrier = -1;
  return clusters(baseText)
    .map((cluster) => {
      const first = Array.from(cluster)[0] ?? "";
      if (!isBaseLetter(first)) return cluster;
      carrier += 1;
      return `${cluster}${(marksByCarrier.get(carrier) ?? []).join("")}`;
    })
    .join("");
}

if (quranpedia.ayat.length !== 6236) fail(`Expected 6236 Quranpedia ayahs, received ${quranpedia.ayat.length}.`);
if (locationMetadata.ayahs.length !== 6236 || locationMetadata.surahs.length !== 114) fail("Location metadata count is invalid.");

const byId = new Map();
for (const verse of quranpedia.ayat) {
  const id = `${verse.surah}:${verse.ayah}`;
  if (byId.has(id)) fail(`Duplicate Quranpedia ID: ${id}.`);
  byId.set(id, verse);
}
if (byId.size !== 6236) fail("Quranpedia IDs are not unique.");
if (new Set(quranpedia.ayat.map((verse) => verse.surah)).size !== 114) fail("Quranpedia does not have 114 surahs.");

const metadataIds = new Set(locationMetadata.ayahs.map((verse) => `${verse.s}:${verse.a}`));
if (metadataIds.size !== 6236) fail("Location metadata IDs are not unique.");
for (const id of metadataIds) if (!byId.has(id)) fail(`Missing Quranpedia metadata match: ${id}.`);

const annotationCount = Object.values(annotationDocument.annotations).reduce((sum, items) => sum + items.length, 0);
if (annotationCount !== 5639) fail(`Expected 5639 verified annotations, received ${annotationCount}.`);

let baseSukun = 0;
let displaySukun = 0;
let baseDotlessHead = 0;
let displayDotlessHead = 0;
let displayMaddah = 0;
for (const verse of quranpedia.ayat) {
  const id = `${verse.surah}:${verse.ayah}`;
  const display = annotate(id, verse.text);
  const recovered = display.replaceAll(MADDAH, "");
  if (recovered !== verse.text) fail(`Round-trip mismatch after stripping U+0653: ${id}.`);
  for (const word of display.split(/\s+/).filter(Boolean)) {
    const first = Array.from(word)[0] ?? "";
    if (isMark(first)) fail(`Quiz word slice begins with an orphaned mark: ${id}.`);
  }

  const baseWithoutMaddah = verse.text.replaceAll(MADDAH, "");
  if (baseWithoutMaddah !== verse.text) fail(`Quranpedia base unexpectedly includes U+0653: ${id}.`);
  baseSukun += count(verse.text, SUKUN);
  displaySukun += count(display, SUKUN);
  baseDotlessHead += count(verse.text, QURANIC_SMALL_HIGH_DOTLESS_HEAD);
  displayDotlessHead += count(display, QURANIC_SMALL_HIGH_DOTLESS_HEAD);
  displayMaddah += count(display, MADDAH);
}

if (baseSukun !== displaySukun) fail("U+0652 count changed in the display layer.");
if (baseDotlessHead !== 0 || displayDotlessHead !== 0) fail("U+06E1 appeared in Quranpedia production text.");
if (displayMaddah !== annotationCount) fail("Display U+0653 total differs from verified annotation count.");

const metadataJuz = locationMetadata.ayahs.map((verse) => verse.j);
const metadataPages = locationMetadata.ayahs.map((verse) => verse.p);
if (Math.min(...metadataJuz) !== 1 || Math.max(...metadataJuz) !== 30) fail("Juz metadata range is invalid.");
if (Math.min(...metadataPages) !== 1 || Math.max(...metadataPages) !== 604) fail("Page metadata range is invalid.");

const expectedFragments = new Map([
  ["1:7", "الضَّآلِّينَ"],
  ["2:5", "أُولَٰٓئِكَ"],
]);
for (const [id, fragment] of expectedFragments) {
  const verse = byId.get(id);
  if (!annotate(id, verse.text).includes(fragment)) fail(`${id} is missing expected annotated fragment ${fragment}.`);
}

for (const id of ["1:1", "1:7", "2:5", "2:255", "2:282"]) {
  if (!byId.has(id)) fail(`Required regression verse is missing: ${id}.`);
}
if (count(annotate("2:255", byId.get("2:255").text), MADDAH) !== 4) {
  fail("2:255 must contain four verified display maddah marks.");
}

console.log(JSON.stringify({
  status: "PASS",
  quranpediaAyahs: byId.size,
  surahs: new Set(quranpedia.ayat.map((verse) => verse.surah)).size,
  annotationCount,
  displayMaddah,
  sukunPreserved: baseSukun === displaySukun,
  baseSukun,
  dotlessHeadCount: displayDotlessHead,
  juzRange: [Math.min(...metadataJuz), Math.max(...metadataJuz)],
  pageRange: [Math.min(...metadataPages), Math.max(...metadataPages)],
  regressionVerses: ["1:1", "1:7", "2:5", "2:255", "2:282"],
}, null, 2));
