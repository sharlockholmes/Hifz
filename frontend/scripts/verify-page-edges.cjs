const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

const projectRoot = path.resolve(__dirname, "..");
const originalResolveFilename = Module._resolveFilename;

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
  mushafPageForJuzDisplayPage,
  standardHifzMushafPageRange,
} = require("../src/utils/hifz-juz-page.ts");
const {
  AYAHS_BY_PAGE,
} = require("../src/data/ayahs.ts");
const {
  pageEdgesForMushafPage,
} = require("../src/features/page-edges/data.ts");

const explicitCases = [
  { juz: 1, display: 1, order: "normal", page: 2, first: "2:1", last: "2:5" },
  { juz: 1, display: 5, order: "normal", page: 6, first: "2:30", last: "2:37" },
  { juz: 1, display: 20, order: "normal", page: 21, first: "2:135", last: "2:141" },
  { juz: 1, display: 1, order: "hifz", page: 21, first: "2:135", last: "2:141" },
  { juz: 1, display: 5, order: "hifz", page: 17, first: "2:106", last: "2:112" },
  { juz: 1, display: 20, order: "hifz", page: 2, first: "2:1", last: "2:5" },

  { juz: 5, display: 1, order: "normal", page: 82, first: "4:24", last: "4:26" },
  { juz: 5, display: 5, order: "normal", page: 86, first: "4:45", last: "4:51" },
  { juz: 5, display: 20, order: "normal", page: 101, first: "4:141", last: "4:147" },
  { juz: 5, display: 1, order: "hifz", page: 101, first: "4:141", last: "4:147" },
  { juz: 5, display: 5, order: "hifz", page: 97, first: "4:114", last: "4:121" },
  { juz: 5, display: 20, order: "hifz", page: 82, first: "4:24", last: "4:26" },

  { juz: 15, display: 1, order: "normal", page: 282, first: "17:1", last: "17:7" },
  { juz: 15, display: 5, order: "normal", page: 286, first: "17:39", last: "17:49" },
  { juz: 15, display: 20, order: "normal", page: 301, first: "18:62", last: "18:74" },
  { juz: 15, display: 1, order: "hifz", page: 301, first: "18:62", last: "18:74" },
  { juz: 15, display: 5, order: "hifz", page: 297, first: "18:28", last: "18:34" },
  { juz: 15, display: 20, order: "hifz", page: 282, first: "17:1", last: "17:7" },

  { juz: 29, display: 1, order: "normal", page: 562, first: "67:1", last: "67:12" },
  { juz: 29, display: 5, order: "normal", page: 566, first: "68:43", last: "69:8" },
  { juz: 29, display: 20, order: "normal", page: 581, first: "77:20", last: "77:50" },
  { juz: 29, display: 1, order: "hifz", page: 581, first: "77:20", last: "77:50" },
  { juz: 29, display: 5, order: "hifz", page: 577, first: "74:48", last: "75:19" },
  { juz: 29, display: 20, order: "hifz", page: 562, first: "67:1", last: "67:12" },
];

for (const testCase of explicitCases) {
  const actualPage = mushafPageForJuzDisplayPage(
    testCase.juz,
    testCase.display,
    testCase.order,
  );
  assert.equal(actualPage, testCase.page);
  const edges = pageEdgesForMushafPage(actualPage);
  assert.ok(edges, "Page edges must exist for Mushaf page " + actualPage);
  assert.equal(edges.firstAyah.id, testCase.first);
  assert.equal(edges.lastAyah.id, testCase.last);
}

const allMappedPages = new Set();
let edgeChecks = 0;
let navigationChecks = 0;

for (let juz = 1; juz <= 29; juz += 1) {
  const range = standardHifzMushafPageRange(juz);
  assert.ok(range, juz + ". juz must have a canonical range");
  assert.equal(range.last - range.first + 1, 20);

  const normalPages = [];
  const hifzPages = [];
  for (let displayPage = 1; displayPage <= 20; displayPage += 1) {
    const normal = mushafPageForJuzDisplayPage(juz, displayPage, "normal");
    const hifz = mushafPageForJuzDisplayPage(juz, displayPage, "hifz");
    assert.ok(Number.isInteger(normal));
    assert.ok(Number.isInteger(hifz));
    normalPages.push(normal);
    hifzPages.push(hifz);
    allMappedPages.add(normal);

    assert.equal(normal, range.first + displayPage - 1);
    assert.equal(hifz, range.last - displayPage + 1);
    assert.equal(normal, mushafPageForJuzDisplayPage(juz, 21 - displayPage, "hifz"));

    for (const mushafPage of [normal, hifz]) {
      const edges = pageEdgesForMushafPage(mushafPage);
      assert.ok(edges, "Missing page edges for Mushaf page " + mushafPage);
      assert.equal(edges.firstAyah.page, mushafPage);
      assert.equal(edges.lastAyah.page, mushafPage);
      assert.ok((AYAHS_BY_PAGE.get(mushafPage) ?? []).some((ayah) => ayah.id === edges.firstAyah.id));
      assert.ok((AYAHS_BY_PAGE.get(mushafPage) ?? []).some((ayah) => ayah.id === edges.lastAyah.id));
      edgeChecks += 1;
    }

    if (displayPage < 20) {
      const nextNormal = mushafPageForJuzDisplayPage(juz, displayPage + 1, "normal");
      const nextHifz = mushafPageForJuzDisplayPage(juz, displayPage + 1, "hifz");
      assert.equal(nextNormal, normal + 1);
      assert.equal(nextHifz, hifz - 1);
      navigationChecks += 2;
    }
  }

  assert.equal(new Set(normalPages).size, 20);
  assert.equal(new Set(hifzPages).size, 20);
  assert.deepEqual(hifzPages, [...normalPages].reverse());
}

assert.equal(allMappedPages.size, 29 * 20);
assert.equal(Math.min(...allMappedPages), 2);
assert.equal(Math.max(...allMappedPages), 581);

// Shared raw metadata boundaries must not move the next juz backwards.
assert.equal(mushafPageForJuzDisplayPage(7, 1, "normal"), 122);
assert.equal(mushafPageForJuzDisplayPage(25, 20, "normal"), 501);
assert.equal(mushafPageForJuzDisplayPage(26, 1, "normal"), 502);

// Invalid and juz-30 inputs remain outside the standard feature contract.
for (const invalid of [
  [0, 1, "normal"],
  [30, 1, "normal"],
  [1, 0, "normal"],
  [1, 21, "normal"],
  [30, 1, "hifz"],
]) {
  assert.equal(mushafPageForJuzDisplayPage(...invalid), null);
}

console.log("Page edges verification passed.");
console.log("Explicit first/last cases:", explicitCases.length);
console.log("All mapped pages:", allMappedPages.size);
console.log("First/last page membership checks:", edgeChecks);
console.log("Previous/next direction checks:", navigationChecks);

// The final juz is an independent browsing feature. Quiz rules above do not change.
const {
  LAST_JUZ_DISPLAY_PAGES,
  LAST_JUZ_SURAH_COUNT,
  PAGE_EDGE_JUZS,
  parsePageEdgeJuz,
  pageEdgeJuzCaption,
} = require("../src/features/page-edges/config.ts");
const lastJuz = require("../src/features/page-edges/last-juz.ts");
const { AYAHS_BY_JUZ, SURAHS } = require("../src/data/ayahs.ts");
assert.deepEqual(PAGE_EDGE_JUZS, Array.from({ length: 30 }, (_, i) => i + 1));
assert.equal(parsePageEdgeJuz("30"), 30);
assert.equal(parsePageEdgeJuz(["30"]), 30);
for (const value of [undefined, "0", "31", "29.5", "abc"]) assert.equal(parsePageEdgeJuz(value), null);
assert.equal(pageEdgeJuzCaption(29), "20 sayfa");
assert.equal(pageEdgeJuzCaption(30), "23 sayfa · 37 sure");

const reference = AYAHS_BY_JUZ.get(30);
assert.equal(reference.length, 564);
const { pages, surahs } = lastJuz;
assert.equal(pages.length, 23);
assert.equal(surahs.length, 37);
assert.deepEqual(LAST_JUZ_DISPLAY_PAGES, pages.map((entry) => Number(entry.key)));
assert.equal(LAST_JUZ_SURAH_COUNT, surahs.length);
assert.deepEqual(pages.map((entry) => entry.first.page), Array.from({ length: 23 }, (_, i) => 582 + i));
assert.deepEqual(surahs.map((entry) => entry.first.surahNumber), Array.from({ length: 37 }, (_, i) => 78 + i));
assert.equal(new Set([...pages, ...surahs].map((item) => item.key)).size, 60);

for (const [kind, items] of [["page", pages], ["surah", surahs]]) {
  const covered = [];
  items.forEach((entry, i) => {
    const page = i + 582;
    const number = i + 78;
    const group = reference.filter((verse) => kind === "page" ? verse.page === page : verse.surahNumber === number);
    assert.equal(entry.kind, kind);
    assert.equal(entry.first, group[0]);
    assert.equal(entry.last, group.at(-1));
    if (kind === "page") {
      assert.equal(entry.key, String(i + 1));
      assert.equal(lastJuz.juzPage(entry.first), i + 1);
      assert.equal(lastJuz.juzPage(entry.last), i + 1);
      assert.deepEqual(
        lastJuz.surahsOnPage(page).map((surah) => surah.first.surahNumber),
        [...new Set(group.map((verse) => verse.surahNumber))],
        "The surah shortcuts must match every surah on Mushaf page " + page,
      );
    } else {
      assert.equal(entry.key, `sure-${number}`);
      assert.equal(entry.first.ayahNumber, 1);
      assert.equal(entry.last.ayahNumber, SURAHS[number - 1].totalAyahs);
      for (const verse of [entry.first, entry.last]) {
        assert.equal(lastJuz.edgeSummary(kind, verse), `${verse.page - 581}. sayfa`);
      }
    }
    covered.push(...group.map((verse) => verse.id));
  });
  assert.deepEqual(covered, reference.map((verse) => verse.id));
}
assert.equal(lastJuz.edgeLocation("surah", surahs[0].first), "1. sayfa · Mushaf 582");
assert.equal(lastJuz.edgeLocation("surah", surahs[0].last), "2. sayfa · Mushaf 583");
assert.equal(lastJuz.edgeLocation("page", pages[0].first), "Nebe · 1. ayet · Sure başı");
assert.equal(lastJuz.edgeLocation("page", pages[1].first), "Nebe · 31. ayet");
assert.equal(pages[1].last.id, "79:16");
assert.deepEqual(lastJuz.surahsOnPage(581), []);
assert.deepEqual(lastJuz.surahsOnPage(604).map((entry) => entry.key), ["sure-112", "sure-113", "sure-114"]);
assert.deepEqual(lastJuz.surahsOnPage(605), []);
assert.equal(pages[22].first.id, "112:1");
assert.equal(pages[22].last.id, "114:6");
assert.match(lastJuz.edgeLocation("page", pages[22].last), /Sure sonu$/);
console.log("30th juz: all 564 verses, 23 pages and 37 surahs in Mushaf order passed.");
