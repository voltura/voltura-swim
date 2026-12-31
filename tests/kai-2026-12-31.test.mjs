import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { kaiHoursUrl, kaiPoolId, kaiStatusUrl, parseKaiPool } from "../scripts/copenhagen-pool.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

const now = new Date("2026-12-31T02:31:00Z");
const source = {url:kaiHoursUrl, checkedAt:now.toISOString()};
const load = name => readFile(new URL("./fixtures/"+name+".html",import.meta.url),"utf8");
const catalogue = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  return {...snapshot, facilities:snapshot.facilities.filter(f=>f.id===kaiPoolId)};
};
const group = (s,label) => s.hours.find(h=>h.label===label);

test("KAI live maintenance programme applies only to named basins, including dated holiday hours", async()=>{
  const snapshot=await catalogue(), faq=await load("kai-hours-dec31"), status=await load("kai-status-dec31");
  const download=async url=>url===kaiHoursUrl?faq:status;
  const refreshed=await refreshNordicCatalogue(snapshot,{now,download});
  const [lap,warm,wellness]=refreshed.facilities[0].sections;
  const swim=(s,label,date)=>hoursFor(s,group(s,label),date,"dk");
  const today="2026-12-31", friday="2027-01-01", tuesday="2027-01-05", wednesday="2027-01-06", thursday="2027-01-07";
  assert.deepEqual(swim(lap,"Motionsbassin",tuesday),[{start:600,end:1230}]);
  assert.deepEqual(swim(lap,"Læringsbassin",tuesday),[{start:360,end:1230}]);
  assert.deepEqual(swim(lap,"Læringsbassin",thursday),[{start:600,end:1230}]);
  assert.deepEqual(swim(warm,"Kaskadebassin",thursday),[{start:600,end:1230}]);
  for(const name of ["Dalbassin","Onsen-bad"]) assert.deepEqual(swim(warm,name,wednesday),[{start:360,end:600},{start:840,end:1230}]);
  assert.deepEqual(swim(lap,"Motionsbassin",today),[{start:480,end:720}]);
  assert.deepEqual(swim(lap,"Læringsbassin",today),[{start:600,end:720}]);
  assert.deepEqual(swim(warm,"Kaskadebassin",today),[{start:600,end:720}]);
  assert.deepEqual(swim(warm,"Dalbassin",today),[{start:480,end:720}]);
  for(const s of [lap,warm])for(const h of s.hours)assert.deepEqual(hoursFor(s,h,friday,"dk"),[]);
  assert.deepEqual(lap.sources.hoursSupplement,{url:kaiStatusUrl,checkedAt:source.checkedAt});
  assert.equal(wellness.reservationOnly,true);
  assert.deepEqual(wellness.hours,[]);
  assert.deepEqual(wellness.sources.hours,snapshot.facilities[0].sections[2].sources.hours);
  assert.deepEqual(wellness.sources.booking,source);
  for(const s of [lap,warm,wellness]) {
    assert.ok(s.notices.some(n=>n.text==="Vådelevatoren er ude af drift."&&n.from===today&&n.to===today));
    assert.ok(s.notices.some(n=>n.text.startsWith("Der forekommer ventetid på mere end 1 time")));
    assert.equal(s.amenities.accessible?.available,snapshot.facilities[0].sections.find(i=>i.id===s.id).amenities.accessible?.available);
  }
  assert.ok(wellness.notices.some(n=>n.text==="Temperaturen i Isbassinet er for høj."));
  assert.ok(wellness.notices.some(n=>n.text.includes("Terapibassin og Ildbassin mandag kl. 10.00–14.00")));
  assert.ok(lap.notices.every(n=>!n.text.includes("Isbassinet")));
  const repeated=await refreshNordicCatalogue(refreshed,{now,download});
  for(const [i,s] of repeated.facilities[0].sections.entries()){
    const before=refreshed.facilities[0].sections[i];
    assert.deepEqual(s.hours,before.hours);
    assert.deepEqual(s.exceptions,before.exceptions);
    assert.deepEqual(s.notices,before.notices);
  }
});

test("KAI rejects unknown or hidden operational evidence and preserves independent holiday overrides",async()=>{
  const snapshot=await catalogue(),sections=snapshot.facilities[0].sections;
  const faq=await load("kai-hours-dec31"),status=await load("kai-status-dec31");
  for(const changed of [
    status.replace("Vådelevatoren er ude af drift.","Hele svømmehallen er lukket."),
    status.replace("Tirsdag: Motionsbassin","Tirsdag: Ukendt bassin"),
    status.replace("Tirsdag: Motionsbassin kl.06.00-10.00","<span hidden>Tirsdag: Motionsbassin kl.06.00-10.00</span>"),
    status.replace("Papirøen 47","Papirøen 48"),
  ]) assert.throws(()=>parseKaiPool(faq,changed,source,sections));
  assert.throws(()=>parseKaiPool(faq.replace("31.12.2026 kl. 08-12","31.12.2026 Ændret"),status,source,sections));
  const parsed=parseKaiPool(faq,status,source,sections);
  const old=structuredClone(sections);
  for(const {section,hours,exceptions,notices} of parsed) if(hours) Object.assign(old.find(s=>s.id===section.id),{hours,exceptions,notices});
  const learn=old[0].exceptions.find(e=>e.from==="2026-12-31"&&e.label==="Læringsbassin");
  learn.intervals=[{start:660,end:720}];
  assert.throws(()=>parseKaiPool(faq,status,source,old),/Conflicting independently published/);
  const earlier=await refreshNordicCatalogue(snapshot,{now,download:async url=>url===kaiHoursUrl?faq:status});
  const logs=[];
  const failed=await refreshNordicCatalogue(earlier,{now:new Date("2026-12-31T03:01:00Z"),report:m=>logs.push(m),
    download:async url=>url===kaiHoursUrl?faq.replace(/<li[^>]*>31\.12\.2026 kl\. 08-12<\/li>/u,""):status});
  assert.ok(logs.some(m=>m.includes("Missing previously verified KAI holiday hours")));
  assert.deepEqual(failed.facilities,earlier.facilities);
});
