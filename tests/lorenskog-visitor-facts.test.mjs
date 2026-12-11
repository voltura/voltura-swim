import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id) => data.facilities.find(facility => facility.id === id);
const ids = ["no-fjellhamar", "no-kjenn-folkebad"];
const now = new Date("2026-12-11T12:00:00Z");
const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now, canStartSource: () => false, report: () => {} });
const section = (data, id) => select(data, id).sections[0];

test("Lørenskog facility facts refresh without certifying public dates, lanes, or access", async () => {
  const snapshot = structuredClone(reviewedSeed);
  for (const id of ids) {
    const old = section(snapshot, id);
    old.pools = [];
    old.amenities.sauna = { available: null };
    delete old.sources.poolMeasurements;
    delete old.sources.visit;
  }
  const candidate = await refresh(snapshot);
  for (const id of ids) {
    const old = section(snapshot, id);
    const updated = section(candidate, id);
    for (const k of ["hours", "holidays", "exceptions", "schedules", "notices", "photos", "admission", "booking", "reservationOnly"]) {
      assert.deepEqual(updated[k], old[k], id + ":" + k);
    }
    assert.equal(updated.amenities.accessible, undefined);
    assert.equal(updated.amenities.divingTower, undefined);
    assert.equal(updated.amenities.cafe, undefined);
    assert.equal(availability(select(candidate, id), now, true, undefined, { date: "2026-12-11", minute: 720 }).kind, "unconfirmed");
  }
  const fjellhamar = section(candidate, ids[0]);
  assert.deepEqual(fjellhamar.pools.map(({length, temperature, lanes}) => ({length, temperature, lanes})), [
    {length: 25, temperature: [27, 27], lanes: 8}, {length: 12, temperature: [29, 29], lanes: undefined},
  ]);
  assert.equal(fjellhamar.amenities.sauna.available, false);
  assert.match(fjellhamar.visit.notes.join(" "), /Åtte faste baner sier ikke hvor mange som er ledige/u);
  const kjenn = section(candidate, ids[1]);
  assert.equal(kjenn.pools[0].length, 25);
  assert.deepEqual(kjenn.pools[0].temperature, [28, 28]);
  assert.equal(kjenn.amenities.sauna.count, 2);
  assert.ok(kjenn.visit.links.some(link => link.url.endsWith("/slik-booker-du-tid/")));
  assert.deepEqual(await refresh(candidate), candidate);
});

test("Lørenskog reviewed measurements do not overwrite newer measurement evidence", async () => {
  const snapshot = structuredClone(reviewedSeed);
  const old = section(snapshot, ids[0]);
  old.sources.poolMeasurements.checkedAt = "2026-12-11T02:11:01.000Z";
  old.pools[0].temperature = [26, 26];
  const candidate = await refresh(snapshot);
  assert.deepEqual(section(candidate, ids[0]).pools, old.pools);
});
