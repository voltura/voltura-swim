import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["no-langhusbadet", "no-sofiemyrhallen", "no-krakstad-svommehall"];
const reviewedSeed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const sibling = "no-drag-svommebasseng";
reviewedSeed.facilities = reviewedSeed.facilities.filter(f => [...ids,sibling].includes(f.id));
delete reviewedSeed.cardThumbnails;
applyReviewedPhotos(reviewedSeed.facilities);
const byId = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const collect = (snapshot, now = new Date("2026-12-11T10:20:00Z")) => refreshNordicCatalogue(snapshot, { now,
  reviewedSeed, canStartSource:() => false, fetchImpl:async () => assert.fail("Reviewed metadata must not require source reads"), report() {} });

function before() {
  const snapshot = structuredClone(reviewedSeed);
  for (const id of ids) {
    const s = byId(snapshot,id).sections[0];
    delete s.sources.visit;
    s.visit.links = s.visit.links.slice(0,1);
    s.visit.notes = ["Eldre lokal besøksmerknad."];
    for (const key of ["sauna","gym"]) s.amenities[key] = {available:null};
  }
  return snapshot;
}

test("Three Nordre Follo reviews add visitor details but do not claim new swim windows or lengths for Planner", async () => {
  const old=before(), fresh=await collect(old), [l,s,k]=ids.map(id=>byId(fresh,id).sections[0]);
  assert.match(l.visit.notes.join(" "), /25 × 21 m.*28 °C.*ikke en garanti om ledig bane/u);
  assert.match(l.visit.notes.join(" "), /HC-parkering.*HC-bevis.*bommen/u);
  assert.match(s.visit.notes.join(" "), /0,90–3,20 m.*0,75 m.*minst 32 °C.*ulike temperaturer/u);
  assert.match(s.visit.notes.join(" "), /egne garderober.*Bassengheis er ikke bekreftet/u);
  assert.match(k.visit.notes.join(" "), /12,5 × 8,5 m.*ca. 12.45.*ikke oppgitt noen egen frist/u);
  assert.match(k.visit.notes.join(" "), /bare Vipps.*udaterte folkebadsiden oppgir andre priser/u);
  assert.equal(l.amenities.sauna.available,true);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.gym.available,true);
  assert.equal(k.amenities.sauna.available,null);
  assert.equal(l.visit.links.filter(item=>item.url.includes("imageshop.no")).length,3);
  assert.equal(s.visit.links.some(item=>item.url.includes("imageshop.no")),false);
  for (const id of ids) {
    const a=byId(old,id).sections[0], b=byId(fresh,id).sections[0];
    assert.ok(b.visit.notes.includes(a.visit.notes[0]));
    assert.ok(a.visit.links.every(link=>b.visit.links.some(item=>item.url===link.url)));
    for(const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","notices","booking"])
      assert.deepEqual(b[key],a[key],id+":"+key);
    assert.deepEqual(b.sources.hours,a.sources.hours);
  }
  assert.deepEqual(byId(fresh,sibling),byId(old,sibling));
  assert.deepEqual((await collect(fresh)).facilities,fresh.facilities);
});

test("Wrong identity, future stamp and superseding reviews preserve last-good fields", async () => {
  for (const alter of [
    (f,_s) => {f.operator="Other";},
    (_f,s) => {s.address="Other address";},
    (_f,s) => {s.website="https://example.test/other/";}
  ]) {
    const old=before();
    for(const id of ids) {
      const f=byId(old,id);
      alter(f,f.sections[0]);
    }
    assert.deepEqual((await collect(old)).facilities,old.facilities);
  }
  const old=before();
  assert.deepEqual((await collect(old,new Date("2026-12-11T09:00:00Z"))).facilities,old.facilities);
  const l=byId(old,ids[0]).sections[0];
  l.website="https://www.nordrefollo.kommune.no/langhusbad";
  assert.equal(byId(await collect(old),ids[0]).sections[0].amenities.sauna.available,true);
  l.sources.visit={url:l.website,checkedAt:"2026-12-11T10:19:00Z"};
  l.amenities.sauna={available:false,source:l.sources.visit};
  const collected=byId(await collect(old),ids[0]).sections[0];
  assert.deepEqual(collected.visit,l.visit);
  assert.deepEqual(collected.amenities.sauna,l.amenities.sauna);
});
