import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi150SourceReviews} from "../scripts/fi-winter-scope150-source.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:30:00Z";
const ids=[...new Set(fi150SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch150 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
  // Frozen actual catalogue retains the legacy general Satamosaari identity and
  // current reservation-only Lauteet identity, unlike their old static seeds.
  if(id==="fi-satamosaaren-sauna-lappeenranta"){f.name=s.name="Satamosaaren sauna";delete s.address;delete s.reservationOnly;}
  if(id==="fi-lauteet-hameenlinna"){s.reservationOnly=true;delete s.location;}
  const entries=fi150SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T09:21:00.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,fields[k],k);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","other"],["website","https://example.org"],["reservationOnly",!before.reservationOnly],["pools",[{name:"Other"}]],["poolCount",2],["location",[0,0]],["sources",{facts:{url:"https://example.org"}}]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,`${field}:${k}`);}
  const next=structuredClone(before);for(const e of entries)recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,k);
  const replay=structuredClone(f);for(const k of keys){if(before.amenities[k]===undefined)delete replay.sections[0].amenities[k];else replay.sections[0].amenities[k]=structuredClone(before.amenities[k]);}const fresh={...catalogue,facilities:[replay]};applyFinnishVisitorFacts(fresh,at);for(const k of keys)assert.equal(replay.sections[0].amenities[k].available,fields[k],k);
 });
}
