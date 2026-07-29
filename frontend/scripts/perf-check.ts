/**
 * Perf sanity: how long does it take to build 10 questions?
 * If any single generation > 200ms, the UI would definitely freeze.
 */
import { computeScope } from "../src/utils/memorization-range";
import { generateQuiz } from "../src/utils/quiz-generator";

function measure(label: string, fn: () => void) {
  const start = performance.now();
  fn();
  const took = performance.now() - start;
  console.log(`  ${label.padEnd(50)} ${took.toFixed(1)}ms`);
  return took;
}

const scenarios = [
  {
    name: "All-Quran / continue",
    range: { kind: "all" as const },
    rev: undefined,
    mode: "continue" as const,
  },
  {
    name: "All-Quran / page_start",
    range: { kind: "all" as const },
    rev: undefined,
    mode: "page_start" as const,
  },
  {
    name: "ile_git_1 juz 3 / page_start",
    range: { kind: "ile_git_1" as const },
    rev: { activeCycle: 1, activeJuz: 3, completions: {} },
    mode: "page_start" as const,
  },
  {
    name: "ile_git_10 juz 30 / page_end",
    range: { kind: "ile_git_10" as const },
    rev: { activeCycle: 1, activeJuz: 30, completions: {} },
    mode: "page_end" as const,
  },
  {
    name: "ile_git_5 juz 15 / continue",
    range: { kind: "ile_git_5" as const },
    rev: { activeCycle: 1, activeJuz: 15, completions: {} },
    mode: "continue" as const,
  },
];

console.log("=== Cold run (warms caches) ===");
for (const s of scenarios) {
  const scope = computeScope(s.range, s.rev);
  measure(s.name, () => generateQuiz(s.mode, 10, "medium", [], scope));
}

console.log("\n=== Warm run × 3 (steady state) ===");
for (const s of scenarios) {
  const scope = computeScope(s.range, s.rev);
  const times: number[] = [];
  for (let i = 0; i < 3; i++) {
    times.push(measure(`${s.name} run ${i + 1}`, () =>
      generateQuiz(s.mode, 10, "medium", [], scope),
    ));
  }
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  console.log(`  → avg: ${avg.toFixed(1)}ms\n`);
}
