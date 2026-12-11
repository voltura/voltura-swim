
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";

const ids=["dk-hoejme-svoemmehal","dk-universitetet-svoemmehal"];
const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const reviewedSeed={...seed,facilities:seed.facilities.filter(f=>ids.includes(f.id)),cardThumbnails:undefined};
const at=new Date("2026-12-11T07:55:00Z");
const get=(base,i)=>base.facilities.find(f=>f.id===ids[i]).sections[0];
const replay=(base,now=at)=>refreshNordicCatalogue(base,{reviewedSeed,now,canStartSource:()=>false});
const protectedFields=["hours","exceptions","holidays","notices","photos","booking","admission","schedules","closure","reservationOnly"];
function check(before,after){
  assert.deepEqual(get(after,0).pools,[get(before,0).pools[0],{name:"Varmtvandsbassin",kind:"leisure",length:10,temperature:[34,34]}]);
  assert.deepEqual(get(after,1).pools,[{name:"Konkurrencebassin",kind:"lap",length:50}]);
  for(const i of [0,1]){
    const s=get(after,i),old=get(before,i);
    assert.equal(s.amenities.accessible.available,true);
    assert.equal(s.amenities.accessible.source.url,s.website);
    assert.equal(s.sources.poolMeasurements.url,s.website);
    assert.equal(s.sources.visit.url,s.website);
    for(const field of protectedFields)assert.deepEqual(s[field],old[field],ids[i]+" "+field);
    for(const field of Object.keys(old.amenities).filter(x=>x!=="accessible")) assert.deepEqual(s.amenities[field],old.amenities[field]);
    assert.deepEqual(s.pools[0].temperature,undefined);
  }
  assert.match(get(after,0).visit.notes.join(" "),/lifte ved bassinerne/);
  assert.match(get(after,1).visit.notes.join(" "),/lift med sele til op til 200 kg/);
}
test("Odense scoped review preserves existing public hours and exact lane provenance",async()=>{
  const base=structuredClone(reviewedSeed), result=await replay(base);
  check(base,result);
  assert.deepEqual(await replay(result),result);
  const a=await replay(base,new Date("2026-12-11T07:50:59.999Z"));
  assert.deepEqual(a.facilities,base.facilities);
  for(const change of [
    (s)=>{s.website="https://example.test/other";},
    (s)=>{s.pools=[{name:"Incompatible",kind:"lap",length:12}];},
    (s)=>{s.memberSwimming=true;},
    (s)=>{s.environment="outdoor";},
    (s)=>{s.sources.visit={url:s.website,checkedAt:"2026-12-11T07:53:00.000Z"};s.visit.notes.push("Newer reviewed text");},
  ]){
    const altered=structuredClone(base), t=get(altered,0);
    change(t);
    const after=await replay(altered);
    assert.deepEqual(get(after,0).visit,t.visit);
    assert.equal(get(after,1).pools[0].length,50);
  }
  const newer=structuredClone(base), s=get(newer,1);
  s.sources.poolMeasurements={url:s.website,checkedAt:"2026-12-11T07:53:00.000Z"};
  s.sources.accessibility={...s.sources.poolMeasurements};
  s.amenities.accessible={available:false,source:{...s.sources.accessibility}};
  const resultNewer=get(await replay(newer),1);
  assert.deepEqual(resultNewer.pools,s.pools);
  assert.deepEqual(resultNewer.amenities.accessible,s.amenities.accessible);
});
test("immutable actual DK replay changes only the two approved Odense records",
  {skip:!process.env.ODENSE_ACCESS_REPLAY},async()=>{
    const root="https://voltura.se/swim/data/dk/";
    const response=await fetch(root+"current.v1.json",{signal:AbortSignal.timeout(14000)});
    assert.equal(response.status,200);
    const {release}=await response.json();
    const immutable=await fetch(root+"releases/"+release+"/catalog.v1.json",{signal:AbortSignal.timeout(14000)});
    assert.equal(immutable.status,200);
    const before=await immutable.json();
    const after=await replay(before);
    check(before,after);
    assert.deepEqual(after.facilities.filter(f=>!ids.includes(f.id)),before.facilities.filter(f=>!ids.includes(f.id)));
    console.log("Odense immutable release:",release);
  });
