import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["fi-kumpulan-maauimala", "fi-uimastadion-maauimala", "fi-itakeskuksen-uimahalli"];
const review = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
review.facilities = review.facilities.filter(f => ids.includes(f.id));
delete review.cardThumbnails;
const byId = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const collect = (snapshot, now = new Date("2026-12-11T12:00:00Z")) => refreshNordicCatalogue(snapshot, { now,
  reviewedSeed:review, canStartSource:() => false, fetchImpl:async () => assert.fail("Visitor reviews must not fetch hours"), report() {} });

function before() {
  const snapshot = structuredClone(review);
  for (const id of ids.slice(0,2)) {
    const s = byId(snapshot,id).sections[0];
    delete s.sources.visit;
    s.visit.links = s.visit.links.slice(0,3);
    s.visit.notes = ["Kausikohde. Tarkista kesäkauden aukiolo ennen käyntiä."];
    if(id===ids[0]) for(const key of ["cafe","divingTower"]) delete s.amenities[key];
  }
  return snapshot;
}

test("Outdoor facts retain reviewed details without asserting availability after the renovation", async () => {
  const old=before(), fresh=await collect(old), [k,u]=ids.map(id=>byId(fresh,id).sections[0]);
  assert.match(k.visit.notes.join(" "),/25 metrin pääallas.*kahluuallas.*hyppyallas/u);
  assert.match(k.visit.notes.join(" "),/Lastenaltaaseen ei ole esteetöntä pääsyä/u);
  assert.equal(k.amenities.cafe.available,true);
  assert.equal(k.amenities.divingTower.available,true);
  assert.equal(k.amenities.gym.available,null);
  assert.match(u.visit.notes.join(" "),/50 metrin pääallas.*allashissillä.*Erillistä esteetöntä pukutilaa ei ole/u);
  assert.match(u.visit.notes.join(" "),/tavoite on avata Uimastadion 9\.5\.2027, mutta avauspäivää ei ole vahvistettu/u);
  assert.equal(u.amenities.gym.available,true);
  assert.equal(u.amenities.cafe.available,true);
  for (const id of ids.slice(0,2)) {
    const a=byId(old,id).sections[0], b=byId(fresh,id).sections[0];
    for(const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","closure","booking"])
      assert.deepEqual(b[key],a[key],id+":"+key);
    assert.deepEqual(b.sources.hours,a.sources.hours);
    assert.ok(b.visit.links.some(l=>l.url===b.sources.visit.url));
  }
  assert.deepEqual(byId(fresh,ids[2]),byId(old,ids[2]));
  assert.deepEqual((await collect(fresh)).facilities,fresh.facilities);
});

test("Replacement identities, pre-evidence runs and superseding reviews preserve existing data", async () => {
  for(const replace of [
    (f,s) => { f.operator = "Other"; s.website = "https://example.test/other/"; },
    (_f,s) => { s.address = "Replaced address"; },
    (_f,s) => { s.pools = [{name:"Pääallas",length:10,kind:"lap"}]; }
  ]) {
    const old=before();
    for(const id of ids.slice(0,2)) {
      const f=byId(old,id);
      replace(f,f.sections[0]);
    }
    assert.deepEqual((await collect(old)).facilities,old.facilities);
  }
  const old=before();
  assert.deepEqual((await collect(old,new Date("2026-12-11T09:00:00Z"))).facilities,old.facilities);
  const k=byId(old,ids[0]).sections[0], src=byId(review,ids[0]).sections[0].sources.visit;
  k.website=src.url;
  assert.equal(byId(await collect(old),ids[0]).sections[0].amenities.cafe.available,true);
  k.sources.visit={url:src.url,checkedAt:"2026-12-11T11:00:00Z"};
  k.amenities.cafe={available:false,source:k.sources.visit};
  const fresh=byId(await collect(old),ids[0]).sections[0];
  assert.deepEqual(fresh.visit,k.visit);
  assert.deepEqual(fresh.amenities.cafe,k.amenities.cafe);
});
