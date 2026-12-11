import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {readFile} from "node:fs/promises";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
registerHooks({resolve(s,c,next){return next(c.parentURL?.includes("/src/")&&/^\.\/[a-z-]+$/u.test(s)?s+".ts":s,c);}});
const {findFacilities,initialFilters}=await import("../src/directory.ts");
const ids=["dk-naestved-svoemmehal","dk-slotsoebadet","dk-water-wellness-randers"];
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
snapshot.facilities=snapshot.facilities.filter(f=>ids.includes(f.id));
const sections=cat=>Object.fromEntries(cat.facilities.map(f=>[f.id,f.sections[0]]));
const now=new Date("2026-12-10T23:15:00Z");
const checkedAt=now.toISOString();
const source={url:"https://example.test/observed",checkedAt};
const general={kind:"swim",label:"Verified public",week:Array(7).fill([{start:360,end:1200}]),source,notes:[]};

test("Danish metadata pilot layers evidence without overwriting existing hours or photos",async()=>{
  assert.equal(isCatalogue(snapshot),true);
  const old=structuredClone(snapshot);
  applyReviewedPhotos(old.facilities); // Published snapshots already have reviewed gallery additions.
  const prior=sections(old);
  for (const section of Object.values(prior)) {
    section.visit={notes:["Existing reviewed notes"],links:[]};
    delete section.sources.visit;
    section.hours=[general];
    section.sources.hours=source;
    section.exceptions=[{from:"2026-12-24",to:"2026-12-24",unconfirmed:true}];
    section.amenities.classes={available:null};
  }
  prior[ids[0]].hours=[{...general,poolName:"Plaskelandet"}];
  prior[ids[0]].pools=prior[ids[0]].pools.slice(0,3);
  prior[ids[2]].hours=[];
  delete prior[ids[0]].sources.poolMeasurements;
  delete prior[ids[2]].sources.poolMeasurements;
  delete prior[ids[2]].pools[0].temperatureSource;
  delete prior[ids[2]].pools[0].temperature;

  const merged=await refreshNordicCatalogue(old,{reviewedSeed:snapshot,now,report:()=>{},
    fetchImpl:async()=>new Response("",{status:404})});
  const after=sections(merged);
  assert.equal(isCatalogue(merged),true);
  for (const id of ids) {
    for(const key of ["hours","exceptions","photos","environment"]) assert.deepEqual(after[id][key],prior[id][key],id+" "+key);
    assert.deepEqual(after[id].sources.hours,source);
    assert.equal(after[id].amenities.classes.available,true);
    assert.ok(after[id].visit.notes.includes("Existing reviewed notes"));
  }
  assert.equal(after[ids[0]].poolCount,7);
  assert.deepEqual(after[ids[0]].pools.slice(3).map(p=>[p.name,p.temperature[0]]),[["Oasen",33.5],["Spa i Oasen",39]]);
  assert.ok(after[ids[0]].visit.notes.some(n=>n.includes("Strandbredden")));
  assert.ok(after[ids[1]].visit.notes.some(n=>n.includes("12,05 × 5")));
  assert.deepEqual(after[ids[1]].pools,[]);
  assert.deepEqual(after[ids[2]].pools.map(p=>[p.length,p.temperature[0]]),[[50,27]]);
  assert.ok(after[ids[2]].visit.notes.some(n=>n.includes("kun for wellnessgæster")));
  assert.equal(after[ids[2]].spaSource,undefined);
  const plan={date:"2026-12-14",minute:720,duration:30};
  const match=(id,filters)=>findFacilities(merged.facilities.filter(f=>f.id===id),{...initialFilters(),plan,...filters},
    "name",undefined,now,true).length;
  assert.equal(match(ids[0],{}),1);
  assert.equal(match(ids[0],{temperature:33.5}),0);
  assert.equal(match(ids[0],{length:50}),0);
  assert.equal(match(ids[1],{}),1);
  assert.equal(match(ids[1],{length:25}),0);
  assert.equal(match(ids[1],{temperature:28}),0);
  assert.equal(match(ids[2],{length:50}),0,"pool facts must not create a Randers schedule");
});
