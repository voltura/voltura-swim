import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-matinkylan-uimahalli",at="2027-01-02T08:00:00Z";
const entry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.matinkylaPoolScope139);
const ref=(url,checkedAt)=>({url,checkedAt});
const oldMain=ref(entry.url,"2026-12-30T04:21:31.854Z");
function sample(){
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0];
 s.sources.facts=ref("https://api.lipas.fi/v1/sports-places/606243","2026-12-07T17:43:22.149Z");
 delete s.sources.poolMeasurements;
 s.pools=[{name:"Pääallas",length:50,kind:"lap",lanes:8,lanesSource:oldMain,temperature:[27,27],temperatureSource:oldMain},{name:"Allas 2",length:6}];
 const cat={...fi,facilities:[f]};delete cat.cardThumbnails;
 return {cat,s};
}
test("Matinkylä exact pre-existing unnamed two-row merger is corrected to five owner-confirmed named pools, preserving main proof",()=>{
 const {cat,s}=sample(),before=structuredClone(s);
 assert.equal(recordFinnishVisitorFacts(s,entry,at),true);
 assert.ok(isCatalogue(cat));assert.equal(s.pools.length,5);
 assert.deepEqual(s.pools[0],{...before.pools[0],name:"Iso allas"});
 assert.deepEqual(s.pools.map(p=>[p.name,p.length,p.temperature]),[
  ["Iso allas",50,[27,27]],["Opetusallas 14×10 m",14,[31,31]],["Monitoimi- ja kuntoutusallas 15×10 m",15,[32,33]],["Kahluuallas",undefined,[31,31]],["Kylmävesiallas",undefined,[8,8]]
 ]);
 assert.ok(s.visit.notes.some(x=>x.includes("6 metrin allasmerkintää")));
 assert.deepEqual(s.sources.facts,before.sources.facts);
 assert.deepEqual(s.sources.poolMeasurements,ref(entry.url,entry.checkedAt));
 assert.deepEqual(s.amenities,before.amenities);
 const corrected=structuredClone(s);assert.equal(recordFinnishVisitorFacts(s,entry,at),false);assert.deepEqual(s,corrected);
});
test("Matinkylä corrected pool scope is stable across normal offline refresh and does not change curated seed",async()=>{
 const {cat}=sample(),refseed={...fi,facilities:[structuredClone(fi.facilities.find(f=>f.id===id))]};delete refseed.cardThumbnails;
 const opts={now:new Date(at),reviewedSeed:refseed,canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected network");},download:()=>{throw Error("unexpected network");},report:()=>{}};
 const after=await refreshNordicCatalogue(cat,opts),s=after.facilities[0].sections[0];
 assert.equal(s.pools.length,5);const first=structuredClone(s.pools);
 const after2=await refreshNordicCatalogue(after,{...opts,now:new Date("2027-01-02T09:00:00Z")});
 assert.deepEqual(after2.facilities[0].sections[0].pools,first);
 const curated=structuredClone(refseed.facilities[0].sections[0]),before=structuredClone(curated);
 assert.equal(recordFinnishVisitorFacts(curated,entry,at),false);assert.deepEqual(curated,before);
});
test("Matinkylä exact correction rejects newer independent geometry, wrong ownership, changed date or shape",()=>{
 const {s}=sample();
 for(const change of [x=>{x.pools[1].length=7;},x=>{x.pools[0].temperature=[28,28];},x=>{x.website="https://example.com/other";},
  x=>{x.sources.facts.checkedAt="2027-01-02T07:00:00Z";},x=>{x.sources.poolMeasurements=ref("https://example.com/new","2027-01-02T07:00:00Z");}]){
  const bad=structuredClone(s);change(bad);const before=structuredClone(bad);assert.equal(recordFinnishVisitorFacts(bad,entry,at),false);assert.deepEqual(bad,before);
 }
 assert.equal(recordFinnishVisitorFacts(s,entry,"2027-01-02T04:33:07.684Z"),false);
 assert.equal(recordFinnishVisitorFacts(s,{...entry,digest:"0".repeat(64)},at),false);
 assert.equal(recordFinnishVisitorFacts(s,entry,"2027-07-01T00:00:00Z"),false);
});
