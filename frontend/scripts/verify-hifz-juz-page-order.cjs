const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

const projectRoot = path.resolve(__dirname, "..");
const originalResolveFilename = Module._resolveFilename;

// Load the real TypeScript production modules without adding a test-runner
// dependency to the mobile bundle. This also honours the project's @/ alias.
Module._resolveFilename = function resolveProjectAlias(request, parent, isMain, options) {
  const resolvedRequest = request.startsWith("@/")
    ? path.join(projectRoot, request.slice(2))
    : request;
  return originalResolveFilename.call(this, resolvedRequest, parent, isMain, options);
};

for (const extension of [".ts", ".tsx"]) {
  Module._extensions[extension] = function transpileTypeScript(module, filename) {
    const source = fs.readFileSync(filename, "utf8");
    const output = ts.transpileModule(source, {
      compilerOptions: {
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
      fileName: filename,
    });
    module._compile(output.outputText, filename);
  };
}

const {
  hifzJuzPageForMushafPage,
  mushafPageForHifzJuzPage,
  standardHifzMushafPagesForJuz,
} = require("../src/utils/hifz-juz-page.ts");
const {
  AYAH_BY_ID,
  AYAHS_BY_JUZ,
  AYAHS_BY_PAGE,
  isBasmala,
} = require("../src/data/ayahs.ts");
const { computeScope } = require("../src/utils/memorization-range.ts");
const { generateQuestion } = require("../src/utils/quiz-generator.ts");

function withRandomSequence(sequence, callback) {
  const originalRandom = Math.random;
  let index = 0;
  Math.random = () => sequence[index++] ?? 0;
  try {
    return callback();
  } finally {
    Math.random = originalRandom;
  }
}

function buildFourPageScope(juz, targetPage) {
  const canonicalPages = standardHifzMushafPagesForJuz(juz);
  assert.ok(canonicalPages, `${juz}. juz must have a standard page band`);
  const pages = [targetPage, ...canonicalPages.filter((page) => page !== targetPage).slice(0, 3)];
  const ayahs = pages.flatMap((page) => AYAHS_BY_PAGE.get(page) ?? [])
    .filter((ayah) => !isBasmala(ayah.arabic));
  return {
    isAll: false,
    ayahs,
    pages,
    juzs: [juz],
    surahs: Array.from(new Set(ayahs.map((ayah) => ayah.surahNumber))),
    label: `${juz}. Cüz`,
    description: `${juz}. Cüz sayfa sırası regresyonu`,
  };
}

const cases = [
  { juz: 1, pageNumber: 1, mushafPage: 21 },
  { juz: 1, pageNumber: 5, mushafPage: 17 },
  { juz: 1, pageNumber: 20, mushafPage: 2 },
  { juz: 5, pageNumber: 1, mushafPage: 101 },
  { juz: 5, pageNumber: 5, mushafPage: 97 },
  { juz: 5, pageNumber: 20, mushafPage: 82 },
  { juz: 15, pageNumber: 1, mushafPage: 301 },
  { juz: 15, pageNumber: 5, mushafPage: 297 },
  { juz: 15, pageNumber: 20, mushafPage: 282 },
];

let generatorChecks = 0;
for (const testCase of cases) {
  const { juz, pageNumber, mushafPage } = testCase;
  assert.equal(mushafPageForHifzJuzPage(juz, pageNumber), mushafPage);
  assert.deepEqual(hifzJuzPageForMushafPage(mushafPage), {
    juz,
    pageNumber,
    mushafPage,
  });
  assert.ok(AYAHS_BY_PAGE.has(mushafPage), `Mushaf page ${mushafPage} must exist`);

  for (const mode of ["page_start", "page_end"]) {
    const scope = buildFourPageScope(juz, mushafPage);
    const expectedLabel = `${juz}. Cüzün ${pageNumber}. Sayfası`;

    // Branch 1: ayah is shown and the correct answer is the page label.
    const labelQuestion = withRandomSequence([0, 0], () =>
      generateQuestion(mode, scope));
    assert.equal(labelQuestion.mode, mode, `${mode} must not fall back to another mode`);
    assert.equal(labelQuestion.options[labelQuestion.correctIndex], expectedLabel);
    assert.equal(AYAH_BY_ID.get(labelQuestion.ayahId)?.page, mushafPage);
    generatorChecks += 1;

    // Branch 2: the page label is in the prompt and ayahs are the options.
    const ayahQuestion = withRandomSequence([0.9, 0], () =>
      generateQuestion(mode, scope));
    assert.equal(ayahQuestion.mode, mode, `${mode} must not fall back to another mode`);
    assert.match(ayahQuestion.prompt, new RegExp(`${juz}\\. Cüzün ${pageNumber}\\. Sayfasının`));
    assert.equal(AYAH_BY_ID.get(ayahQuestion.ayahId)?.page, mushafPage);
    generatorChecks += 1;
  }
}

// Real persisted single-juz scopes contain shared boundary pages in their
// metadata. The page quiz must start from the canonical twenty-page band,
// not from page 1 or a neighbouring juz's shared page.
for (const boundaryCase of [
  { juz: 1, firstCanonicalPage: 2 },
  { juz: 7, firstCanonicalPage: 122 },
  { juz: 25, firstCanonicalPage: 482 },
]) {
  const scope = computeScope(
    { kind: "single_juz", singleJuz: boundaryCase.juz },
    undefined,
  );
  for (const mode of ["page_start", "page_end"]) {
    const question = withRandomSequence([0, 0], () => generateQuestion(mode, scope));
    assert.equal(question.mode, mode);
    assert.equal(AYAH_BY_ID.get(question.ayahId)?.page, boundaryCase.firstCanonicalPage);
    assert.equal(
      question.options[question.correctIndex],
      `${boundaryCase.juz}. Cüzün 20. Sayfası`,
    );
  }
}

for (let juz = 1; juz <= 29; juz += 1) {
  const pages = standardHifzMushafPagesForJuz(juz);
  assert.equal(pages?.length, 20, `${juz}. juz must expose exactly 20 standard pages`);
  assert.ok(pages.every((page) => AYAHS_BY_PAGE.has(page)), `${juz}. juz pages must exist`);
  for (let pageNumber = 1; pageNumber <= 20; pageNumber += 1) {
    const mushafPage = mushafPageForHifzJuzPage(juz, pageNumber);
    assert.deepEqual(hifzJuzPageForMushafPage(mushafPage), {
      juz,
      pageNumber,
      mushafPage,
    });
  }
}

// Juz 30 must stay outside the standard 20-page mapper and retain both
// existing surah-based page-start/page-end branches.
assert.equal(standardHifzMushafPagesForJuz(30), null);
assert.equal(hifzJuzPageForMushafPage(582), null);

const juz30DonusScope = computeScope(
  { kind: "ile_git_10" },
  { activeCycle: 1, activeJuz: 30, completions: {} },
);
const juz30Ayahs = (AYAHS_BY_JUZ.get(30) ?? []).filter(
  (ayah) => !isBasmala(ayah.arabic),
);
const juz30AllScope = {
  isAll: true,
  ayahs: juz30Ayahs,
  pages: Array.from(new Set(juz30Ayahs.map((ayah) => ayah.page))).sort((a, b) => a - b),
  juzs: [30],
  surahs: Array.from(new Set(juz30Ayahs.map((ayah) => ayah.surahNumber))),
  label: "30. Cüz",
  description: "30. Cüz özel davranış regresyonu",
};

for (const scope of [juz30DonusScope, juz30AllScope]) {
  for (const mode of ["page_start", "page_end"]) {
    const question = withRandomSequence([0, 0], () => generateQuestion(mode, scope));
    assert.equal(question.mode, mode);
    assert.ok(
      question.options.every((option) => option.includes("Suresi")),
      `Juz 30 ${mode} options must remain surah-based`,
    );
  }
}

// Non-30 Dönüş Modu remains on its existing "Son N. Sayfa" path.
for (const juz of [1, 5, 15]) {
  const scope = computeScope(
    { kind: "ile_git_5" },
    { activeCycle: 1, activeJuz: juz, completions: {} },
  );
  for (const mode of ["page_start", "page_end"]) {
    const question = withRandomSequence([0, 0], () => generateQuestion(mode, scope));
    assert.equal(question.mode, mode);
    assert.ok(
      question.options.every((option) =>
        new RegExp(`^${juz}\\. Cüz - Son \\d+\\. Sayfa$`).test(option)),
      `${juz}. juz ${mode} must retain Dönüş Modu labels`,
    );
  }
}

console.log("Hifz juz page order verification passed.");
console.log(`Mapping cases: ${cases.length}`);
console.log(`Page-start/page-end generator branch checks: ${generatorChecks}`);
console.log("Shared-boundary scope checks: 6");
console.log("Juz 30 surah-based checks: 4");
console.log("Non-30 Dönüş Modu preservation checks: 6");
