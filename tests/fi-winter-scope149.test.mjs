import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:30:00Z";
const cases=[["fi-koveron-nuorisoseuran-avantosauna-joensuu",["gym","hotTub","cafe"],false],["fi-vaasan-pingviinit-hietasaari",["gym","hotTub","cafe"],false],["fi-tuusniemen-uimalan-avantosauna",["divingTower"],true],["fi-vammalan-rantasauna-sastamala",["gym","hotTub","cafe"],false],["fi-ykslammin-talviuimapaikka-hausjarvi",["hotTub","cafe"],false]];
for(const [id,keys,available] of cases){
 test(id+" exact named visitor scope",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
  const r=finnishVisitorReviews.find(r=>r.section===id&&r.address===(s.address??null)&&r.entries.some(e=>keys.some(k=>e.amenities?.[k]===available)));assert.ok(r);
  const entries=r.entries.filter(e=>keys.some(k=>e.amenities?.[k]===available));assert.ok(entries.length);
  applyFinnishVisitorFacts(cat,"2027-01-02T08:59:59.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,available);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["poolCount",2],["location",[0,0]]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,`${field}:${k}`);}
  const next=structuredClone(before);for(const e of entries)recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,k);
  const replay=structuredClone(f);for(const k of keys)replay.sections[0].amenities[k]={available:null};const fresh={...catalogue,facilities:[replay]};applyFinnishVisitorFacts(fresh,at);for(const k of keys)assert.equal(replay.sections[0].amenities[k].available,available,k);
 });
}
