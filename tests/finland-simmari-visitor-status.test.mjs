import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

const id = "fi-uimahalli-simmari";
const input = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const reviewedSeed={...input,facilities:input.facilities.filter(f=>f.id===id)};
delete reviewedSeed.cardThumbnails;
const checkedAt="2026-12-11T04:11:00.000Z";
const at=new Date(checkedAt);
const section=x=>x.facilities[0].sections[0];
function previous() {
  const snapshot=structuredClone(reviewedSeed), s=section(snapshot);
  delete s.sources.visit;
  s.visit.notes=["Aiempi käyntitieto."];
  s.visit.links=s.visit.links.filter(x=>x.url!==reviewedSeed.facilities[0].sections[0].sources.visit.url &&
    !x.url.includes("simmarin-peruskorjaus"));
  return snapshot;
}
const refresh=snapshot=>refreshNordicCatalogue(snapshot,{ now:at,reviewedSeed,report(){},
  fetchImpl:async url=>assert.fail("Simmari visit facts must not fetch public swimming hours: "+url) });

test("Simmari adds date-scoped renovation context without a machine-readable closure or reopening",async()=>{
  const before=previous(), after=await refresh(before), old=section(before), s=section(after);
  assert.equal(s.sources.visit.checkedAt,checkedAt);
  assert.equal(s.visit.notes.length,5); // +1 kassa/group seed note 2026-12-12 (worker-i)
  assert.ok(s.visit.notes.includes("Aiempi käyntitieto."));
  assert.match(s.visit.notes.join(" "),/11\.12\.2026.*allasosasto on suljettu.*suunnittelee avaamista syyskaudella 2027.*tarkkaa avaamispäivää ei ole ilmoitettu.*Kuntosali.*avainkortilla/u);
  for (const word of ["aukioloajat","simmarin-peruskorjaus-aloitetaan-kesalla-2026"]) {
    assert.ok(s.visit.links.some(x=>x.url.includes(word)));
  }
  for(const key of ["hours","schedules","closure","notices","exceptions","pools","booking","photos","admission","amenities"]) {
    assert.deepEqual(s[key],old[key],key);
  }
  assert.deepEqual(s.sources.hours,old.sources.hours);
  assert.deepEqual(s.sources.status,old.sources.status); // closure status seeded 2026-12-12 (worker-i)
  for(const date of ["2026-12-11","2027-01-02","2027-06-10"]) {
    const status=x=>availability(x.facilities[0],at,true,undefined,{date,minute:900});
    assert.equal(status(after).kind,"unconfirmed");
    assert.deepEqual(status(after),status(before));
  }
  assert.deepEqual(section(await refresh(after)),s);
});

test("a newer reviewed Simmari visitor notice is not overwritten by the dated renovation note",async()=>{
  const before=previous(), s=section(before);
  s.sources.visit={url:s.website,checkedAt:"2026-12-12T10:00:00Z"};
  s.visit.notes=["Uudempi käyttötieto."];
  const after=section(await refresh(before));
  assert.deepEqual(after.visit,s.visit);
  assert.deepEqual(after.sources.visit,s.sources.visit);
});
