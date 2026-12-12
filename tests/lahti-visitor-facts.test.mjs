import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["fi-lahden-uimahalli", "fi-kivimaan-uimahalli", "fi-nastolan-uimahalli", "fi-saksalan-uimahalli", "fi-pajulahden-uimahalli"];
const review = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
review.facilities = review.facilities.filter(f => ids.includes(f.id));
delete review.cardThumbnails;
const byId = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const collect = (snapshot, now = new Date("2026-12-11T12:00:00Z")) => refreshNordicCatalogue(snapshot, { now,
  reviewedSeed:review, canStartSource:() => false, fetchImpl:async () => assert.fail("Visitor reviews must not fetch hours"), report() {} });

function before() {
  const snapshot = structuredClone(review);
  for (const id of ids.slice(0,4)) {
    const s = byId(snapshot,id).sections[0], source = s.sources.visit;
    delete s.sources.visit;
    s.visit.links = s.visit.links.slice(0,-2);
    s.visit.notes = ["Olemassa oleva kävijätieto."];
    for (const key of ["hotTub","sauna"]) {
      if (s.amenities[key].source?.url === source.url) s.amenities[key] = {available:null};
    }
  }
  return snapshot;
}

test("Lahti visitor notes and exact venue links preserve holiday, pool, photo and admission data", async () => {
  const old = before(), fresh = await collect(old);
  for (const id of ids.slice(0,4)) {
    const a = byId(old,id).sections[0], b = byId(fresh,id).sections[0];
    for (const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","closure","booking"])
      assert.deepEqual(b[key], a[key], id+":"+key);
    assert.deepEqual(b.sources.hours,a.sources.hours);
    assert.equal(b.visit.notes.length,4); // existing note preserved + 3 reviewed
    assert.ok(b.visit.links.some(l => l.url === b.sources.visit.url));
    assert.ok(b.visit.links.some(l => l.url.includes("/kuntosalit/")));
  }
  const [lahden,kivimaan,nastolan,saksalan] = ids.map(id => byId(fresh,id).sections[0]);
  assert.equal(lahden.amenities.hotTub.available,true);
  assert.match(lahden.visit.notes.join(" "),/32 °C:n poreallas/u);
  for (const s of [kivimaan,nastolan]) {
    assert.match(s.visit.notes.join(" "),/kaksi esteetöntä pukuhuonetta/u);
    assert.equal(s.amenities.hotTub.available,null);
    // Newer reviewed accessible proof (2026-12-12, invapukuhuoneet +
    // invapysäköinti) is preserved, not clobbered by the older visit review.
    assert.equal(s.amenities.accessible.available,true);
    assert.deepEqual(s.amenities.accessible.source,{url:s.sources.visit.url,checkedAt:"2026-12-12"});
  }
  assert.equal(nastolan.amenities.sauna.available,true);
  assert.equal(saksalan.amenities.sauna.available,true);
  assert.deepEqual(byId(fresh,ids[4]),byId(old,ids[4]));
  assert.deepEqual((await collect(fresh)).facilities,fresh.facilities);
});

test("same-ID Lahti replacements and future reviews do not receive narrow facts", async () => {
  for (const replace of [
    (f,s) => { f.operator = "Other"; s.website = "https://example.test/other/"; },
    (_f,s) => { s.address = "New address"; },
    (_f,s) => { s.pools = [{name:"Pääallas",length:50,kind:"lap"}]; },
    (_f,s) => { s.website += "different-uimahalli/"; },
    (f,_s) => { f.name = "Different official hall"; }
  ]) {
    const old = before();
    for (const id of ids.slice(0,4)) {
      const f = byId(old,id);
      replace(f,f.sections[0]);
    }
    assert.deepEqual((await collect(old)).facilities,old.facilities);
  }
  const old = before();
  assert.deepEqual((await collect(old,new Date("2026-12-11T08:00:00Z"))).facilities,old.facilities);
});

test("exact city venue URL works, but newer visitor and amenity sources take precedence", async () => {
  const old = before(), lahden = byId(old,ids[0]).sections[0], nastolan = byId(old,ids[2]).sections[0];
  lahden.website = byId(review,ids[0]).sections[0].sources.visit.url;
  nastolan.sources.visit = {url:byId(review,ids[2]).sections[0].sources.visit.url, checkedAt:"2026-12-11T11:00:00Z"};
  nastolan.amenities.sauna = {available:false,source:nastolan.sources.visit};
  const fresh = await collect(old);
  assert.equal(byId(fresh,ids[0]).sections[0].amenities.hotTub.available,true);
  assert.deepEqual(byId(fresh,ids[2]).sections[0],nastolan);
});

test("reviewed Kylmävesiallas dual-accepts old and new basin inventories, other extras fail closed", async () => {
  // Pre-reseed snapshot: Kivimaa/Nastola without the measured cold pool
  // still receive the reviewed visitor notes.
  const old = before();
  for (const id of ["fi-kivimaan-uimahalli","fi-nastolan-uimahalli"]) {
    const s = byId(old,id).sections[0];
    s.pools = s.pools.filter(pool => pool.name !== "Kylmävesiallas");
    assert.equal(s.pools.length,2);
  }
  const fresh = await collect(old);
  for (const id of ["fi-kivimaan-uimahalli","fi-nastolan-uimahalli"])
    assert.equal(byId(fresh,id).sections[0].visit.notes.length,4,id);
  // An unreviewed extra basin is a different inventory: nothing applies.
  const wrong = before();
  byId(wrong,ids[0]).sections[0].pools.push({name:"Kylmävesiallas",temperature:[9,9]});
  const rejected = await collect(wrong);
  assert.equal(byId(rejected,ids[0]).sections[0].visit.notes.length,1);
  assert.equal(byId(rejected,ids[0]).sections[0].amenities.hotTub.available,null);
});
