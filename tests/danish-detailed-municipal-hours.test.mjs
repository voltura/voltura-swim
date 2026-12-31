import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danishDetailedRoute, parseDanishDetailedHours } from "../scripts/danish-detailed-municipal-hours.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const time=new Date("2026-12-31T00:05:00Z");
const nakskovId="dk-nakskov-svoemmecenter", avedoereId="dk-avedoere-svoemmehal";
const selected=seed.facilities.filter(f=>[nakskovId,avedoereId].includes(f.id));
const html=new Map([
  ["https://nic.lolland.dk/svoemmecenteret",readFileSync(new URL("./fixtures/nakskov-pool-2026-12-30.html",import.meta.url),"utf8")],
  ["https://aic.hvidovre.dk/aabningstider",readFileSync(new URL("./fixtures/avedore-hours-2026-12-30.html",import.meta.url),"utf8")],
]);
const snapshot={...seed,facilities:structuredClone(selected),cardThumbnails:undefined};
const review=nordicTicketReviews.get(nakskovId)[0];
snapshot.facilities.find(f=>f.id===nakskovId).sections[0].admission=[structuredClone(review.previous)];
const run=(input,pages,now)=>refreshNordicCatalogue(input,{reviewedSeed:{...seed,facilities:selected,cardThumbnails:undefined},now,report:()=>{},
  fetchImpl:async address=>{
    if(!pages.has(address))throw Error("unrelated fixture");
    return Object.defineProperty(new Response(pages.get(address),{headers:{"content-type":"text/html"}}),"url",{value:address});
  },
  download:async address=>{if(pages.has(address))return pages.get(address);throw Error("unrelated fixture");},
});

test("Nakskov recovers pool-specific programme, lane counts, and the mandatory first-visit wristband",async()=>{
  const result=await run(snapshot,html,time);
  const f=result.facilities.find(f=>f.id===nakskovId),s=f.sections[0];
  const lap=s.hours.find(h=>h.poolLength===25),warm=s.hours.find(h=>h.poolName==="Varmtvandsbassin");
  const baby=s.hours.find(h=>h.poolName==="Soppebassin");
  assert.deepEqual(hoursFor(s,lap,"2026-12-31","dk"),[]);
  assert.equal(hoursFor(s,lap,"2027-01-02","dk"),null);
  assert.deepEqual(hoursFor(s,lap,"2027-01-05","dk"),[{start:600,end:720},{start:840,end:1080}]);
  assert.deepEqual(hoursFor(s,warm,"2027-01-05","dk"),[{start:840,end:1080}]);
  assert.deepEqual(hoursFor(s,warm,"2027-01-06","dk").map(slot=>[slot.start,slot.end,Boolean(slot.restricted)]),[[360,480,false],[720,810,true],[810,900,true]]);
  assert.deepEqual(hoursFor(s,baby,"2027-01-06","dk").map(slot=>[slot.start,slot.end]),[[360,480]]);
  assert.equal(publicHoursFor(s,lap,"2027-01-05","dk"),null);
  assert.deepEqual(s.schedules[0].windows.filter(w=>w.date==="2027-01-05").map(w=>[w.start,w.end,w.publicLanes]),[[900,990,6],[990,1080,4]]);
  assert.equal(s.pools.length,4);
  assert.equal(s.pools[0].lanes,8);
  assert.equal(s.admission[0].prices[0],"Voksen første besøg 105 kr. inkl. armbånd");
  assert.match(s.admission[0].terms[0],/50 kr\./);
  assert.ok(danishDetailedRoute(f,time).matches(f,s));
  const later=new Date("2027-01-01T10:00:00Z");
  const pages=new Map(html);pages.set(review.url,html.get(review.url).replace("50,- kr.","60,- kr."));
  const failed=await run(result,pages,later);
  const a=failed.facilities.find(x=>x.id===nakskovId).sections[0];
  assert.deepEqual(a.hours,s.hours);assert.deepEqual(a.admission,s.admission);
  assert.equal(failed.facilities.find(x=>x.id===avedoereId).sections[0].sources.hours.checkedAt,later.toISOString());
});

test("Avedøre preserves named pool times and independent ticket-office cutoff",async()=>{
  const result=await run(snapshot,html,time);
  const f=result.facilities.find(f=>f.id===avedoereId),s=f.sections[0];
  const lap=s.hours.find(h=>h.poolLength===25),baby=s.hours.find(h=>h.poolName==="Babybassin");
  const shallow=s.hours.find(h=>h.poolName==="Soppebassin"),entry=s.hours.find(h=>h.kind==="entry");
  assert.equal(s.hours.length,4);
  assert.deepEqual(hoursFor(s,lap,"2026-12-31","dk"),[]);
  assert.equal(hoursFor(s,baby,"2026-12-29","dk"),null);
  assert.deepEqual(hoursFor(s,lap,"2027-01-05","dk").map(v=>[v.start,v.end,Boolean(v.restricted)]),[[390,510,false],[690,755,false],[900,1050,false],[1155,1230,true]]);
  assert.deepEqual(hoursFor(s,shallow,"2027-01-05","dk").map(v=>[v.start,v.end]),[[390,510],[690,755],[900,1155],[1155,1230]]);
  assert.deepEqual(hoursFor(s,baby,"2027-01-04","dk"),[{start:390,end:540},{start:660,end:1050}]);
  assert.deepEqual(hoursFor(s,entry,"2027-01-04","dk"),[{start:390,end:510},{start:660,end:1020}]);
  assert.equal(hoursFor(s,lap,"2027-01-08","dk")[0].note.includes("nogle svømmebaner"),true);
  assert.equal(publicHoursFor(s,baby,"2027-01-04","dk")[0].end,510);
  assert.ok(danishDetailedRoute(f,time).matches(f,s));
  const bad=structuredClone(f);bad.sections[0].exceptions.push({from:"2027-01-05",to:"2027-01-05",kind:"swim",intervals:[]});
  assert.equal(danishDetailedRoute(bad,time).matches(bad,bad.sections[0]),false);
  assert.equal(danishDetailedRoute(f,new Date("2027-02-01T00:00:00Z")),undefined);
  const source={url:s.website,checkedAt:time.toISOString()};
  for(const changed of [html.get(s.website).replace("en halv time før lukketid","en time før lukketid"),
    html.get(s.website).replace("aria-controls=\"41848a69-bb52-411d-9e39-52b69fe4c3f7_panel\"","data-controls=\"41848a69-bb52-411d-9e39-52b69fe4c3f7_panel\""),
    html.get(s.website).replace("11.10 - 12.35","11.10 - 12.45")])assert.throws(()=>parseDanishDetailedHours(changed,source,f.id));
});
