import {test} from "node:test";
import assert from "node:assert/strict";
import {registerHooks} from "node:module";
import {readFile} from "node:fs/promises";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
registerHooks({resolve(s,c,next){return next(c.parentURL?.includes("/src/")&&/^\.\/[a-z-]+$/u.test(s)?s+".ts":s,c);}});
const {findFacilities,initialFilters}=await import("../src/directory.ts");
const ids=["dk-egtved-svoemmehal","dk-center-thyregod","dk-loekken-idraetscenter"];
const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
seed.facilities=seed.facilities.filter(f=>ids.includes(f.id));
const sections=cat=>Object.fromEntries(cat.facilities.map(f=>[f.id,f.sections[0]]));
const now=new Date("2026-12-10T23:19:00Z");
const source={url:"https://example.test/observed",checkedAt:now.toISOString()};
const ordinary={kind:"swim",label:"Verified public",week:Array(7).fill([{start:360,end:1200}]),source,notes:[]};

test("Egtved, Thyregod and Løkken gain documented visitor facts without widening published hours",async()=>{
  assert.equal(isCatalogue(seed),true);
  const old=structuredClone(seed),prior=sections(old);
  for (const section of Object.values(prior)) {
    section.visit={notes:["Existing reviewed notes"],links:[]};
    delete section.sources.visit;
    section.hours=[ordinary];
    section.sources.hours=source;
    section.exceptions=[{from:"2026-12-24",to:"2026-12-24",unconfirmed:true}];
    section.amenities.classes={available:null};
  }
  const merged=await refreshNordicCatalogue(old,{reviewedSeed:seed,now,report:()=>{},fetchImpl:async()=>new Response("",{status:404})});
  const after=sections(merged);
  assert.equal(isCatalogue(merged),true);
  for (const id of ids) {
    for(const key of ["hours","exceptions","pools","photos","environment"]) assert.deepEqual(after[id][key],prior[id][key],id+" "+key);
    assert.deepEqual(after[id].sources.hours,source);
    assert.equal(after[id].amenities.classes.available,true);
    assert.equal(after[id].amenities.gym.available,true);
    assert.ok(after[id].visit.notes.includes("Existing reviewed notes"));
  }
  assert.equal(after[ids[0]].amenities.babysim.available,true);
  assert.equal(after[ids[1]].amenities.babysim.available,true);
  assert.notEqual(after[ids[2]].amenities.babysim?.available,true);
  assert.notEqual(after[ids[2]].amenities.cafe?.available,true);
  assert.notEqual(after[ids[1]].amenities.accessible?.available,true);
  assert.ok(after[ids[0]].visit.notes.some(n=>n.includes("31,8 °C")));
  assert.ok(after[ids[1]].visit.notes.some(n=>n.includes("42 m")&&n.includes("lift eller rampe")));
  assert.ok(after[ids[2]].visit.notes.some(n=>n.includes("SvømmeCross")));
  const plan={date:"2026-12-14",minute:720,duration:30};
  const match=(id,filters)=>findFacilities(merged.facilities.filter(f=>f.id===id),{...initialFilters(),plan,...filters},
    "name",undefined,now,true).length;
  for(const id of ids.slice(0,2)) {
    assert.equal(match(id,{}),1);
    assert.equal(match(id,{length:25}),0);
    assert.equal(match(id,{temperature:29}),0);
  }
  assert.equal(match(ids[2],{length:25}),1);
});
