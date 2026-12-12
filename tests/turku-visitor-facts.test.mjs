import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const ids = ["fi-kupittaan-uimala", "fi-petreliuksen-uimahalli", "fi-samppalinnan-maauimala", "fi-impivaaran-uimahalli"];
const review = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
review.facilities = review.facilities.filter(f => ids.includes(f.id));
delete review.cardThumbnails;
const byId = (catalogue, id) => catalogue.facilities.find(f => f.id === id);
const collect = (snapshot, now = new Date("2026-12-11T12:00:00Z")) => refreshNordicCatalogue(snapshot, { now,
  reviewedSeed:review, canStartSource:() => false, fetchImpl:async () => assert.fail("Visitor reviews must not fetch hours"), report() {} });

function before() {
  const snapshot = structuredClone(review);
  for (const id of ids.slice(0,3)) {
    const s = byId(snapshot,id).sections[0];
    delete s.sources.visit;
    s.visit.links = s.visit.links.slice(0,3);
    s.visit.notes = s.visit.notes.slice(0,1);
    if(id===ids[1]) s.amenities.sauna = {available:null};
  }
  return snapshot;
}

test("Turku stable sauna filter and scoped seasonal notes preserve planner, covers, and price", async () => {
  const old=before(), fresh=await collect(old), [k,p,s]=ids.map(id=>byId(fresh,id).sections[0]);
  assert.match(k.visit.notes.join(" "),/tavoittelee vähintään 27 °C:n.*ei ole mitattu/u);
  assert.match(k.visit.notes.join(" "),/Isossa 14 metrin liukumäessä.*5 vuotta/u);
  assert.equal(p.amenities.sauna.available,true);
  assert.equal(p.amenities.classes.available,false); // vesijumpat suspended until further notice (official Turku page)
  assert.match(p.visit.notes.join(" "),/pääsee ulko-ovesta vain kuntosalille.*ei silloin pääse/u);
  assert.match(s.visit.notes.join(" "),/Erillinen tilavaraus ei ole yleisöuinnin varaus/u);
  for (const id of ids.slice(0,3)) {
    const a=byId(old,id).sections[0], b=byId(fresh,id).sections[0];
    for(const key of ["hours","holidays","exceptions","schedules","pools","poolCount","photos","admission","environment","closure","booking"])
      assert.deepEqual(b[key],a[key],id+":"+key);
    assert.deepEqual(b.sources.hours,a.sources.hours);
    if(id!==ids[1])assert.deepEqual(b.amenities,a.amenities);
    assert.ok(b.visit.links.some(l=>l.url===b.sources.visit.url));
    assert.ok(b.visit.links.some(l=>l.url.endsWith("/liikuntapalveluiden-hinnasto")));
  }
  assert.deepEqual(byId(fresh,ids[3]),byId(old,ids[3]));
  assert.deepEqual((await collect(fresh)).facilities,fresh.facilities);
});

test("Replacement identities, pre-evidence runs and superseding reviews preserve existing data", async () => {
  for(const replace of [
    (f,s) => { f.operator = "Other"; s.website = "https://example.test/other/"; },
    (_f,s) => { s.address = "Replaced address"; },
    (_f,s) => { s.pools = [{name:"Pääallas",length:10,kind:"lap"}]; }
  ]) {
    const old=before();
    for(const id of ids.slice(0,3)) {
      const f=byId(old,id);
      replace(f,f.sections[0]);
    }
    assert.deepEqual((await collect(old)).facilities,old.facilities);
  }
  const old=before();
  assert.deepEqual((await collect(old,new Date("2026-12-11T09:00:00Z"))).facilities,old.facilities);
  const p=byId(old,ids[1]).sections[0], src=byId(review,ids[1]).sections[0].sources.visit;
  p.sources.visit={url:src.url,checkedAt:"2026-12-11T11:00:00Z"};
  p.amenities.sauna={available:false,source:p.sources.visit};
  const fresh=byId(await collect(old),ids[1]).sections[0];
  assert.deepEqual(fresh.visit,p.visit);
  assert.deepEqual(fresh.amenities.sauna,p.amenities.sauna);
});
