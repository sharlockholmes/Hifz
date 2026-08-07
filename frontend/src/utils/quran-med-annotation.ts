/**
 * Quranpedia Hafs v22 display annotations.
 *
 * Quranpedia remains the immutable base text. This module creates an
 * ephemeral display string by appending only verified U+0653 MADDAH ABOVE
 * marks to base-letter carrier positions.
 */

import annotationDocument from "@/src/data/quran-med-marks.json";

export const ARABIC_MADDAH_ABOVE = "\u0653";

export type QuranMedAnnotation = {
  /** Zero-based real Arabic base-letter ordinal; never a string index. */
  carrier: number;
  mark: typeof ARABIC_MADDAH_ABOVE;
};

type QuranMedAnnotationDocument = {
  mark: typeof ARABIC_MADDAH_ABOVE;
  annotations: Record<string, QuranMedAnnotation[]>;
};

const annotations = (annotationDocument as QuranMedAnnotationDocument).annotations;
const isArabicBaseLetter = (character: string) => /\p{L}/u.test(character) && character !== "\u0640";
const isCombiningMark = (character: string) => /\p{M}/u.test(character);

function intoCarrierClusters(baseText: string): string[] {
  const clusters: string[] = [];
  let current = "";

  for (const character of baseText) {
    if (isArabicBaseLetter(character)) {
      if (current) clusters.push(current);
      current = character;
    } else if (current && isCombiningMark(character)) {
      current += character;
    } else {
      if (current) clusters.push(current);
      current = "";
      clusters.push(character);
    }
  }

  if (current) clusters.push(current);
  return clusters;
}

/** Returns the verified annotation count for a verse key such as "2:255". */
export function getQuranMedAnnotationCount(verseKey: string): number {
  return annotations[verseKey]?.length ?? 0;
}

export const VERIFIED_QURAN_MED_ANNOTATION_COUNT = Object.values(annotations).reduce(
  (count, verseAnnotations) => count + verseAnnotations.length,
  0,
);

/**
 * Produces a display-only string. Removing every U+0653 from the result must
 * recover baseText exactly; the regression script checks this for all ayahs.
 */
export function applyQuranMedAnnotations(verseKey: string, baseText: string): string {
  const verseAnnotations = annotations[verseKey];
  if (!verseAnnotations?.length) return baseText;

  const marksByCarrier = new Map<number, string[]>();
  for (const annotation of verseAnnotations) {
    const marks = marksByCarrier.get(annotation.carrier) ?? [];
    marks.push(annotation.mark);
    marksByCarrier.set(annotation.carrier, marks);
  }

  let carrier = -1;
  return intoCarrierClusters(baseText)
    .map((cluster) => {
      const first = Array.from(cluster)[0] ?? "";
      if (!isArabicBaseLetter(first)) return cluster;
      carrier += 1;
      return `${cluster}${(marksByCarrier.get(carrier) ?? []).join("")}`;
    })
    .join("");
}
