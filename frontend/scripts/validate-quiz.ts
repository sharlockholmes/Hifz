// Offline validation: runs generator 50× per mode + 50× exam, verifies invariants.
// Run with: cd /app/frontend && npx tsx scripts/validate-quiz.ts
// We compile to JS first if tsx isn't available.
/* eslint-disable no-console */
import {
  generateQuestion,
  generateQuiz,
  generateExam,
} from "../src/utils/quiz-generator";
import { AYAHS, SURAHS } from "../src/data/ayahs";
import { QuizMode } from "../src/types";

const MODES: QuizMode[] = [
  "page_start",
  "page_end",
  "surah",
  "juz",
  "continue",
  "previous",
  "next",
  "similar",
];

interface ModeReport {
  mode: QuizMode;
  total: number;
  ok: number;
  issues: string[];
}

function validateQuestion(q: ReturnType<typeof generateQuestion>): string[] {
  const issues: string[] = [];
  if (!q.options || q.options.length !== 4) issues.push("options length != 4");
  if (q.correctIndex < 0 || q.correctIndex > 3) issues.push("correctIndex out of range");
  if (!q.prompt) issues.push("missing prompt");
  if (!q.options[q.correctIndex]) issues.push("correct option text empty");
  // No duplicate options
  const seen = new Set(q.options);
  if (seen.size !== q.options.length) issues.push("duplicate options");
  // For modes that show Arabic prompt, ensure it exists
  if (["continue", "previous", "next", "surah", "juz", "similar"].includes(q.mode)) {
    if (!q.arabicPrompt) issues.push(`mode ${q.mode} missing arabicPrompt`);
  }
  if (q.mode === "similar" && !q.arabicPromptSecondary) {
    issues.push("similar mode missing secondary arabic prompt");
  }
  return issues;
}

const reports: ModeReport[] = [];

for (const mode of MODES) {
  const r: ModeReport = { mode, total: 0, ok: 0, issues: [] };
  for (let i = 0; i < 50; i++) {
    const q = generateQuestion(mode);
    r.total += 1;
    const iss = validateQuestion(q);
    if (iss.length === 0) r.ok += 1;
    else r.issues.push(...iss);
  }
  reports.push(r);
}

console.log("\n=== Per-mode validation (50 questions each) ===");
for (const r of reports) {
  console.log(
    `${r.mode.padEnd(12)} ok=${r.ok}/${r.total}  issues=${r.issues.length}` +
      (r.issues.length ? `\n   first: ${[...new Set(r.issues)].slice(0, 3).join(" | ")}` : ""),
  );
}

console.log("\n=== generateQuiz of length 10 per mode ===");
for (const mode of MODES) {
  const qs = generateQuiz(mode, 10);
  const uniq = new Set(qs.map((q) => `${q.mode}:${q.ayahId}:${q.options[q.correctIndex]}`));
  console.log(`${mode.padEnd(12)} generated=${qs.length} unique=${uniq.size}`);
}

console.log("\n=== Exam generation 15 questions ===");
for (let i = 0; i < 5; i++) {
  const exam = generateExam(15);
  const modes = exam.map((q) => q.mode);
  const counts: Record<string, number> = {};
  for (const m of modes) counts[m] = (counts[m] || 0) + 1;
  console.log(`exam ${i + 1}: ${exam.length} qs · modes=${JSON.stringify(counts)}`);
}

console.log("\n=== Dataset summary ===");
console.log(`Total surahs: ${SURAHS.length}`);
console.log(`Total ayahs: ${AYAHS.length}`);
const juzs = new Set(AYAHS.map((a) => a.juz));
console.log(`Juz coverage: ${juzs.size} unique juz`);
const pages = new Set(AYAHS.map((a) => a.page));
console.log(`Page coverage: ${pages.size} unique pages`);
