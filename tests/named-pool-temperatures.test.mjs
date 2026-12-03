import assert from "node:assert/strict";
import test from "node:test";
import { refreshNamedPoolLaneCounts, refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

test("lane refresh reads facility capacity separately from reserved lanes", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/simhall", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { prefixes: { "Stora bassängen": "Fyra banor är bokade av våra" } };
  const page = "<main><p>Fyra banor är bokade av våra sex banor.</p></main>";
  refreshNamedPoolLaneCounts(section, undefined, config, page, source);
  assert.equal(section.pools[0].lanes, 6);
  assert.deepEqual(section.pools[0].lanesSource, source);
  assert.equal(section.pools[1].lanes, undefined);

  const prior = structuredClone(section);
  const later = { ...source, checkedAt: "2026-12-03T09:00:00Z" };
  refreshNamedPoolLaneCounts(section, prior, config, undefined, later);
  assert.deepEqual(section, prior);
  refreshNamedPoolLaneCounts(section, prior, config, page.replace("sex banor", "åtta banor"), later);
  assert.equal(section.pools[0].lanes, 8);
  assert.deepEqual(section.pools[0].lanesSource, later);
});

test("an explicit shared water temperature applies to all named basins", () => {
  const section = { pools: [
    { name: "Stora bassängen", kind: "lap" },
    { name: "Barnbassängen", kind: "leisure" },
  ] };
  const source = { url: "https://example.com/utebad", checkedAt: "2026-12-03T08:30:00Z" };
  const config = { allPoolsPrefix: "Vattnet i båda bassängerna håller" };
  refreshNamedPoolTemperatures(section, undefined, config,
    "<main><p>Vattnet i båda bassängerna håller mellan 22 och 27 grader.</p><p>Bastun håller 80 grader.</p></main>", source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[22, 27], [22, 27]]);
  assert.deepEqual(section.pools.map(pool => pool.temperatureSource), [source, source]);
});

test("municipal readings stay with their basin and the correct part of a shared site", () => {
  const config = { heading: "Inomhusbadet", prefixes: { "Undervisningsbassängen": "Undervisningsbassäng," } };
  const pools = [{ name: "Undervisningsbassängen", kind: "teaching" }, { name: "Knattelandet", kind: "leisure" }];
  const source = { url: "https://example.se/simhall", checkedAt: "2026-12-03T08:00:00Z" };
  const html = "<main><h2>Inomhusbadet</h2><h3>Undervisningsbassäng, 32 grader</h3>"
    + "<h2>Utomhusbadet</h2><h3>Undervisningsbassäng, 27 grader</h3></main>";
  const section = { pools };
  refreshNamedPoolTemperatures(section, undefined, config, html, source);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[32, 32], undefined]);
  assert.equal(pools[0].temperature, undefined);
  assert.deepEqual(section.pools[0].temperatureSource, source);
  const outage = { pools };
  const next = { ...source, checkedAt: "2026-12-03T08:30:00Z" };
  refreshNamedPoolTemperatures(outage, section, config, undefined, next);
  assert.deepEqual(outage.pools[0].temperatureSource, source);
  refreshNamedPoolTemperatures(outage, section, config, html.replace("32 grader", "läs mer"), next);
  assert.equal(outage.pools[0].temperature, undefined);
  refreshNamedPoolTemperatures(outage, undefined, config, html.replace("32 grader", "mellan 31 och 33 grader"), next);
  assert.deepEqual(outage.pools[0].temperature, [31, 33]);
});
