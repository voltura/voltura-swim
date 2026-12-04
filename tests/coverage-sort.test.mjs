import assert from "node:assert/strict";
import test from "node:test";
import { areaAverage, sortCoverageAreas, summarizeCoverage } from "../src/coverage-sort.ts";

test("coverage ranks counties and municipalities by facility averages, with unrated areas last", () => {
  const stockholm = { id: "stockholm-1", municipalityCode: "0180" };
  const facilities = [
    stockholm, stockholm, { id: "stockholm-2", municipalityCode: "0180" },
    { id: "solna", municipalityCode: "0184" }, { id: "lidingo", municipalityCode: "0186" },
    { id: "malmo", municipalityCode: "1280" }, { id: "missing-area" },
  ];
  const ratings = new Map([
    ["stockholm-1", { average: 5, count: 1 }],
    ["stockholm-2", { average: 3, count: 100 }],
    ["solna", { average: 0, count: 0 }],
    ["malmo", { average: 4.5, count: 1 }],
    ["missing-area", { average: 5, count: 1 }],
  ]);
  const { totals, listedCount } = summarizeCoverage(facilities, ratings);
  assert.equal(listedCount, 6);
  assert.equal(totals.get("01").count, 4);
  assert.equal(areaAverage(totals.get("01")), 4);
  assert.equal(areaAverage(totals.get("0180")), 4);
  assert.equal(areaAverage(totals.get("0184")), undefined);
  const counties = [{ code: "01", name: "Stockholms län" }, { code: "12", name: "Skåne län" }, { code: "24", name: "Västerbottens län" }];
  assert.deepEqual(sortCoverageAreas(counties, totals, "count").map(row => row.code), ["01", "12", "24"]);
  assert.deepEqual(sortCoverageAreas(counties, totals, "popular").map(row => row.code), ["12", "01", "24"]);
  const municipalities = [{ code: "0184", name: "Solna" }, { code: "0180", name: "Stockholm" }, { code: "0186", name: "Lidingö" }];
  assert.deepEqual(sortCoverageAreas(municipalities, totals, "popular").map(row => row.code), ["0180", "0186", "0184"]);
});

test("coverage breaks equal ratings and facility counts in Swedish alphabetical order", () => {
  const places = [{ code: "18", name: "Örebro län" }, { code: "03", name: "Uppsala län" }];
  const { totals } = summarizeCoverage([], new Map());
  for (const sort of ["name", "popular", "count"]) {
    assert.deepEqual(sortCoverageAreas(places, totals, sort).map(row => row.code), ["03", "18"]);
  }
  assert.equal(places[0].code, "18");
});
