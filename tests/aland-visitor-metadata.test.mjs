import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const reviewed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
const select = (data, id) => data.facilities.find(facility => facility.id === "ax-" + id).sections[0];
const ids = ["mariebad", "alands-idrottscenter", "folkhalsans-allaktivitetshus", "havsvidden-poolhus"];
const refresh = snapshot => refreshNordicCatalogue(snapshot, {
  reviewedSeed: reviewed, now: new Date("2026-12-11T05:07:00Z"),
  download: async () => { throw new Error("simulated official source outage"); }, report: () => {},
});

test("Åland reviewed visitor facts publish on an existing snapshot without touching hours, pool inventory or booking gates", async () => {
  const snapshot = structuredClone(reviewed);
  for (const id of ids) {
    const section = select(snapshot, id);
    section.visit.notes = ["Latest local visitor note"];
    delete section.sources.visit;
  }
  select(snapshot, ids[1]).amenities.classes = { available: null };
  const candidate = await refresh(snapshot);
  assert.deepEqual(candidate.facilities.map(({ id }) => id), snapshot.facilities.map(({ id }) => id));
  for (const id of ids) {
    const previous = select(snapshot, id);
    const updated = select(candidate, id);
    for (const field of ["id", "hours", "exceptions", "pools", "reservationOnly", "notices", "closure", "admission", "booking", "photos"]) {
      assert.deepEqual(updated[field], previous[field]);
    }
    assert.deepEqual(updated.sources.hours, previous.sources.hours);
    assert.deepEqual(updated.sources.accessibility, previous.sources.accessibility);
    assert.ok(updated.visit.notes.includes("Latest local visitor note"));
  }
  assert.match(select(candidate, ids[0]).visit.notes.join(" "), /bokningsbar lyft vid motionsbassängen/u);
  assert.match(select(candidate, ids[1]).visit.notes.join(" "), /Barnbassängen har en vattenrutschkana/u);
  assert.match(select(candidate, ids[0]).visit.notes.join(" "), /reparationsmeddelande gäller.*små omklädningsrummen/u);
  assert.match(select(candidate, ids[0]).visit.notes.join(" "), /separat bokningsbara relaxavdelningen.*ångbastu/u);
  assert.ok(select(candidate, ids[0]).visit.links.some(link => link.url.endsWith("/rekreationsbad-och-bassanger")));
  assert.match(select(candidate, ids[1]).visit.notes.join(" "), /Morgonsim tisdag och fredag.*ingen förhandsbokning/u);
  assert.equal(select(candidate, ids[1]).visit.links.filter(link =>
    new URL(link.url).hostname === "finstrom.interbookfri.se").length, 2);
  assert.match(select(candidate, ids[0]).visit.notes.at(-1), /tröskelfri.*86 cm.*lång bänk.*Fråga receptionen.*under reparationen/u);
  assert.ok(select(candidate, ids[0]).visit.links.some(link => link.url.endsWith("rapport-mariebad.pdf#page=20")));
  assert.match(select(candidate, ids[1]).visit.notes.at(-1), /ramper med räcken till motions- och terapibassängerna.*framgår inte om ramperna går ner i vattnet/u);
  assert.equal(select(candidate, ids[1]).amenities.classes.available, true);
  assert.equal(select(candidate, ids[1]).amenities.babysim?.available ?? null, null);
  assert.match(select(candidate, ids[2]).visit.notes.join(" "), /inte drop-in-bad/u);
  assert.match(select(candidate, ids[3]).visit.notes.join(" "), /övernattande båtgäster.*samtidigt.*högsäsong.*hotellgäster.*Bekräfta därför tillgången/u);
  assert.deepEqual(await refresh(candidate), candidate);
});

test("Åland older reviewed notes and class information cannot overwrite newer field evidence", async () => {
  const snapshot = structuredClone(reviewed);
  for (const id of ids.slice(0, 2)) {
    const section = select(snapshot, id);
    section.sources.visit.checkedAt = "2026-12-11T05:06:30Z";
    section.visit.notes = ["Newer visitor review"];
  }
  const godby = select(snapshot, ids[1]);
  godby.amenities.classes = { available: false, source: { ...godby.sources.visit } };
  const candidate = await refresh(snapshot);
  for (const id of ids.slice(0, 2)) assert.deepEqual(select(candidate, id).visit, select(snapshot, id).visit);
  assert.deepEqual(select(candidate, ids[1]).amenities.classes, godby.amenities.classes);
});
