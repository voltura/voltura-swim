import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const stamp="2027-01-02T00:00:00Z",today="2027-01-02";
const proofs={
 "folkbastu-eldhasten":["Bastuvagnen Eldhästen står på Söder Mälarstrand 250.","Boka och betala en plats under ett badpass eller en hel bastu på folkbastus hemsida.","Du kommer få en nyckel via parakey"],
 "folkbastu-castor-pollux":["Just nu står Castor & Pollux nedanför Eriksdalsbadet i Årstaviken, Södermalm, Stockholm.","Bastuvagnarna Castor & Pollux står öppna för alla att bada bastu i","bokning av gemensamma bastupass eller bokning av hel bastu"],
 "lilla-sauna-sodermalm":["Söder Mälarstrand 24, 118 25 Stockholm","När du bokat får du ett sms och ett bekräftelsemejl med pinkod.","Det finns även ett kylskåp med dryck och snacks.","Finns det dusch? Nej, duscha gärna innan besöket.","Precis bredvid bastun finns en brygga där du kan ta ett dopp i Mälaren."]
};
const ids=Object.keys(proofs);
const variants=new Map(registry.filter(v=>ids.includes(v.id)).map(v=>[v.id,v]));
const html=(v,frags=proofs[v.id],canonical=v.url)=>'<html><head><title>'+v.name+'</title><link rel="canonical" href="'+canonical+'"/></head><body><main>'+frags.map(p=>'<p>'+p+'</p>').join(" ")+'<p>Gym och café i grannskapet.</p></main></body></html>';
const expected=new Map();
for(const [id,v] of variants)test(id+" exact named booking scope and distinct physical site",()=>{
 const h=html(v),f=parseRegistered(v,h,h,today,stamp),s=f.sections[0];expected.set(id,f);
 assert.equal(f.id,id);assert.equal(s.id,id);assert.equal(s.website,v.url);assert.equal(s.address,v.address);assert.deepEqual(s.location,v.location);
 assert.equal(s.reservationOnly,true);assert.deepEqual(s.pools,[]);assert.deepEqual(s.hours,[]);
 assert.deepEqual(s.amenities.sauna,{available:true,source:{url:v.url,checkedAt:stamp}});
 assert.equal(s.amenities.gym.available,null);assert.equal(s.amenities.cafe?.available??null,null);assert.equal(s.amenities.hotTub.available,null);
 assert.deepEqual(s.sources.facts,{url:v.url,checkedAt:stamp});assert.equal(s.visit.links[0].url,v.url);
 for(const wrong of [html(v,proofs[id].slice(1)),html(v,proofs[id],"https://example.test/other")]){
  assert.throws(()=>parseRegistered(v,wrong,wrong,today,stamp),/Unrecognized|changed/);
 }
 const hidden=html(v,proofs[id].slice(0,1).concat("<span hidden>"+proofs[id].slice(1).join(" ")+"</span>"));
 assert.throws(()=>parseRegistered(v,hidden,hidden,today,stamp),/changed/);
});
test("new sauna registry produces only three separately identified public bookable venues, no invented pools or sibling data",async()=>{
 const byUrl=new Map([...variants.values()].map(v=>[v.url,html(v)]));
 const out=await importRegistered(async url=>{if(byUrl.has(url))return byUrl.get(url);throw Error("offline unrelated");},async(_label,fn)=>{try{return await fn()}catch{return undefined;}},{facilities:[]},stamp,today);
 const own=out.filter(f=>ids.includes(f.id));
 assert.deepEqual(own.map(f=>f.id).sort(),ids.sort());
 for(const f of own){
  assert.equal(f.sections.length,1);const s=f.sections[0];assert.equal(s.amenities.sauna.available,true);assert.deepEqual(s.pools,[]);
  assert.equal(s.sources.facts.url,variants.get(f.id).url);assert.equal(s.sources.facts.checkedAt,stamp);
 }
 const catalogue={version:1,market:"se",generatedAt:stamp,directories:[],facilities:own};
 assert.ok(isCatalogue(catalogue));
 const health=await collectionHealth(catalogue,new Date(stamp));assert.ok(health.queue.every(q=>ids.includes(q.section)));
 console.log("New sauna inventory questions only:",health.queue.length);
});
