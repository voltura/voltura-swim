import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["fi-vesiliikuntakeskus-aaltoalvari", "fi-vaajakosken-uimahalli-wellamo", "fi-vesiliikuntakeskus-kaukavesi"];
const initial = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
const review = { ...initial, facilities: initial.facilities.filter(f => ids.includes(f.id)) };
delete review.cardThumbnails;
const checkedAt = "2026-12-11T01:07:08.557Z";
const now = new Date("2026-12-11T08:00:00Z");
const read = (x, i) => x.facilities.find(f => f.id === ids[i]).sections[0];
const collect = (snapshot, time = now) => refreshNordicCatalogue(snapshot, {now: time, reviewedSeed: review,
  canStartSource: () => false, fetchImpl: async () => assert.fail("Visitor facts must not fetch hours"), report() {} });

const before = () => {
  const s = structuredClone(review);
  for (const [i, id] of ids.entries()) {
    const v = read(s,i);
    delete v.sources.visit;
    v.visit = { notes: ["Existing visitor note."], links: v.visit.links.filter(item => /lipas|creativecommons/u.test(item.url)) };
    v.hours = [{ label: "Existing public swim", kind: "swim", facilityOnly: true, source: { url: v.website, checkedAt },
      week: Array(7).fill([{ start: 600, end: 1000 }]), notes: [] }];
    v.sources.hours = v.hours[0].source;
    for (const [key,x] of Object.entries(v.amenities)) if (x.source?.checkedAt === checkedAt) v.amenities[key] = {available: null};
    assert.equal(v.id,id);
  }
  return s;
};

test("reviewed Finnish visitor notes and sourced amenities add no pools, hours, prices for 2027 or images", async () => {
  const prior = before();
  const after = await collect(prior);
  for (const i of ids.keys()) {
    const old = read(prior,i), added = read(after,i);
    assert.equal(added.sources.visit.checkedAt, checkedAt);
    assert.equal(added.visit.notes.length, 5);
    assert.ok(added.visit.notes.includes("Existing visitor note."));
    for (const key of ["exceptions","holidays","schedules","booking","pools","poolCount","photos","admission"]) assert.deepEqual(added[key],old[key],`${added.id}: ${key}`);
    if (added.id === "fi-vesiliikuntakeskus-kaukavesi") {
      // The reviewed seed now carries the verified 2026-12-12 Kaukavesi
      // timetable (Yleisöuinti + Sisäänpääsy, validFrom 2026-08-10), newer
      // than this fixture's placeholder hours, so refresh adopts exactly
      // those seed hours; the visitor-facts overlay itself adds no hours.
      const seed = read(review, i);
      assert.deepEqual(added.hours, seed.hours, `${added.id}: hours`);
      assert.deepEqual(added.hours.map(h => [h.kind, h.label, h.source.checkedAt]),
        [["swim", "Yleisöuinti", "2026-12-12T22:48:00.000Z"],
         ["entry", "Sisäänpääsy", "2026-12-12T22:48:00.000Z"]]);
      assert.deepEqual(added.sources.hours, seed.sources.hours);
    } else {
      assert.deepEqual(added.hours, old.hours, `${added.id}: hours`);
      assert.deepEqual(added.sources.hours, old.sources.hours);
    }
    assert.deepEqual(added.sources.poolMeasurements,old.sources.poolMeasurements);
    assert.ok(added.visit.links.some(x => x.url.includes("/hinnasto")));
    assert.ok(added.visit.links.some(x => x.url.includes("/uimahallit/") || x.url.endsWith("/allastilat/")));
    assert.ok(!added.visit.notes.some(x => x.includes("2027")));
  }
  assert.match(read(after,0).visit.notes.join(" "), /vastasauna ei ole esteetön/u);
  assert.match(read(after,1).visit.notes.join(" "), /Allasnostintieto koskee monitoimiallasta.*28 °C.*LIPASin tieto on 29 °C/u);
  assert.equal(read(after,1).amenities.cafe.available,true);
  assert.match(read(after,2).visit.notes.join(" "), /30 °C; LIPASin tieto on 28 °C.*jokaisessa altaassa.*7,40 €.*ei kertauintia/u);
});

test("repeat review is idempotent and superseded visitor proof leaves existing data unchanged", async () => {
  const prior = before();
  const first = await collect(prior);
  const again = await collect(first);
  for (const i of ids.keys()) assert.deepEqual(read(again,i),read(first,i));
  const wellamo = read(prior,1);
  wellamo.sources.visit = {url:wellamo.website,checkedAt:now.toISOString()};
  wellamo.amenities.cafe = {available:false,source:wellamo.sources.visit};
  const later = read(await collect(prior),1);
  assert.deepEqual(later.visit,wellamo.visit);
  assert.deepEqual(later.amenities.cafe,wellamo.amenities.cafe);
});
