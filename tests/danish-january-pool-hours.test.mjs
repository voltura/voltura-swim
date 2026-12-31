import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { danishJanuaryRoute,parseDanishJanuaryHours } from "../scripts/danish-january-pool-hours.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import facilities from "./fixtures/danish-january-pools-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/danish-january-pools-2026-12-31/"+f+".html",import.meta.url),"utf8");
const entries=[
  ["dk-broenderslev-svoemmehal","bronderslev"],["dk-hilleroed-svoemmehal","hillerod"],
  ["dk-floeng-svoemmehal","flaeng"],["dk-slotsoebadet","slotsoe"]
];
const now=new Date("2026-12-31T04:55:00Z");
for(const [id,file] of entries)test(id+" renews the exact reviewed January programme and preserves independent facts",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0],r=danishJanuaryRoute(f,now),source={url:r.url,checkedAt:now.toISOString()};
  const html=fixtures(file),extra=file==="flaeng"?["flaeng-holiday","flaeng-holiday-hours"].map(fixtures):undefined;
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.through,"2027-01-31");
  const p=parseDanishJanuaryHours(html,source,id,extra),oldPools=structuredClone(s.pools),oldAmenities=structuredClone(s.amenities);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,...(p.hoursSupplement&&{hoursSupplement:p.hoursSupplement})}});
  r.applyDetails(f,s,p);
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(r.matches(f,s),true);
  assert.deepEqual(s.amenities,oldAmenities);assert.deepEqual(s.pools,oldPools);
  const h=(g,d)=>hoursFor(s,g,d,"dk");
  if(file==="bronderslev"){assert.deepEqual(h(s.hours[0],"2026-12-31"),[{start:540,end:765}]);assert.deepEqual(h(s.hours[0],"2027-01-01"),[]);assert.deepEqual(h(s.hours[0],"2027-01-02"),[{start:720,end:885}]);assert.ok(s.admission[0].prices.includes("Voksen 60 kr."));}
  if(file==="hillerod"){
    assert.ok(s.hours.every(g=>h(g,"2027-01-02").length===0));
    assert.deepEqual(h(s.hours[0],"2027-01-04"),[{start:600,end:1020}]);
    assert.deepEqual(h(s.hours.find(g=>g.poolLength===50),"2027-01-06"),[]);
    assert.equal(s.notices[0].ongoing,true);
    assert.ok(s.visit.notes.some(n=>n.includes("ikke tilgængelig")));
  }
  if(file==="flaeng"){
    assert.deepEqual(h(s.hours[0],"2027-01-06"),[{start:390,end:540},{start:720,end:1230}]);
    assert.deepEqual(h(s.hours[1],"2027-01-06"),[{start:390,end:540},{start:780,end:1230}]);
    assert.deepEqual(h(s.hours[2],"2027-01-02"),[{start:540,end:870}]);
    assert.throws(()=>parseDanishJanuaryHours(html,source,id,[extra[0],extra[1].replace("09:00-15:00","10:00-15:00")]),/needs review/u);
  }
  if(file==="slotsoe"){assert.deepEqual(h(s.hours[0],"2027-01-01"),[]);assert.deepEqual(h(s.hours[0],"2026-12-31"),[{start:540,end:870}]);assert.equal(s.hours[0].facilityOnly,true);}
  assert.throws(()=>parseDanishJanuaryHours(html.replace("</main>","<p>New closure</p></main>"),source,id,extra),/needs review/u);
  s.exceptions.push({from:"2027-01-07",to:"2027-01-07",kind:"swim",intervals:[]});assert.equal(r.matches(f,s),false);
});
