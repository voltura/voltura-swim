import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";
const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id) => data.facilities.find(facility => facility.id === id);
const ids = ["ax-havsvidden-poolhus", "ax-folkhalsans-allaktivitetshus"];
const now = new Date("2026-12-11T12:00:00Z");
const refresh = snapshot => refreshNordicCatalogue(snapshot, { reviewedSeed, now, canStartSource: () => false, report: () => {} });
const get = (data, id) => select(data, id).sections[0];
function baseline() {
  const snapshot = structuredClone(reviewedSeed);
  for (const id of ids) {
    const s = get(snapshot, id);
    delete s.sources.visit;
    s.visit.notes.pop();
    s.visit.notes.unshift("Keep earlier guidance");
    s.visit.links = s.visit.links.filter(link => !/boka-boende|fodelsedagskalas|products\/1/u.test(link.url));
  }
  return snapshot;
}

test("Åland guest and group guidance changes only visitor notes and links", async () => {
  const snapshot = baseline();
  const candidate = await refresh(snapshot);
  for (const id of ids) {
    const a = get(snapshot, id), b = get(candidate, id);
    for (const k of ["hours", "holidays", "exceptions", "pools", "admission", "amenities", "notices", "photos", "reservationOnly", "booking", "closure"]) {
      assert.deepEqual(b[k], a[k], id + ":" + k);
    }
    assert.equal(b.reservationOnly, true);
    assert.ok(a.visit.notes.every(n => b.visit.notes.includes(n)));
    assert.equal(availability(select(candidate, id), now, true, undefined, { date: "2026-12-12", minute: 660 }).kind, "unconfirmed");
  }
  const hotel = get(candidate, ids[0]);
  assert.match(hotel.visit.notes.at(-1), /ingår i boendebokningar när hotellet är öppet.*Kontrollera att poolhuset är öppet/u);
  assert.ok(hotel.visit.links.some(l => l.url.endsWith("/sv/boka-boende")));
  const pool = get(candidate, ids[1]);
  assert.match(pool.visit.notes.at(-1), /separat bokningspaket.*en timme i bassängen och en timme i kalaslokalerna/u);
  assert.ok(pool.visit.links.some(l => l.url === "https://folkhalsan.timeworks.fi/shop/sv/products/1"));
  assert.deepEqual(await refresh(candidate), candidate);
});

test("Åland visitor guidance does not replace newer notes", async () => {
  const snapshot = baseline();
  for (const id of ids) {
    const s = get(snapshot, id);
    s.sources.visit = { url: s.website, checkedAt: "2026-12-11T03:09:10Z" };
  }
  const candidate = await refresh(snapshot);
  for (const id of ids) assert.deepEqual(get(candidate, id).visit, get(snapshot, id).visit);
});
