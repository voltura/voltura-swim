import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { egtvedId, egtvedUrl } from "../scripts/egtved-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";
const getSeed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: snapshot.facilities.filter(facility => facility.id === egtvedId) };
};

test("Egtved seed distinguishes pool hours from closing and ticket cutoffs", async () => {
  const snapshot = await getSeed();
  const section = snapshot.facilities[0].sections[0];
  const [swim] = section.hours;
  assert.equal(section.hours.length, 1);
  assert.deepEqual(hoursFor(section, swim, "2026-12-15"), [
    { start: 375, end: 480 }, { start: 900, end: 990 }, { start: 1200, end: 1290 },
  ]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), []);
  assert.deepEqual(hoursFor(section, swim, "2026-12-27"), [{ start: 600, end: 900 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-03"), [{ start: 600, end: 900 }]);
  assert.equal(hoursFor(section, swim, "2027-01-11"), null);
});

test("Changed Egtved posters preserve the last-good hours and their timestamp", async () => {
  const snapshot = await getSeed();
  const before = snapshot.facilities[0].sections[0];
  const html = `<img src="https://egtvedimc.dk/onewebmedia/Sv%C3%B8mmetider%20vinter%202025%20%282%29.png">
    <img src="https://egtvedimc.dk/onewebmedia/%C3%85bningstider%20juleferie.png"><p>Dagsbillet sælges i caféen.</p>`;
  const result = await refreshNordicCatalogue(snapshot, { now: new Date("2026-12-11T12:00:00Z"),
    report: () => {}, fetchImpl: async url => url === egtvedUrl ? new Response(html) :
      new Response("changed bytes", { headers: { "content-type": "image/png" } }) });
  assert.deepEqual(result.facilities[0].sections[0], before);
});
