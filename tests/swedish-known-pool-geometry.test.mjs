import assert from "node:assert/strict";
import test from "node:test";
import {knownGeometryRules,collectKnownPoolGeometry} from "../scripts/swedish-known-pool-geometry.mjs";
import {collectVerifiedWater} from "../scripts/swedish-verified-water.mjs";
const now="2027-01-01T17:43:00Z";
const evidence={
 "jarpens-badhus":["Järpens badhus erbjuder en simbassäng på 16,3 x 6 meter, med ett varierande djup från 0,8 till hela 3,0 meter, vilket gör den lämplig för både simträning och lek. Vattnet i bassängen är uppvärmt till 28 grader."],
 "helsingborg-simhallsbadet":["Vattnet är 30-31 grader, något varmare än en ”vanlig” pool. Bassängen är 14 x 5,5 m och 0,7-0,8 djup."],
 "kustparksbadet":["Välkommen till Kustparksbadet. Fakta Bassängmått: 18x9 m Maxdjup: 2 m Temperatur: 28 (sommartid 26) Barnbassäng: 7x2 m (15 cm djup)"],
 "stromstads-rehabbassang":["Bassängen mäter 15 x 6,20 meter och 1,15 m djup + en träningsränna på 1,35 m och har en temperatur på 34 grader."],
 "grums-bad-och-sport":["Stora simbassängen 25x8,5 m, 27,5°C-28°C","Lilla bassängen 10x5 m, 33°C-34°C","Trollbassängen 0-3 år med tre vattenhöjder: 20, 30 och 40 cm, 33°C-33°C"]
};
const lines=(r,v=evidence[r.id])=>new Map([[r.source+"\nHeading",v]]);
function target(r){
 const s={id:r.id,name:r.name,address:r.address,website:r.site,environment:"indoor",pools:[...r.pools.map(p=>({name:p.name,kind:p.kind,length:p.initialLength,temperature:[28,28],temperatureSource:{url:r.source,checkedAt:now}})),{name:"Other",kind:"leisure",length:3,depth:[1,1]}],sources:{facts:{url:r.site,checkedAt:now}},visit:{notes:["Annan uppgift"],links:[{title:"Övrig info",url:r.site}]}};
 return {id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[s]};
}
test("exact existing physical evidence fills only missing dimensions, preserves other named basins and prior evidence",()=>{
 for(const r of knownGeometryRules){
  const f=target(r),s=f.sections[0],a=collectKnownPoolGeometry(f,s,s,lines(r),now);
  assert.deepEqual(a.sources.poolMeasurements,{url:r.source,checkedAt:now});
  assert.deepEqual(a.sources.facts,s.sources.facts);
  assert.deepEqual(a.pools.at(-1),s.pools.at(-1));
  assert.ok(a.visit.notes.includes("Annan uppgift"));
  for(const p of r.pools){const actual=a.pools.find(x=>x.name===p.name);for(const [k,v] of Object.entries(p.geometry))assert.deepEqual(actual[k],v);assert.deepEqual(actual.temperature,[28,28]);}
  if(r.extra)assert.ok(a.visit.notes.includes(r.extra));
  assert.deepEqual(collectKnownPoolGeometry(f,s,s,lines(r,[]),now),s);
  const wrong={...s,address:"Fel adress"};
  assert.deepEqual(collectKnownPoolGeometry(f,wrong,s,lines(r),now),wrong);
  const duplicate={...s,pools:[...s.pools,s.pools[0]]};
  const d=collectKnownPoolGeometry(f,duplicate,s,lines(r),now);
  assert.deepEqual(d.pools[0],duplicate.pools[0]);
  const conflict={...s,pools:s.pools.map((p,i)=>i===0?{...p,width:99}:p)};
  const kept=collectKnownPoolGeometry(f,conflict,s,lines(r),now);
  assert.equal(kept.pools[0].width,99);
  const independent={...s,sources:{...s.sources,poolMeasurements:{url:"https://example.com/other",checkedAt:now}}};
  assert.deepEqual(collectKnownPoolGeometry(f,independent,s,lines(r),now),independent);
  const previous=collectKnownPoolGeometry(f,s,s,lines(r),now),fallback=collectKnownPoolGeometry(f,s,previous,new Map(),"2027-01-02T18:00:00Z");
  assert.deepEqual(fallback.sources.poolMeasurements,previous.sources.poolMeasurements);
  assert.deepEqual(fallback.pools,previous.pools);
 }
});
test("Helsingborg current temperature route still works after source-confirmed teaching-pool length is present",async()=>{
 const r=knownGeometryRules.find(x=>x.id==="helsingborg-simhallsbadet"),f=target(r),s=f.sections[0],a=collectKnownPoolGeometry(f,s,s,lines(r),now),later="2027-01-02T18:00:00Z";
 const out=await collectVerifiedWater({...f,sections:[a]},a,later,async u=>{assert.equal(u,r.source);return "fixture"},async(u,fn)=>fn(),()=>evidence[r.id]);
 const p=out.sections[0].pools[0];
 assert.equal(p.length,14);
 assert.equal(p.width,5.5);
 assert.deepEqual(p.temperature,[30,31]);
 assert.equal(p.temperatureSource.checkedAt,later);
 const independent={...a,pools:a.pools.map((p,i)=>i===0?{...p,temperature:[32,32],temperatureSource:{url:"https://example.com/independent-water",checkedAt:now}}:p)};
 const kept=await collectVerifiedWater({...f,sections:[independent]},independent,later,()=>assert.fail("independent temperature"),async(u,fn)=>fn(),()=>evidence[r.id]);
 assert.deepEqual(kept.sections[0].pools[0].temperature,[32,32]);
});
