import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { moenaRoute,parseMoenaHours } from "../scripts/danish-moena-winter-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const id="dk-moens-svoemmehal",url="https://www.moena.dk/svommehal";
const now=new Date("2026-12-31T02:07:00Z");
const html=read(new URL("./fixtures/moena-winter-2026-12-31.html",import.meta.url),"utf8");
const seed=JSON.parse(read(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===id);
const input={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const at=result=>result.facilities[0].sections[0];
const source={url,checkedAt:now.toISOString()};
const legacy=danishPools.find(p=>p.id===id);
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:{...seed,facilities:[current],cardThumbnails:undefined},now,report:()=>{},
  download:async address=>{if(address===url)return p;throw Error("unrelated fixture");},
  fetchImpl:async address=>{
    if(address!==url)throw Error("unrelated fixture");
    return new Response(p,{headers:{"content-type":"text/html"}});
  },
});
test("Møn's exact winter week distinguishes water-out and ticket sale, and does not infer a reopening date",()=>{
  const s=parseMoenaHours(html,source,id),[swim,entry]=s.hours;
  assert.deepEqual(hoursFor(s,swim,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,entry,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-02-15","dk"),[{start:600,end:810}]);
  assert.deepEqual(hoursFor(s,entry,"2027-02-15","dk"),[{start:600,end:780}]);
  assert.deepEqual(hoursFor(s,swim,"2027-02-16","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-02-20","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-02-19","dk"),[
    {start:420,end:510,note:"Kun svømning – ingen leg – i det store bassin."},{start:600,end:810}]);
  assert.deepEqual(hoursFor(s,entry,"2027-02-19","dk"),[
    {start:420,end:480,note:"Kun svømning – ingen leg – i det store bassin."},{start:600,end:780}]);
  assert.equal(publicHoursFor(s,swim,"2027-02-19")[0].end,480);
  assert.deepEqual(hoursFor(s,swim,"2027-03-25","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-03-29","dk"),[]);
  assert.equal(hoursFor(s,swim,"2027-06-01","dk"),null);
  assert.match(swim.notes.join(" "),/Den præcise lukkedato er ikke oplyst/u);
  assert.throws(()=>parseMoenaHours(html.replace("Vinterferie uge 7","Vinterferie uge 8"),source,id));
  assert.throws(()=>parseMoenaHours(html.replace("</body>","<aside role='alert'>Lukket</aside></body>"),source,id));
});
test("Møn upgrades only the known prior timetable and leaves independent evidence intact",async()=>{
  const oldSource={url,checkedAt:"2026-12-30T01:45:00Z"},old=legacy.parse(html,oldSource,id);
  const oldInput=structuredClone(input),o=at(oldInput);
  o.hours=old.hours;o.exceptions=old.exceptions;o.sources.hours=oldSource;
  assert.equal(moenaRoute(oldInput.facilities[0],now).matches(oldInput.facilities[0],o),true);
  const result=await run(oldInput,html,now),s=at(result);
  assert.equal(s.sources.hours.checkedAt,now.toISOString());
  assert.equal(s.exceptions.some(e=>e.from==="2027-02-15"&&e.unconfirmed),false);
  assert.equal(moenaRoute(result.facilities[0],now).matches(result.facilities[0],s),true);
  const next=new Date("2027-01-01T10:00:00Z"),bad=await run(result,html.replace("Vinterferie uge 7","Vinterferie uge 8"),next);
  assert.deepEqual(at(bad).hours,s.hours);
  const refreshed=await run(result,html,next);
  assert.equal(at(refreshed).sources.hours.checkedAt,next.toISOString());
  const changed=structuredClone(result.facilities[0]);changed.sections[0].exceptions.push({from:"2027-02-19",to:"2027-02-19",kind:"swim",intervals:[]});
  assert.equal(moenaRoute(changed,next).matches(changed,changed.sections[0]),false);
});
