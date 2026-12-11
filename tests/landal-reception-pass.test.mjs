import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { retireLandalBookingPlaceholder } from "../scripts/landal-reception-pass.mjs";
import { publicLapLengths } from "../src/model.ts";

const reviewed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const all = ["dk-landal-sohojlandet", "dk-landal-ronbjerg", "dk-landal-seawest"];
const candidates = reviewed.facilities.filter(a => all.includes(a.id));
const section = (catalog, id) => catalog.facilities.find(a => a.id === id).sections[0];
const visible = fields => fields.filter(([k]) => ["hours", "holidays", "exceptions", "reservationOnly", "photos", "admission", "notices", "schedules", "location"].includes(k));
const primary = sec => sec.sources.visit.url;
const extra = { title: "Existing real reservation", url: "https://example.com/retained-booking" };
const mock = () => {
  const snapshot = structuredClone({ ...reviewed, facilities: candidates, cardThumbnails: undefined });
  for (const id of all) {
    const s = section(snapshot, id);
    s.booking = [{ title: "Book billetter", url: s.sources.visit.url }, extra];
    s.visit = { notes: ["Dagsbesøg er muligt. Tjek ledige billetter og adgang før afgang.", "Other verified note"],
      links: [{ title: "Se åbningstider og adgang", url: primary(s) }] };
    delete s.sources.booking;
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    s.pools = [];
    s.amenities = { sauna: { available: null }, hotTub: { available: null }, gym: { available: null }, classes: { available: null } };
  }
  return snapshot;
};
const refresh = snapshot => refreshNordicCatalogue(snapshot, { now: new Date("2026-12-11T04:20:00Z"),
  reviewedSeed: { ...reviewed, facilities: candidates, cardThumbnails: undefined },
  canStartSource: () => false, fetchImpl: async () => { throw Error("Unexpected network fetch"); }, report() {},
});

test("Landal replay adds verified day-visitor notes and pool facts, without claiming public windows, lap access or reservation", async () => {
  const baseline = mock();
  const updated = await refresh(baseline);
  for (const id of all) {
    const old = section(baseline, id), s = section(updated, id);
    assert.deepEqual(s.booking, [extra]);
    assert.deepEqual(visible(Object.entries(s)), visible(Object.entries(old)));
    assert.ok(s.visit.notes.includes("Other verified note"));
    assert.deepEqual(s.visit.links.filter(item => item.url === primary(s)).map(item => item.title), ["Dagsbilletter, reception og adgang"]);
    assert.equal(s.pools.length, 2);
    assert.ok(s.pools.every(pool => pool.kind === "leisure" && pool.lanes === undefined));
    assert.equal(s.amenities.hotTub.available, true);
    assert.equal(s.sources.booking.url, primary(s));
    assert.match(s.sources.poolMeasurements.url, /landal\.dk\/park/u);
    assert.ok(s.visit.links.some(l => l.url.startsWith("https://news.landal.com/landal-")));
  }
  const soho = section(updated, all[0]), ron = section(updated, all[1]), sea = section(updated, all[2]);
  assert.equal(soho.pools.find(p => p.name === "Svømmebassin").length, 25);
  assert.deepEqual(publicLapLengths(updated.facilities.find(f => f.id === all[0])), []);
  assert.match(soho.visit.notes.join(" "), /75 DKK.*1,9 m dybt/u);
  assert.match(ron.visit.notes.join(" "), /75 DKK.*110 DKK.*40 DKK.*særskilt udendørs område/u);
  assert.equal(ron.amenities.cafe.available, true);
  assert.equal(ron.amenities.sauna.available, null);
  const seaNotes = sea.visit.notes.join(" ");
  assert.match(seaNotes, /130 DKK.*0–2 år.*betalende voksen.*40 DKK i depositum.*om det beregnes pr\. gæst eller pr\. armbånd.*søndage er modstridende/u);
  assert.doesNotMatch(seaNotes, /40 DKK i depositum pr\./u);
  assert.match(seaNotes, /til og med 4 år og for børn, der ikke er helt renlige.*spørg receptionen for børn på 5 år/iu);
  assert.ok(sea.visit.links.some(l => l.url === "https://www.landal.dk/park/seawest/praktiske-informationer"));
  for (const s of [soho, ron]) {
    assert.match(s.visit.notes.join(" "), /Børn til og med 2 år har gratis adgang/u);
    assert.doesNotMatch(s.visit.notes.join(" "), /betalende voksen/u);
  }
  assert.equal(sea.amenities.hotTub.count, 3);
  assert.equal(sea.amenities.relaxArea.available, true);
  assert.deepEqual(await refresh(updated), updated);
});

test("Landal booking correction preserves newer, non-placeholder, other-market and out-of-scope evidence", async () => {
  const baseline = mock(), target = section(baseline, all[0]);
  target.sources.booking = { url: "https://example.com/newer", checkedAt: "2026-12-11T04:16:00.000Z" };
  assert.deepEqual(section(await refresh(baseline), all[0]).booking, target.booking);
  for (const kind of ["wrong market", "future", "different title", "other operator", "wrong review source", "absent review note", "different section"]) {
    const source = mock(), f = source.facilities[0], s = f.sections[0], r = structuredClone(section(reviewed, f.id));
    if (kind === "different title") s.booking[0].title = "Genuine booking";
    if (kind === "other operator") f.operator = "Other company";
    if (kind === "different section") s.id = "different";
    if (kind === "wrong review source") r.sources.booking.url = "https://example.com";
    if (kind === "absent review note") r.visit.notes = [];
    const copy = structuredClone(s);
    assert.equal(retireLandalBookingPlaceholder(kind === "wrong market" ? "no" : "dk", f, s, r,
      kind === "future" ? "2026-12-11T04:03:59.000Z" : "2026-12-11T04:20:00.000Z"), false, kind);
    assert.deepEqual(s, copy);
  }
});
