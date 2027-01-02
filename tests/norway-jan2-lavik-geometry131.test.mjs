import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {lavikReviewedSeed} from "../scripts/norwegian-lavik-inventory127.mjs";
import {applyLavikGeometry131,lavikGeometryProof131} from "../scripts/norwegian-lavik-geometry131.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-02T04:00:00Z";
function fixture(){const original=lavikReviewedSeed(),f=structuredClone(original),s=f.sections[0];return {f,s,entry:{facility:original,section:original.sections[0]}};}
test("Lavik documented main pool length is added to the existing inventory without assigning it to the therapy programme",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyNordicVisitorReview("no",f,s,entry,at),true);
 assert.deepEqual(s.pools,[{name:"Symjebasseng",length:12.5}]);
 assert.deepEqual(s.sources.poolMeasurements,{url:lavikGeometryProof131.plan.url,checkedAt:lavikGeometryProof131.plan.checkedAt});
 assert.equal(s.poolCount,undefined);
 assert.ok(s.visit.notes.some(x=>/inndelinga i separate basseng er ikkje stadfesta/u.test(x)));
 const comparable=structuredClone(s);comparable.pools=before.pools;comparable.sources=before.sources;comparable.visit=before.visit;assert.deepEqual(comparable,before);
 assert.ok(before.visit.notes.every(n=>s.visit.notes.includes(n)));assert.ok(before.visit.links.every(l=>s.visit.links.some(x=>x.url===l.url)));
 assert.equal(applyLavikGeometry131("no",f,s,entry,at),false);
});
test("Lavik exact predecessor, ordinary current source, date and seed identity guards prevent upgrading independent or wrong pool records",()=>{
 for(const mode of ["early","other","independent","missing-programme","wrong-pin","no-ordinary"]){
  const {f,s,entry}=fixture();let t=at,market="no";
  if(mode==="early")t="2027-01-02T01:01:36.360Z";
  if(mode==="other")market="se";
  if(mode==="independent")s.pools=[{name:"Existing geometry",length:10}];
  if(mode==="missing-programme")s.schedules=[];
  if(mode==="wrong-pin")s.location=[0,0];
  if(mode==="no-ordinary")s.hours=[];
  const before=structuredClone(s);assert.equal(applyLavikGeometry131(market,f,s,entry,t),false,mode);assert.deepEqual(s,before,mode);
 }
});

test("the production reviewed-seed path publishes the exact geometry after new venue admission",async()=>{
 const candidate=structuredClone(seed),before=structuredClone(candidate),id="no-lavik-symjehall";
 const old=before.facilities.find(f=>f.id===id).sections[0];
 assert.deepEqual(old.pools,[{name:"Terapibasseng",kind:"leisure"}]);
 applyReviewedSections(candidate,seed,at,()=>{});
 const updated=candidate.facilities.find(f=>f.id===id).sections[0];
 assert.deepEqual(updated.pools,[{name:"Symjebasseng",length:12.5}]);
 assert.deepEqual(updated.amenities.classes,old.amenities.classes);
 assert.deepEqual(updated.schedules,old.schedules);
 validateMarketCatalogue("no",candidate);
 const a=await collectionHealth(before,new Date(at)),b=await collectionHealth(candidate,new Date(at));
 assert.ok(a.queue.some(q=>q.section===id&&q.field==="dimensions"));
 assert.ok(!b.queue.some(q=>q.section===id&&q.field==="dimensions"));
});
