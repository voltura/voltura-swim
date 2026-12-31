import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {brandeWinterProgramme,westAndTilstRemainingPools} from "../scripts/danish-west-tilst-remaining-hours.mjs";
import {hoursFor} from "../src/availability.ts";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const data=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url)));
const id="dk-brande-svoemmecenter",base=data.facilities.find(f=>f.id===id);
const route=westAndTilstRemainingPools.find(r=>r.id===id),source={url:route.url,checkedAt:"2026-12-31T17:36:00Z"};
test("Brande exact holiday public and age-restricted swimming stay separate; January ordinary hours preserve earlier limits",()=>{
 const f=structuredClone(base),s=f.sections[0],p=brandeWinterProgramme(source);
 Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","dk"),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02","dk"),[{start:600,end:880}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-02","dk"),[{start:390,end:490,note:"Kun personer over 17 år (+17 år).",restricted:true}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-03","dk"),[]);
 assert.equal(hoursFor(s,s.hours[3],"2027-01-04","dk"),null);
 assert.deepEqual(hoursFor(s,s.hours[3],"2027-01-08","dk"),[{start:600,end:700},{start:900,end:1060}]);
 assert.equal(hoursFor(s,s.hours[3],"2027-02-01","dk"),null);
 assert.equal(hoursFor(s,s.hours[2],"2027-01-02","dk"),null);
 assert.ok(isCatalogue({...data,facilities:[f]}));
 for(const field of ["amenities","pools","admission","visit"])assert.deepEqual(s[field],base.sections[0][field]);
});
test("Brande refuses independent closure and identity changes before any download",async()=>{
 for(const change of [s=>s.address="Other hall",s=>s.exceptions.push({from:"2027-01-04",to:"2027-01-04",intervals:[]})]){
  const f=structuredClone(base),s=f.sections[0];change(s);
  await assert.rejects(route.collect({facility:f,section:s,source,fetchImpl:async()=>assert.fail("Unexpected network")}),/unowned Brande winter/u);
 }
 await assert.rejects(route.collect({facility:base,section:base.sections[0],source:{...source,checkedAt:"2027-02-01T10:00:00Z"},fetchImpl:async()=>assert.fail("Unexpected network")}),/unowned Brande winter/u);
});

test("Brande winter ownership accepts only the publisher's exact retained closure partition",async()=>{
 const f=structuredClone(base),s=f.sections[0],p=brandeWinterProgramme(source);
 Object.assign(s,{hours:p.hours,exceptions:[...p.exceptions.filter(row=>row.intervals.length!==0),
   ...p.exceptions.filter(row=>row.intervals.length===0)],sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
 const next={...source,checkedAt:"2026-12-31T20:16:20.924Z"};
 let reads=0;
 const unavailable=async()=>{reads++;return new Response("",{status:404});};
 await assert.rejects(route.collect({facility:f,section:s,source:next,fetchImpl:unavailable}),/supplement unavailable/u);
 assert.equal(reads,5);
 for(const change of [
   rows=>rows.splice(rows.findIndex(row=>row.intervals.length===0),1),
   rows=>rows.reverse(),
   rows=>{rows[0].intervals[0].end++;},
   rows=>rows.push({...rows.at(-1),from:"2027-01-04",to:"2027-01-04"}),
 ]){
   const altered=structuredClone(f);change(altered.sections[0].exceptions);
   await assert.rejects(route.collect({facility:altered,section:altered.sections[0],source:next,
     fetchImpl:async()=>assert.fail("Unexpected network")}),/unowned Brande winter/u);
 }
});
