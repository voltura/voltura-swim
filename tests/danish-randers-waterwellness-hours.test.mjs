import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randersWaterwellnessRoute,randersWaterwellnessProgramme} from "../scripts/danish-randers-waterwellness-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const id="dk-water-wellness-randers",base=data.facilities.find(f=>f.id===id);
const now=new Date("2026-12-31T17:32:10Z"),route=randersWaterwellnessRoute(base,now),source={url:route.url,checkedAt:now.toISOString()};
test("Randers only projects the 50m department, dated holiday hours and water-out cutoff",()=>{
 const f=structuredClone(base),s=f.sections[0],p=randersWaterwellnessProgramme(source);
 assert.equal(nordicRoute("dk",f,now,false).danish.url,route.url);
 assert.equal(route.matches(f,s),true);
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.equal(route.matches(f,s),true);
 assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","dk"),[{start:540,end:810}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01","dk"),[{start:720,end:1050}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04","dk"),[{start:360,end:1230}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-08","dk"),[{start:360,end:1110}]);
 assert.equal(hoursFor(s,s.hours[1],"2027-02-01","dk"),null);
 assert.equal(hoursFor(s,s.hours[2],"2027-01-08","dk"),null);
 assert.equal(s.hours.filter(g=>g.kind==="swim").every(g=>g.poolName==="50 m bassin"),true);
 for(const field of ["amenities","pools","admission","visit"])assert.deepEqual(s[field],base.sections[0][field]);
 assert.ok(isCatalogue({...data,facilities:[f]}));
});
test("Randers changed destination, pool or separately published closure blocks collection",async()=>{
 for(const change of [s=>s.address="Other hall",s=>s.pools[0].length=25,s=>s.exceptions.push({from:"2027-01-04",to:"2027-01-04",intervals:[]})]){
  const f=structuredClone(base),s=f.sections[0];change(s);
  assert.equal(route.matches(f,s),false);
  await assert.rejects(route.collect({facility:f,section:s,source,fetchImpl:async()=>assert.fail("Unexpected network")}),/unowned destination/u);
 }
 assert.equal(randersWaterwellnessRoute(base,new Date("2027-02-01T10:00:00Z")),undefined);
});
