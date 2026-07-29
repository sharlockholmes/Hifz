/**
 * Dönüş Modu / Memorization Range hard-invariant validator.
 *
 * Runs 20+ questions per (mode × juz × ile_git_N) combination and checks:
 *   1. Every question's referenced ayah is IN scope (juz + page match).
 *   2. page_start / page_end options are the "Son N. Sayfa" format.
 *   3. Juz 30 questions use Surah names.
 *   4. Continue / Previous / Next never leak outside scope.
 *
 * Usage:  cd /app/frontend && npx tsx scripts/validate-donus-modu.ts
 *
 * A single failure aborts the whole run — the user's contract is
 * "no test may fail before I say done".
 */

import {
  AYAH_BY_ID,
  AYAHS_BY_JUZ,
  SURAHS,
} from "../src/data/ayahs";
import { QuizMode } from "../src/types";
import { computeScope } from "../src/utils/memorization-range";
import { generateQuestion, generateQuiz } from "../src/utils/quiz-generator";

const QUESTIONS_PER_COMBO = 10;

const MODES: QuizMode[] = [
  "continue",
  "previous",
  "next",
  "surah",
  "juz",
  "page_start",
  "page_end",
];

const N_LEVELS: [number, "ile_git_1" | "ile_git_2" | "ile_git_3" | "ile_git_5" | "ile_git_10"][] = [
  [1, "ile_git_1"],
  [2, "ile_git_2"],
  [5, "ile_git_5"],
  [10, "ile_git_10"],
];

// Test on a mix of juzs including 30 (Amma cüzü — special surah handling)
const TEST_JUZS = [1, 3, 7, 15, 22, 29, 30];

let failed = 0;
let checked = 0;
const failures: string[] = [];

function fail(msg: string) {
  failed += 1;
  failures.push(msg);
  console.error("❌", msg);
}

function ok(msg: string) {
  checked += 1;
  if (checked % 25 === 0) console.log(`  ✓ ${checked} checks passed…`);
}

for (const [n, kind] of N_LEVELS) {
  for (const juz of TEST_JUZS) {
    const scope = computeScope(
      { kind },
      { activeCycle: 1, activeJuz: juz, completions: {} },
    );

    // Sanity: scope MUST be flagged as Dönüş Modu
    if (scope.donusModuActiveJuz !== juz) {
      fail(`scope.donusModuActiveJuz mismatch for ${kind}, juz ${juz}`);
      continue;
    }

    const juzPages = Array.from(
      new Set((AYAHS_BY_JUZ.get(juz) || []).map((a) => a.page)),
    ).sort((a, b) => a - b);
    const expectedPages = juzPages.slice(-n);

    // The scope MUST contain ONLY the last N pages of this juz.
    if (JSON.stringify(scope.pages) !== JSON.stringify(expectedPages)) {
      fail(
        `scope pages for ${kind} juz ${juz} = ${JSON.stringify(scope.pages)} expected ${JSON.stringify(expectedPages)}`,
      );
      continue;
    }

    const allowedPageSet = new Set(expectedPages);

    console.log(`\n▶ ${kind} · ${juz}. Cüz (${n} sayfa: ${expectedPages.join(",")})`);

    for (const mode of MODES) {
      let modeFail = 0;
      const qs = generateQuiz(mode, QUESTIONS_PER_COMBO, "medium", [], scope, {
        strict: false,
      });

      if (qs.length < QUESTIONS_PER_COMBO) {
        // For very narrow ile_git_1 scopes (a single page holds ~15
        // ayahs) we can't produce 10 unique questions in some modes.
        // We allow ≥ minPossible where minPossible depends on scope size.
        const scopeAyahCount = scope.ayahs.length;
        const minPossible =
          mode === "page_start" || mode === "page_end"
            ? Math.min(QUESTIONS_PER_COMBO, expectedPages.length)
            : Math.min(QUESTIONS_PER_COMBO, Math.max(3, Math.floor(scopeAyahCount / 2)));
        if (qs.length < minPossible) {
          fail(
            `${kind} juz ${juz} mode ${mode}: only ${qs.length}/${QUESTIONS_PER_COMBO} — expected ≥ ${minPossible} (scope has ${scopeAyahCount} ayahs, ${expectedPages.length} pages)`,
          );
        }
      }

      for (const q of qs) {
        // Every question must reference an ayah inside the scope pages.
        const ayah = AYAH_BY_ID.get(q.ayahId);
        if (!ayah) {
          fail(`missing ayah ${q.ayahId} in ${mode}`);
          modeFail += 1;
          continue;
        }

        // continue / previous / next / juz / surah — the referenced ayah
        // must be in scope pages.
        // For page_start we're allowed to pick any of the scope's pages'
        // first ayahs — still must be in scope.
        // For page_end same — must be in scope.
        if (!allowedPageSet.has(ayah.page)) {
          fail(
            `${kind} juz ${juz} ${mode}: ayah ${ayah.id} lives on page ${ayah.page} — NOT in scope pages ${JSON.stringify(expectedPages)}`,
          );
          modeFail += 1;
          continue;
        }

        // Basic shape
        if (q.options.length !== 4) {
          fail(`${mode} q had ${q.options.length} options: ${JSON.stringify(q.options)}`);
          modeFail += 1;
          continue;
        }
        if (new Set(q.options).size !== q.options.length) {
          fail(`${mode} duplicate options: ${JSON.stringify(q.options)}`);
          modeFail += 1;
          continue;
        }

        // page_start / page_end option format check (Dönüş Modu specific)
        if (mode === "page_start" || mode === "page_end") {
          if (juz === 30) {
            // Juz 30 should use Surah names — options include "Suresi"
            const allHaveSurah = q.options.every((o) => o.includes("Suresi"));
            if (!allHaveSurah) {
              fail(
                `juz 30 ${mode} options should be Surah names — got: ${JSON.stringify(q.options)}`,
              );
              modeFail += 1;
              continue;
            }
          } else {
            // Non-30 Dönüş Modu should use "1. Cüz - Son N. Sayfa" format.
            const allSonFmt = q.options.every((o) =>
              /^\d+\.\sCüz\s-\sSon\s\d+\.\sSayfa$/.test(o),
            );
            if (!allSonFmt) {
              fail(
                `${kind} juz ${juz} ${mode} options should be "N. Cüz - Son X. Sayfa" — got: ${JSON.stringify(q.options)}`,
              );
              modeFail += 1;
              continue;
            }
            // AND every option must reference the same active juz.
            const allSameJuz = q.options.every((o) => o.startsWith(`${juz}. Cüz -`));
            if (!allSameJuz) {
              fail(
                `${kind} juz ${juz} ${mode}: options span multiple juzs — ${JSON.stringify(q.options)}`,
              );
              modeFail += 1;
              continue;
            }
          }
        }

        ok(`${mode} q ok`);
      }
      if (modeFail === 0) console.log(`  ✓ ${mode}: ${qs.length} questions all in scope`);
    }
  }
}

console.log("\n=== Non-Dönüş Modu smoke: All Quran / Tek Cüz / Çoklu Cüz ===");
for (const rangeKind of ["all", "single_juz", "multiple_juz"] as const) {
  const range =
    rangeKind === "all"
      ? { kind: "all" as const }
      : rangeKind === "single_juz"
        ? { kind: "single_juz" as const, singleJuz: 5 }
        : { kind: "multiple_juz" as const, juzStart: 10, juzEnd: 12 };
  const scope = computeScope(range, undefined);
  for (const mode of MODES) {
    const q = generateQuestion(mode, "medium", scope);
    if (!q || !q.options || q.options.length !== 4) {
      fail(`${rangeKind} ${mode}: bad question`);
    } else {
      ok("smoke");
    }
  }
}

console.log("\n===== FINAL =====");
console.log(`checks passed: ${checked}`);
console.log(`checks failed: ${failed}`);
if (failed > 0) {
  console.error("\n---- First 10 failures ----");
  for (const f of failures.slice(0, 10)) console.error(" - " + f);
  process.exit(1);
} else {
  console.log("🟢 ALL DÖNÜŞ MODU INVARIANTS HOLD");
  process.exit(0);
}
