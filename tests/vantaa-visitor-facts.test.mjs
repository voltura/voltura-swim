import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["fi-hakunilan-uimahalli", "fi-korson-uimahalli", "fi-myyrmaen-uimahalli", "fi-tikkurilan-uimahalli"];
const review = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
review.facilities = review.facilities.filter(f => ids.includes(f.id));
delete review.cardThumbnails;
const byId = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const collect = (snapshot, now = new Date("2026-12-11T12:00:00Z")) => refreshNordicCatalogue(snapshot, { now,
  reviewedSeed:review, canStartSource:() => false, fetchImpl:async () => assert.fail("Visitor reviews must not fetch hours"), report() {} });

function before() {
  const snapshot = structuredClone(review);
  for (const id of ids.slice(0,2)) {
    const s = byId(snapshot,id).sections[0], source = s.sources.visit;
    delete s.sources.visit;
    s.visit.links.pop();
    s.visit.notes = ["Olemassa oleva kävijätieto."];
    for (const key of ["gym","sauna","classes"]) {
      if (s.amenities[key].source?.checkedAt === source.checkedAt) s.amenities[key] = {available:null};
    }
  }
  return snapshot;
}

test("Vantaa notes separate basin access, sauna type and guidance from schedule and generic amenities", async () => {
  const old = before(), fresh = await collect(old);
  const [h,k] = ids.map(id => byId(fresh,id).sections[0]);
  assert.match(h.visit.notes.join(" "),/130 kg:n allasnosturilla.*Henkilökunta auttaa.*Terapia-altaassa on luiska; lastenaltaaseen ei/u);
  assert.match(h.visit.notes.join(" "),/erillinen esteetön pukutila\. Yhteisissä pesutiloissa on kaksi esteetöntä suihkupaikkaa/u);
  assert.doesNotMatch(h.visit.notes.join(" "),/erillinen esteetön pukutila ja pesutila/u);
  assert.match(h.visit.notes.join(" "),/kaksi tavallista saunaa.*11.12.2026.*naisten höyrysauna on poissa käytöstä/u);
  assert.match(k.visit.notes.join(" "),/25 metrin uimataitoa.*Pääaltaaseen ei ole esteetöntä pääsyä/u);
  assert.match(k.visit.notes.join(" "),/suljetaan 31.3.2027/u);
  assert.ok(h.visit.links.some(l => l.url.endsWith("Y9vTALg7C9s")));
  assert.ok(k.visit.links.some(l => l.url.includes("korson-uimahalli-sulkeutuu")));
  assert.equal(h.amenities.classes.available,true);
  assert.equal(h.amenities.gym.available,true);
  for (const id of ids.slice(0,2)) {
    const a=byId(old,id).sections[0],b=byId(fresh,id).sections[0];
    assert.equal(b.amenities.sauna.available,true);
    assert.deepEqual(b.amenities.hotTub,a.amenities.hotTub);
    for(const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","closure","booking"])
      assert.deepEqual(b[key],a[key],id+":"+key);
    assert.deepEqual(b.sources.hours,a.sources.hours);
  }
  for(const id of ids.slice(2)) assert.deepEqual(byId(fresh,id),byId(old,id));
  assert.deepEqual((await collect(fresh)).facilities,fresh.facilities);
});

test("Vantaa same-ID replacements and future proof are untouched", async () => {
  for(const replace of [
    (f,s) => { f.operator = "Other"; s.website = "https://example.test/other/"; },
    (_f,s) => { s.address = "Replaced address"; },
    (_f,s) => { s.pools = [{name:"Pääallas",length:50,kind:"lap"}]; },
    (_f,s) => { s.website += "-new"; },
    (f,_s) => { f.name = "Replacement hall"; }
  ]) {
    const old=before();
    for(const id of ids.slice(0,2)) {
      const f=byId(old,id);
      replace(f,f.sections[0]);
    }
    assert.deepEqual((await collect(old)).facilities,old.facilities);
  }
  const old=before();
  assert.deepEqual((await collect(old,new Date("2026-12-11T08:00:00Z"))).facilities,old.facilities);
});

test("Superseding same-hall visitor and amenity sources remain authoritative", async () => {
  const old=before(), k=byId(old,ids[1]).sections[0];
  k.sources.visit={url:k.website,checkedAt:"2026-12-11T11:00:00Z"};
  k.amenities.sauna={available:false,source:k.sources.visit};
  assert.deepEqual(byId(await collect(old),ids[1]).sections[0],k);
});
