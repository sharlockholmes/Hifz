const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const sourcePath = path.join(__dirname, "..", "src", "utils", "navigation-gate.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const moduleShim = { exports: {} };
new Function("module", "exports", "require", compiled)(moduleShim, moduleShim.exports, require);

const { createNavigationGate } = moduleShim.exports;
const gate = createNavigationGate();

assert.equal(gate.getPendingKey(), null, "gate should start open");
const rapidPresses = Array.from({ length: 5 }, () => gate.tryAcquire("page-1"));
assert.deepEqual(rapidPresses, [true, false, false, false, false], "five rapid presses must produce one navigation");
assert.equal(gate.tryAcquire("page-2"), false, "same source screen must stay single-flight");
assert.equal(gate.getPendingKey(), "page-1", "first target remains authoritative");
gate.release();
assert.equal(gate.tryAcquire("page-1"), true, "navigation is available after focus return");

gate.release();

for (let cycle = 0; cycle < 10000; cycle += 1) {
  const accepted = Array.from({ length: 5 }, () => gate.tryAcquire(`page-${cycle % 20}`));
  assert.deepEqual(accepted, [true, false, false, false, false], `rapid press cycle ${cycle} must stay single-flight`);
  gate.release();
}

const sourceFiles = {
  juzSelection: path.join(__dirname, "..", "app", "(tabs)", "page-edges.tsx"),
  pageSelection: path.join(__dirname, "..", "app", "page-edges", "[juz]", "index.tsx"),
  home: path.join(__dirname, "..", "app", "(tabs)", "index.tsx"),
  hook: path.join(__dirname, "..", "src", "hooks", "use-navigation-lock.ts"),
};

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, fs.readFileSync(file, "utf8")]),
);

assert.match(sources.juzSelection, /runNavigation\(`juz-\$\{juz\}`,[\s\S]*?router\.push\(/, "juz cards must use the navigation gate");
assert.match(sources.pageSelection, /runNavigation\(`page-\$\{displayPage\}`,[\s\S]*?router\.push\(/, "page cards must use the navigation gate");
assert.doesNotMatch(sources.juzSelection, /onPress=\{\(\) => router\.push\(/, "juz cards must not have an unguarded push");
assert.doesNotMatch(sources.pageSelection, /onPress=\{\(\) => router\.push\(/, "page cards must not have an unguarded push");
assert.match(sources.home, /runNavigation\(`mode-\$\{m\.key\}`,[\s\S]*?router\.push\(/, "home mode cards must use the navigation gate");
assert.match(sources.hook, /tryAcquire\(key\)[\s\S]*?requestAnimationFrame/, "the synchronous gate must close before deferred navigation");
assert.match(sources.hook, /useFocusEffect\([\s\S]*?release\(\)/, "the gate must release when the source screen regains focus");

console.log("Navigation gate verification passed: 10,000 rapid-press cycles and critical route integrations are single-flight.");
