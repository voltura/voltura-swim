import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {odsherredYearEndPools,parseOdsherredYearEnd} from "../scripts/odsherred-year-end-hours.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const fixtures=new Map(odsherredYearEndPools.map((p,i)=>[p.url,readFileSync(new URL("./fixtures/odsherred-"+["asnaes","nykoebing-sj","vig"][i]+"-2026-12-31.html",import.meta.url),"utf8")]));
const time=new Date("2026-12-31T00:38:00Z");
const get=(section,label,date)=>hoursFor(section,section.hours.find(h=>h.label===label),date,"dk");
const times=rows=>rows?.map(x=>[x.start,x.end])??null;
const snapshot={...seed,facilities:odsherredYearEndPools.map(p=>structuredClone(seed.facilities.find(f=>f.id===p.id))),cardThumbnails:undefined};
const run=(data,pages,now=time)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("fixture only");},
  fetchImpl:async address=>{
    if(!pages.has(address))throw Error("unrelated");
    return Object.defineProperty(new Response(pages.get(address),{headers:{"content-type":"text/html"}}),"url",{value:address});
  }});
test("Odsherred current edition preserves morning, public swim, senior and precise entry semantics independently",async()=>{
  const result=await run(snapshot,fixtures);
  const [a,n,v]=odsherredYearEndPools.map(p=>result.facilities.find(f=>f.id===p.id).sections[0]);
  assert.equal(a.hours.length,4);assert.equal(n.hours.length,5);assert.equal(v.hours.length,3);
  assert.equal(a.sources.hours.url,odsherredYearEndPools[0].url);
  for(const s of [a,n]){
    assert.deepEqual(get(s,"Morgensvømning","2026-12-31"),[]);
    assert.deepEqual(get(s,"Offentlig svømning","2027-01-01"),[]);
  }
  assert.deepEqual(times(get(a,"Morgensvømning","2027-01-02")),[[480,600]]);
  assert.equal(get(a,"Offentlig svømning","2027-01-02"),null);
  assert.deepEqual(times(get(a,"Sidste indgang – offentlig badning","2027-01-02")),[[600,900]]);
  assert.equal(get(a,"Sidste indgang – morgensvømning ikke oplyst","2027-01-02"),null);
  assert.deepEqual(times(get(n,"Offentlig svømning","2027-01-02")),[[600,930]]);
  assert.deepEqual(times(get(n,"Sidste indgang – offentlig badning","2027-01-02")),[[600,900]]);
  assert.deepEqual(get(n,"Morgensvømning","2027-01-03"),[]);
  assert.deepEqual(times(get(n,"Morgensvømning","2027-01-04")),[[390,600]]);
  assert.deepEqual(times(get(n,"Senior-/pensionistsvømning","2027-01-08")),[[540,705]]);
  assert.equal(get(n,"Senior-/pensionistsvømning","2027-01-08")[0].restricted,true);
  assert.equal(get(v,"Morgensvømning","2026-12-31"),null);
  assert.deepEqual(get(v,"Morgensvømning","2027-01-01"),[]);
  assert.deepEqual(times(get(v,"Morgensvømning","2026-12-30")),[[360,600]]);
  assert.deepEqual(times(get(v,"Morgensvømning","2027-01-05")),[[360,480]]);
  assert.equal(get(v,"Offentlig svømning","2027-01-05"),null);
  for(const p of odsherredYearEndPools){const f=result.facilities.find(f=>f.id===p.id);assert.ok(p.matches(f,f.sections[0]));}
  const bad=new Map(fixtures);bad.set(odsherredYearEndPools[1].url,bad.get(odsherredYearEndPools[1].url).replace("1-1-2027","1-1-2026"));
  const later=await run(result,bad,new Date("2026-12-31T12:00:00Z"));
  const [aa,nn,vv]=odsherredYearEndPools.map(p=>later.facilities.find(f=>f.id===p.id).sections[0]);
  assert.deepEqual(nn.sources.hours,n.sources.hours);assert.deepEqual(nn.hours,n.hours);assert.deepEqual(nn.exceptions,n.exceptions);
  assert.notEqual(aa.sources.hours.checkedAt,a.sources.hours.checkedAt);assert.notEqual(vv.sources.hours.checkedAt,v.sources.hours.checkedAt);
});
test("Odsherred source identity, edition and both responsive schedules must all match",()=>{
  for(const p of odsherredYearEndPools){
    const source={url:p.url,checkedAt:time.toISOString()},html=fixtures.get(p.url);
    assert.throws(()=>parseOdsherredYearEnd(html.replace("Jul-Nytår 2026","Jul-Nytår 2025"),source,p.id));
    assert.throws(()=>parseOdsherredYearEnd(html.replace("06:00 - 10:00","03:00 - 10:00").replace("06:00 - 08:00","03:00 - 08:00").replace("06:30 - 10:00","03:30 - 10:00"),source,p.id));
    assert.throws(()=>parseOdsherredYearEnd(html,{...source,checkedAt:"2027-02-01T00:00:00Z"},p.id),/edition/u);
    assert.throws(()=>parseOdsherredYearEnd(html,{...source,url:"https://example.com"},p.id));
  }
});
