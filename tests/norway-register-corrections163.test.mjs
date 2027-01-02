import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {registryCorrections163,registryCorrectedNote163,applyRegistryCorrection163 as apply} from "../scripts/norwegian-register-corrections163.mjs";
const at="2027-01-02T15:15:00Z",f=r=>structuredClone(catalogue.facilities.find(x=>x.id===r.sectionId));
for(const r of registryCorrections163)test(r.sectionId+" precision correction never removes unrelated existing facts",()=>{
 const a=f(r),b=f(r),s=a.sections[0],entry={facility:b,section:b.sections[0]};s.pools=structuredClone(r.priorPools);s.sources.poolMeasurements=structuredClone(r.priorSource);s.visit.notes.push(r.priorNote);s.visit.links.push({title:"Prior exact ID",url:r.priorSource.url});
 const old=structuredClone(s);
 assert.equal(apply("no",a,s,entry,at),true);
 assert.deepEqual(s.pools,[{...old.pools[0],length:r.length,width:r.width}]);assert.deepEqual(s.sources.poolMeasurements,{url:r.checkedUrl,checkedAt:r.checkedAt});
 for(const k of Object.keys(old))if(!["pools","sources","visit"].includes(k))assert.deepEqual(s[k],old[k]);
 assert.deepEqual({...s.sources,poolMeasurements:undefined},{...old.sources,poolMeasurements:undefined});
 assert.deepEqual(s.visit.notes,old.visit.notes.map(n=>n===r.priorNote?registryCorrectedNote163(r):n));
 for(const l of old.visit.links)assert.ok(s.visit.links.some(x=>x.url===l.url));
 assert.equal(apply("no",a,s,entry,at),false);
 for(const k of ["address","location","website"]){const c=f(r),d=c.sections[0];d.pools=structuredClone(r.priorPools);d.sources.poolMeasurements=r.priorSource;d.visit.notes.push(r.priorNote);d[k]="wrong";assert.equal(apply("no",c,d,entry,at),false);}
 const c=f(r),d=c.sections[0];d.pools=structuredClone(r.priorPools);d.pools[0].length=99;d.sources.poolMeasurements=r.priorSource;d.visit.notes.push(r.priorNote);assert.equal(apply("no",c,d,entry,at),false);
});
test("Live ten exact national register machine-readable measurements with exact previously-adopted IDs",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 for(const r of registryCorrections163){
  const res=await fetch(r.checkedUrl,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const j=await res.json(),d=j.data;
  assert.equal(d.id,r.registeredId);assert.equal(d.name,r.registeredName);assert.equal(d.facility_type,"Opplæringsbasseng (inne)");assert.equal(d.owner,r.registeredOwner);assert.equal(d.operator,r.registeredOwner);assert.equal(d.municipality,r.municipality);
  assert.equal(d.status,"Eksisterende");assert.deepEqual([d.lat,d.lon],r.coordinates);assert.equal(d.built_year,r.built);assert.equal(d.last_rebuilt_year,r.rebuilt);assert.ok(j._meta.sources.some(x=>x.publisher==="Kultur- og likestillingsdepartementet"));
  for(const [description,amount] of [["Lengde",r.length],["Bredde",r.width]])assert.deepEqual(d.measurements.filter(x=>x.description===description),[{description,amount,unit:"m"}]);
  await new Promise(resolve=>setTimeout(resolve,300));
 }
});
