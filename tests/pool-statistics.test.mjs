import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { geographyForMarket } from "../src/market-geography.ts";
import { poolStatistics, sumCounts, validStatistics } from "../src/pool-statistics.ts";

test("statistics count venues once per confirmed amenity, including mixed evidence", () => {
  const section = available => ({ amenities: { sauna: { available } } });
  const rows = poolStatistics([
    { municipalityCode: "001", sections: [section(false), section(true), { ...section(true), spaSource: "a" }] },
    { municipalityCode: "001", sections: [section(null), section(false)] },
  ]);
  assert.deepEqual(rows["001"], { listedPools: 2, spa: 1, sauna: 1, hotTub: 0 });
  assert.equal(validStatistics(rows, 2), true);
  assert.equal(validStatistics(rows, 1), false);
  rows["001"].spa = 3;
  assert.equal(validStatistics(rows, 2), false);
});

test("every Nordic venue contributes to a known region and the total matches unique IDs", () => {
  for (const market of ["se","ax","dk","is","no","fi"]) {
    const path = market === "se" ? "data" : "pilots/" + market;
    const { facilities } = JSON.parse(readFileSync("public/" + path + "/catalog.v1.json", "utf8"));
    const rows = poolStatistics(facilities);
    const total = new Set(facilities.map(f => f.id)).size;
    assert.ok(validStatistics(rows, total));
    assert.equal(sumCounts(Object.values(rows)).listedPools, total);
    const { municipalities, regions } = geographyForMarket(market);
    for (const code of Object.keys(rows)) {
      const match = municipalities.find(m => m[0] === code);
      assert.ok(regions.some(([id]) => id === match?.[2]), market + code);
    }
  }
});
