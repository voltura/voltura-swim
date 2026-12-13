import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const seed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id) => data.facilities.find(f => f.id === "ax-" + id).sections[0];
const hire = ["karingsund-resort", "folkhalsans-allaktivitetshus"];
const refresh = (data, date = "2026-12-13") => refreshNordicCatalogue(data, {
  reviewedSeed: seed, now: new Date(date), report: () => {},
  download: async () => { throw new Error("offline"); },
});

function baseline() {
  const prior = structuredClone(seed);
  for (const id of hire) delete select(prior, id).admission;
  delete select(prior, "mariebad").amenities.babysim;
  const site = select(prior, "eckero-camping-stugor");
  site.amenities.accessible = { available: null };
  delete site.sources.visit;
  site.visit.notes = site.visit.notes.filter(note => !/servicehus|bokningspass/.test(note));
  site.visit.links.pop();
  return prior;
}

test("Åland private hire and facility filters reach the existing catalogue once, preserving access and closures", async () => {
  const prior = baseline();
  const result = await refresh(prior);
  for (const id of hire) {
    const section = select(result, id);
    assert.deepEqual(section.admission, select(seed, id).admission);
    assert.equal(section.reservationOnly, true);
    assert.deepEqual(section.hours, select(prior, id).hours);
  }
  assert.equal(select(result, "mariebad").amenities.babysim.available, true);
  assert.deepEqual(select(result, "mariebad").notices, select(prior, "mariebad").notices);
  const site = select(result, "eckero-camping-stugor");
  assert.equal(site.amenities.accessible.available, true);
  assert.match(site.visit.notes.join(" "), /servicehus.*dagsbesök/);
  assert.match(site.visit.notes.join(" "), /bokningspass 12.00.*21.00–23.00/);
  assert.deepEqual(await refresh(result), result);
});

test("Åland review skips future evidence, different sites and existing decisions", async () => {
  const prior = baseline();
  for (const data of [await refresh(prior, "2026-12-12"), await refresh({
    ...prior, facilities: prior.facilities.map(f => ({ ...f, operator: "Replacement" })),
  })]) {
    for (const id of hire) assert.equal(select(data, id).admission, undefined);
    assert.equal(select(data, "mariebad").amenities.babysim, undefined);
    assert.equal(select(data, "eckero-camping-stugor").amenities.accessible.available, null);
  }
  const m = select(prior, "mariebad");
  m.amenities.babysim = { available: false, source: m.sources.facts };
  select(prior, hire[0]).admission = select(seed, hire[0]).admission.slice(0, 1).map(a => ({ ...a, prices: ["Ny taxa 400 €"] }));
  const result = await refresh(prior);
  assert.equal(select(result, "mariebad").amenities.babysim.available, false);
  assert.deepEqual(select(result, hire[0]).admission, select(prior, hire[0]).admission);
});
