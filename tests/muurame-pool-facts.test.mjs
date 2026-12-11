import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const id="fi-muuramen-uimahalli";
const checkedAt="2026-12-11T05:10:00.000Z";
const later="2026-12-11T05:12:00.000Z";
const base=JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const reviewed={...base,facilities:base.facilities.filter(f=>f.id===id)};
const legacy={url:"https://api.lipas.fi/v1/sports-places/505907", checkedAt:"2026-12-07T17:43:22.149Z"};
const s=x=>x.facilities[0].sections[0];
function before() {
 const n=structuredClone(reviewed), f=s(n);
 f.pools=[{name:"Pääallas",kind:"lap",length:25,temperature:27,temperatureSource:legacy},
  {name:"Allas 2",length:7,temperature:30,temperatureSource:legacy}];
 delete f.poolCount;
 for(const k of ["visit","poolMeasurements"])delete f.sources[k];
 const entrySource={url:f.website,checkedAt:later};
 f.sources.hours=entrySource;
 f.hours=[{kind:"swim",label:"Unrelated tested period",week:Array(7).fill(null),notes:[],source:entrySource}];
 f.closure={text:"Keep existing operational scope",url:entrySource.url,from:"2026-12-12",to:"2026-12-12"};
 f.sources.status=entrySource;
 f.visit={notes:["Keep a distinct verified note."],links:[{title:"Prior link",url:"https://www.muurame.fi/"}]};
 f.amenities={sauna:{available:null},hotTub:{available:null},gym:{available:null},classes:{available:null}};
 return n;
}
const run=(candidate,when=later)=>refreshNordicCatalogue(candidate,{
  reviewedSeed:reviewed,now:new Date(when),canStartSource:()=>false,fetchImpl:async()=>assert.fail("Unexpected source fetch"),report(){},
});
test("Aallotar venue overlay adds scoped municipal pool and accessibility facts but not access promises, hours or photos",async()=>{
 const original=before(), next=await run(original), old=s(original), updated=s(next);
 const facts=updated.pools.map(p=>[p.name,p.length,p.temperature[0],p.lanes??null]);
 assert.deepEqual(facts,[["Kuntouintiallas",25,27,4],["Lastenallas",8,30,null],["Monitoimiallas",8,30,null],["Kylmäallas",2,9,null]]);
 assert.equal(updated.poolCount,4);
 assert.equal(updated.sources.poolMeasurements.checkedAt,checkedAt);
 assert.match(updated.visit.notes.join(" "),/Kuntouinti- ja monitoimialtaaseen on allasnostin.*Lastenaltaaseen on pyörätuoliramppi/u);
 assert.match(updated.visit.notes.join(" "),/LE-tila.*sisäänpääsymaksulla EU:n vammaiskorttia näyttämällä/u);
 assert.ok(updated.visit.notes.includes("Keep a distinct verified note."));
 assert.ok(updated.visit.links.some(x=>x.title.includes("(2024)") && x.url.includes("aallotar-avattiin")));
 for(const k of ["sauna","gym","classes","cafe","accessible"])assert.equal(updated.amenities[k].available,true);
 for(const k of ["website","contact","address","hours","exceptions","holidays","closure","notices","booking","admission","schedules","photos"])assert.deepEqual(updated[k],old[k],k);
 for(const k of ["hours","status","facts"])assert.deepEqual(updated.sources[k],old.sources[k],k);
 assert.deepEqual(await run(next),next);
});
test("Aallotar pool upsert preserves unrelated basins and newer reviewed pools, sources, amenities and visitor content",async()=>{
 const original=before(), f=s(original);
 const newer={url:"https://www.muurame.fi/uudempi",checkedAt:later};
 f.pools[0]={name:"Kuntouintiallas",kind:"lap",length:25,temperature:[28,28],temperatureSource:newer};
 f.pools.push({name:"Keep unrelated basin",kind:"teaching",length:12});
 f.amenities.sauna={available:false,source:newer};
 f.sources.visit=newer;
 const updated=s(await run(original));
 assert.deepEqual(updated.pools[0],f.pools[0]);
 assert.ok(updated.pools.some(p=>p.name==="Keep unrelated basin"));
 assert.equal(updated.poolCount,undefined);
 assert.deepEqual(updated.amenities.sauna,f.amenities.sauna);
 assert.deepEqual(updated.visit,f.visit);
 const future=s(await run(original,"2026-12-11T05:04:59.000Z"));
 assert.deepEqual(future,f);
 f.sources.poolMeasurements=newer;
 assert.deepEqual(s(await run(original)).pools,f.pools);
});
test("Aallotar packet is not applied through generic overlays when venue identity changes",async()=>{
  for(const incompatible of [
    (f)=>{f.operator="Replacement operator";},
    (_f,x)=>{x.website="https://www.muurame.fi/another-venue/";},
    (_f,x)=>{x.environment="outdoor";},
  ]) {
    const candidate=before(), section=s(candidate);
    section.pools=[{name:"Unrelated successor pool",length:12,kind:"leisure"}];
    incompatible(candidate.facilities[0],section);
    const after=await run(candidate);
    assert.deepEqual(s(after),section);
  }
});
