import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { auditDanishFilters } from "../scripts/danish-filter-audit.mjs";
import { copenhagenPoolFilterSource } from "../scripts/copenhagen-pool-filters.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const now = new Date("2026-12-11T18:00:00Z");
const seed = catalogue.facilities.find(facility => facility.id === "dk-oerestad-svoemmehal");
const snapshot = facility => ({ ...catalogue, cardThumbnails: undefined, facilities: [facility] });
const website = seed.sections[0].website;
const page = `<!doctype html><html><head><link rel="canonical" href="${website}"></head><body><main>
  <h1>Ørestad Svømmehal</h1>
  <table><tr><th>Bassin</th><th>Mål</th><th>Dybde</th><th>Temp.</th></tr>
  <tr><td>Varmtvandsbassin (husk tillægsbillets)</td><td>6,15 x 8,4m</td><td>1,2m</td><td>33,9°</td></tr>
  <tr><td>25m bassin med 10 baner</td><td>25 x 21m</td><td>1,1 - 3,5m</td><td>26,7°</td></tr>
  <tr><td>Undervisningsbassin</td><td>10,4 x 12m</td><td>0,7 - 0,9m</td><td>28,5°</td></tr>
  <tr><td>Soppebassin</td><td>4,5 x 9m</td><td>0,4m</td><td>28,5°</td></tr></table>
  <ul><li>Sauna i dame- og herreafdeling</li><li>Adgangsforhold / tilgængelighed ♿︎</li></ul></main></body></html>`;

test("Copenhagen filter collector reads measurements by basin and keeps facts with separate sources", async () => {
  const facility = structuredClone(seed);
  const section = facility.sections[0];
  const independent = { url: "https://example.com/independent-measurement", checkedAt: "2026-12-10T00:00:00Z" };
  section.pools.find(pool => pool.name === "Soppebassin").temperatureSource = independent;
  const refreshed = await refreshNordicCatalogue(snapshot(facility), {
    now, report: assert.fail, download: async url => { assert.equal(url, website); return page; },
  });
  const result = refreshed.facilities[0].sections[0];
  assert.deepEqual(result.pools.find(pool => pool.name === "Motionsbassin").temperature, [26.7, 26.7]);
  assert.deepEqual(result.pools.find(pool => pool.name === "Soppebassin").temperatureSource, independent);
  assert.equal(result.amenities.accessible, undefined);
  assert.deepEqual(result.hours, section.hours);
  const { totals } = auditDanishFilters(refreshed, now, now.toISOString());
  for (const key of ["length", "temperature", "sauna"]) assert.equal(totals[key].refreshed, 1, key);
});

test("Copenhagen filter collector rejects a changed basin or a different municipality", async () => {
  const messages = [];
  const refreshed = await refreshNordicCatalogue(snapshot(seed), {
    now, report: message => messages.push(message), download: async () => page.replace("6,15 x 8,4m", "7 x 8,4m"),
  });
  assert.deepEqual(refreshed.facilities, [seed]);
  assert.ok(messages.some(text => text.includes(website) && text.includes("basin names or lengths need review")));
  assert.equal(copenhagenPoolFilterSource("dk", { ...seed, municipalityCode: "159" }, seed.sections[0]), undefined);
});
