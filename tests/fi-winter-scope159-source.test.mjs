import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi159SourceReviews} from "../scripts/fi-winter-scope159-source.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T14:00:00Z";
const ids=[...new Set(fi159SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch159 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi159SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T13:23:00.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,fields[k],k);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","other"],["website","https://example.org"],["reservationOnly",!before.reservationOnly],["pools",[{name:"Other"}]],["poolCount",2],["location",[0,0]],["sources",{facts:{url:"https://example.org"}}]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,`${field}:${k}`);}
  const next=structuredClone(before);for(const e of entries)recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,k);
  const replay=structuredClone(f);for(const k of keys){if(before.amenities[k]===undefined)delete replay.sections.find(s=>s.id===id).amenities[k];else replay.sections.find(s=>s.id===id).amenities[k]=structuredClone(before.amenities[k]);}const fresh={...catalogue,facilities:[replay]};applyFinnishVisitorFacts(fresh,at);for(const k of keys)assert.equal(replay.sections.find(s=>s.id===id).amenities[k].available,fields[k],k);
 });
}

 test("159 preserves current and historical venue identities without repeating an exact destination",()=>{
 const exact=[["fi-savitaipaleen-uimahalli",2],["fi-virkistyskylpyla-kiannon-kuohut",2],["fi-saaristokylpyla-kasnas",1],["fi-kunnonlahde-uimahalli",1],["fi-kyron-maauimala",1],["fi-viihdeuimala-rantakeidas",2],["fi-lohja-spa",2],["fi-kruunupuiston-kylpyla",1]];
 for(const [id,count] of exact){const records=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(records.length,count,id);assert.equal(new Set(records.map(r=>JSON.stringify([r.name,r.website]))).size,count,id);for(const r of records){const own=r.entries.filter(e=>e.scoped159Source);assert.equal(own.length,1,id);assert.deepEqual(own[0].amenities,{divingTower:false});}}
 const nivala=finnishVisitorReviews.filter(r=>r.section==="fi-nivalan-uimahalli-uikko");assert.equal(nivala.length,2);
 const oldNivala=nivala.find(r=>r.address==="Kalliotie 59, 85500 Nivala"),newNivala=nivala.find(r=>r.address==="Kalliontie 59, 85500 Nivala");
 assert.ok(oldNivala.entries.some(e=>e.correctedAddress===newNivala.address));assert.ok(!oldNivala.entries.some(e=>e.scoped159Source));assert.equal(newNivala.entries.find(e=>e.scoped159Source).amenities.divingTower,false);
 for(const row of nivala)assert.ok(row.entries.some(e=>e.amenities?.hotTub===false));
 const savitaipale=finnishVisitorReviews.filter(r=>r.section==="fi-savitaipaleen-uimahalli");for(const r of savitaipale)assert.ok(r.entries.some(e=>e.amenities?.hotTub===false));
 const kasnas=finnishVisitorReviews.find(r=>r.section==="fi-saaristokylpyla-kasnas");assert.ok(kasnas.entries.some(e=>e.amenities?.accessible===true));
 });

test("Kyrö fixed-tower proof expires before the planned spring construction",async()=>{
 const id="fi-kyron-maauimala",f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]},section=f.sections.find(s=>s.id===id);
 applyFinnishVisitorFacts(cat,at);assert.equal(section.amenities.divingTower.available,false);assert.equal(section.amenities.divingTower.validTo,"2027-03-31");
 const queue=(await collectionHealth(cat,new Date("2027-04-01T10:00:00Z"))).queue;assert.ok(queue.some(q=>q.section===id&&q.field==="divingTower"));
});
