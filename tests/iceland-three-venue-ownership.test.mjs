import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { budardalurForRefresh } from "../scripts/budardalur-pool-hours.mjs";
import { gudrunarlaugForRefresh } from "../scripts/gudrunarlaug-hours.mjs";
import { hoffellAndSolgardarForRefresh } from "../scripts/hoffell-solgardar-pool-hours.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const adapters = [budardalurForRefresh(),gudrunarlaugForRefresh(),hoffellAndSolgardarForRefresh()[0]];
const catalogue = JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const s1 = "2026-12-11T15:00:00.000Z", s2 = "2026-12-11T15:30:00.000Z";
const get = a => structuredClone(catalogue.facilities.find(f=>f.id==="is-"+a.slug));
const proof = (a,checkedAt=s1)=>({url:a.url,checkedAt});

test("three exact Iceland destinations: reviewed incumbent fingerprints and prior evidence only",()=>{
  for (const a of adapters) {
    const facility=get(a), s=facility.sections[0];
    assert.ok(a.matches(facility,s),a.slug);
    assert.ok(a.owns(s,proof(a)),a.slug+" official initial seed");
    for (const change of [
      (f)=>{f.name="Other pool";},
      (f)=>{f.operator="New operator";},
      (_f,v)=>{v.location=[64,-20];},
      (_f,v)=>{v.pools[0].length=12;},
      (_f,v)=>{v.website="https://replacement.example/";},
      (_f,v)=>{v.address="Different street 1";},
    ]) {
      const bad=get(a);
      change(bad,bad.sections[0]);
      assert.equal(a.matches(bad,bad.sections[0]),false,a.slug);
    }
    const empty=structuredClone(s);
    empty.hours=[];
    empty.exceptions=[];
    empty.sources.hours.checkedAt="";
    assert.ok(a.owns(empty,proof(a)),a.slug);
    for(const change of [
      v=>{v.hours[0].week[0]=[{start:600,end:660}];},
      v=>{v.exceptions.push({from:"2027-01-03",to:"2027-01-03",intervals:[]});},
      v=>{v.sources.hours.url="https://independent.example/";},
      v=>{v.sources.hours.checkedAt=s2;},
      v=>{v.sources.hoursSupplement={url:"https://independent.example/",checkedAt:s1};},
    ]) {
      const bad=structuredClone(s);
      change(bad);
      assert.equal(a.owns(bad,proof(a)),false,a.slug);
    }
  }
});

test("native raw official HTML, conservative entry and edition scope, first/steady proof",{
  skip:process.env.IS_THREE_LIVE!=="1",
},async()=>{
  for (const a of adapters) {
    const source=proof(a), s=get(a).sections[0];
    const response=await fetch(a.url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
    assert.equal(response.status,200,a.slug);
    const html=await response.text();
    const parsed=a.parse(html,source);
    assert.ok(parsed.hours.filter(h=>h.kind==="entry").every(h=>h.week.every(d=>d===null)));
    assert.ok(parsed.hours.filter(h=>h.kind==="swim").every(h=>h.validFrom&&h.validTo&&h.facilityOnly));
    assert.throws(()=>a.parse(html,proof(a,"2027-02-01T10:00:00.000Z")),/edition/);
    const first={...s,...parsed,sources:{...s.sources,hours:source}};
    assert.ok(a.owns(first,proof(a,s2)),a.slug);
    assert.ok(a.owns({...first,exceptions:first.exceptions.toReversed()},proof(a,s2)),a.slug);
    for(const h of parsed.hours.filter(h=>h.kind==="swim"))
      assert.deepEqual(plannedSwimWindows(first,h,new Date(source.checkedAt),{date:h.validFrom,minute:800,duration:20}),[]);
    assert.deepEqual(first.photos,s.photos);
  }
});


test("Iceland reviewed overlay does not graft notes, prices or photos onto remapped venues",async()=>{
  const ids = new Set(icelandPools.filter(x=>x.destination).map(x=>x.id));
  const reviewedSeed = {...catalogue, facilities:catalogue.facilities.filter(f=>ids.has(f.id))};
  assert.ok(reviewedSeed.facilities.length>=5);
  const old=structuredClone(reviewedSeed);
  for(const f of old.facilities){
    f.name="Replacement";
    const [section]=f.sections;
    section.name=f.name;
    section.location=[64,-20];
    section.website="https://replacement.example/";
    section.visit={...section.visit, notes:[]};
    delete section.sources.visit;
    section.admission=[];
    section.photos=[];
  }
  const result=await refreshNordicCatalogue(old,{reviewedSeed,now:new Date(s2),canStartSource:()=>false,report:()=>{}});
  assert.deepEqual(result.facilities,old.facilities);
});
