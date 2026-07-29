/**
 * User contract test — the user asked for "AT LEAST 20 consecutive questions"
 * on the exact user-facing scenarios they will actually hit in the app.
 *
 * For each scenario we generate 20 questions in a row and verify:
 *   • ayahId lives inside the scope pages
 *   • the correct answer text (page label or surah name) also stays
 *     inside the scope (i.e. the CORRECT option is never a Son-X page
 *     the user hasn't yet revised).
 */
import {
  AYAH_BY_ID,
  AYAHS_BY_JUZ,
  firstAyahOfSurah,
  lastAyahOfSurah,
  SURAHS,
} from "../src/data/ayahs";
import { QuizMode } from "../src/types";
import { computeScope } from "../src/utils/memorization-range";
import { generateQuestion } from "../src/utils/quiz-generator";

const N = 20;

interface Scenario {
  label: string;
  range: any;
  activeJuz: number;
  mode: QuizMode;
}

const scenarios: Scenario[] = [
  { label: "ile_git_1 juz 3 · Sayfa Başı", range: { kind: "ile_git_1" }, activeJuz: 3, mode: "page_start" },
  { label: "ile_git_1 juz 3 · Sayfa Sonu", range: { kind: "ile_git_1" }, activeJuz: 3, mode: "page_end" },
  { label: "ile_git_5 juz 15 · Sayfa Başı", range: { kind: "ile_git_5" }, activeJuz: 15, mode: "page_start" },
  { label: "ile_git_5 juz 15 · Sayfa Sonu", range: { kind: "ile_git_5" }, activeJuz: 15, mode: "page_end" },
  { label: "ile_git_10 juz 30 · Sayfa Başı (Sure)", range: { kind: "ile_git_10" }, activeJuz: 30, mode: "page_start" },
  { label: "ile_git_10 juz 30 · Sayfa Sonu (Sure)", range: { kind: "ile_git_10" }, activeJuz: 30, mode: "page_end" },
  { label: "ile_git_2 juz 7 · Devam", range: { kind: "ile_git_2" }, activeJuz: 7, mode: "continue" },
  { label: "ile_git_3 juz 22 · Sure Bul", range: { kind: "ile_git_3" }, activeJuz: 22, mode: "surah" },
];

let totalOk = 0;
let totalFail = 0;

for (const s of scenarios) {
  const scope = computeScope(s.range, { activeCycle: 1, activeJuz: s.activeJuz, completions: {} });
  const juzPages = Array.from(
    new Set((AYAHS_BY_JUZ.get(s.activeJuz) || []).map((a) => a.page)),
  ).sort((a, b) => a - b);
  const scopePageSet = new Set(scope.pages);

  console.log(`\n▶ ${s.label}`);
  console.log(`  scope pages: ${scope.pages.join(",")}`);

  let scenarioFail = 0;
  for (let i = 0; i < N; i++) {
    const q = generateQuestion(s.mode, "medium", scope);
    const ayah = AYAH_BY_ID.get(q.ayahId)!;

    // 1. asked ayah must live on a scope page
    if (!scopePageSet.has(ayah.page)) {
      console.error(`  ❌ Q${i + 1}: ayah ${ayah.id} on page ${ayah.page} — NOT in scope`);
      scenarioFail += 1;
      continue;
    }

    // 2. correct option must reference a scope page (or, for juz 30
    //    surah mode, reference a surah whose first/last ayah is in scope)
    const correct = q.options[q.correctIndex];

    if (s.mode === "page_start" || s.mode === "page_end") {
      if (s.activeJuz === 30) {
        // Surah name format: "X Suresi"
        const surahName = correct.replace(" Suresi", "");
        const surah = SURAHS.find((sr) => sr.name === surahName);
        if (!surah) {
          console.error(`  ❌ Q${i + 1}: unknown surah "${correct}"`);
          scenarioFail += 1;
          continue;
        }
        const anchorAyah =
          s.mode === "page_start" ? firstAyahOfSurah(surah.number) : lastAyahOfSurah(surah.number);
        if (!anchorAyah || !scopePageSet.has(anchorAyah.page)) {
          console.error(
            `  ❌ Q${i + 1}: correct surah "${correct}" anchor on page ${anchorAyah?.page} — NOT in scope`,
          );
          scenarioFail += 1;
          continue;
        }
      } else {
        // "N. Cüz - Son X. Sayfa" format
        const m = correct.match(/^(\d+)\. Cüz - Son (\d+)\. Sayfa$/);
        if (!m) {
          console.error(`  ❌ Q${i + 1}: unexpected label format "${correct}"`);
          scenarioFail += 1;
          continue;
        }
        const juzNum = parseInt(m[1], 10);
        const sonIdx = parseInt(m[2], 10);
        if (juzNum !== s.activeJuz) {
          console.error(`  ❌ Q${i + 1}: correct references juz ${juzNum}, expected ${s.activeJuz}`);
          scenarioFail += 1;
          continue;
        }
        // Reconstruct absolute page from sonIdx
        const idxFromStart = juzPages.length - sonIdx;
        const absPage = juzPages[idxFromStart];
        if (!scopePageSet.has(absPage)) {
          console.error(
            `  ❌ Q${i + 1}: correct "${correct}" → abs page ${absPage} — NOT in scope pages ${scope.pages.join(",")}`,
          );
          scenarioFail += 1;
          continue;
        }
      }
    }
    // continue / surah / juz / previous / next — asked ayah in-scope is the whole check
  }
  const passed = N - scenarioFail;
  totalOk += passed;
  totalFail += scenarioFail;
  console.log(`  ${scenarioFail === 0 ? "✓" : "❌"} ${passed}/${N} passed`);
}

console.log(`\n===== SUMMARY =====`);
console.log(`Total passes: ${totalOk}`);
console.log(`Total fails:  ${totalFail}`);
if (totalFail > 0) {
  process.exit(1);
} else {
  console.log("🟢 20-consecutive-question contract holds for every scenario");
}
