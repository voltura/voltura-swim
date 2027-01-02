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
test("exact public price ranges and facility hours stay distinct from actual bookable slots",()=>{
 const castor=variants.get("folkbastu-castor-pollux");
 const price="154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu.";
 const h=html(castor,[...proofs[castor.id],"Öppet 7:00-22:45",price]);const s=parseRegistered(castor,h,h,today,stamp).sections[0];
 assert.deepEqual(s.admission[0].prices,["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"]);
 assert.equal(s.admission[0].checkedAt,stamp);assert.deepEqual(s.hours,[]);assert.ok(s.visit.notes.some(x=>x.includes("07.00–22.45")));
 const changed=html(castor,[...proofs[castor.id],price.replace("154-224","155-225")]);
 const changedSection=parseRegistered(castor,changed,changed,today,stamp).sections[0];assert.equal(changedSection.admission,undefined);
 const lilla=variants.get("lilla-sauna-sodermalm"),l=html(lilla,[...proofs[lilla.id],"Öppet varje dag 06:00–01:00 Hela året om"]);
 const ls=parseRegistered(lilla,l,l,today,stamp).sections[0];assert.ok(ls.visit.notes.some(x=>x.includes("06.00–01.00")));assert.equal(ls.hours.length,1);assert.equal(ls.hours[0].facilityOnly,true);assert.deepEqual(ls.hours[0].week,Array.from({length:7},()=>[{start:0,end:60,restricted:true,publicBookable:true},{start:360,end:1440,restricted:true,publicBookable:true}]));assert.deepEqual(ls.sources.hours,{url:lilla.url,checkedAt:stamp});assert.equal(ls.admission,undefined);
});
test("new sauna registry produces only three separately identified public bookable venues, no invented pools or sibling data",async()=>{
 const byUrl=new Map([...variants.values()].map(v=>{
    const current=[...proofs[v.id]];
    if(v.id==="folkbastu-castor-pollux")current.push("Öppet 7:00-22:45","154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu.");
    if(v.id==="lilla-sauna-sodermalm")current.push("Öppet varje dag 06:00–01:00 Hela året om");
    return [v.url,html(v,current)];
 }));
 const out=await importRegistered(async url=>{if(byUrl.has(url))return byUrl.get(url);throw Error("offline unrelated");},async(_label,fn)=>{try{return await fn()}catch{return undefined;}},{facilities:[]},stamp,today);
 const own=out.filter(f=>ids.includes(f.id));
 assert.deepEqual(own.map(f=>f.id).sort(),ids.sort());
 for(const f of own){
  assert.equal(f.sections.length,1);const s=f.sections[0];assert.equal(s.amenities.sauna.available,true);assert.deepEqual(s.pools,[]);
  assert.equal(s.sources.facts.url,variants.get(f.id).url);assert.equal(s.sources.facts.checkedAt,stamp);
  if(f.id==="folkbastu-castor-pollux")assert.deepEqual(s.admission[0].prices,["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"]);
 }
 const catalogue={version:1,market:"se",generatedAt:stamp,directories:[],facilities:own};
 assert.ok(isCatalogue(catalogue));
 const health=await collectionHealth(catalogue,new Date(stamp));assert.ok(health.queue.every(q=>ids.includes(q.section)));
 assert.equal(health.queue.length,34);console.log("New sauna inventory questions only:",health.queue.length);
});
