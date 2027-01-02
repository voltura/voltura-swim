import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {applySaunatemppeliLocation,correctedSaunatemppeliSection} from "../scripts/finnish-places.mjs";
import {finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const now="2027-01-02T13:00:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url))).facilities.find(f=>f.id==="fi-saunatemppeli-tampere");
const entry={facility:seed,section:seed.sections[0]};
function prior(){
  const f=structuredClone(seed),s=f.sections[0];f.operator="";delete s.address;s.location=[61.51546,23.78524];
  s.sources.facts={url:"https://www.saunatemppeli.fi/",checkedAt:"2026-12-07T17:43:22.149Z"};
  return f;
}
test("retained Saunatemppeli routes customers to the current shared Kaupinoja entrance, not old Rauhaniemi",()=>{
  const f=prior(),s=f.sections[0],old=structuredClone(s);
  assert.equal(applySaunatemppeliLocation(f,s,entry,"2027-01-02T11:41:55.447Z"),false);
  assert.equal(applySaunatemppeliLocation(f,s,entry,now),true);
  assert.equal(f.operator,"Saunatemppeli");assert.equal(correctedSaunatemppeliSection(s),true);
  assert.deepEqual(s,{...old,address:"Kaupinpuistonkatu 1A, 33500 Tampere",location:[61.51525,23.80443],
    sources:{...old.sources,location:{url:"https://www.saunatemppeli.fi/",checkedAt:"2027-01-02T11:41:55.448Z"}}});
  assert.equal(applySaunatemppeliLocation(f,s,entry,now),false);
  assert.ok(finnishTicketPages("fi",f,now,true).some(p=>p.url==="https://talviuimarit.fi/koko-hinnasto/"));
  const forged=structuredClone(f);forged.sections[0].location=[61.51546,23.78524];
  assert.equal(finnishTicketPages("fi",forged,now,true).some(p=>p.url==="https://talviuimarit.fi/koko-hinnasto/"),false);
});
test("independently reviewed alternate venue/address/location and later evidence remain untouched",()=>{
  for(const mutation of [f=>{f.operator="another";},f=>{f.sections[0].address="another";},f=>{f.sections[0].location=[61,23];},f=>{f.sections[0].sources.location={url:"https://example.org",checkedAt:now};},f=>{f.sections[0].sources.facts.checkedAt=now;},f=>{f.sections[0].pools.push({name:"another"});}]){
    const f=prior();mutation(f);const old=structuredClone(f);assert.equal(applySaunatemppeliLocation(f,f.sections[0],entry,now),false);assert.deepEqual(f,old);
  }
});
