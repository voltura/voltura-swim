import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {poolLabel} from "../src/pool-labels.ts";
import {languages} from "../src/i18n.ts";
const stamp="2027-01-02T00:30:00Z",today=stamp.slice(0,10);
const fragments={
 "lannalodge-spa":["spaentré från 150 kr per person","I vår spa- och wellness avdelning hittar ni följande upplevelser","Aromångbastu 100 % fukt, 45 grader","Utomhusjacuzzi ( kallbad) på balkongen","Jacuzzin är ett kallbad i bastuvärld","Utomhusjacuzzi på bottenvåningen","Varm pool med infinity","Vinterträdgård"],
 "lannalodge-beach-club":["Infinitypool 3 x 14 meter med ett vattenfall","17 solbäddar","500kr per solbädd","700kr för heldag per solbädd","Max 2 personer per solbädd","Sommaröppet kl 11:00-18:00 alla dagar","18 års åldersgräns."]
};
const venues=registry.filter(v=>v.facilityId==="lannalodge");
const html=(v,parts=fragments[v.id],canonical=v.url)=>'<html><head><title>'+v.name+'</title><link rel="canonical" href="'+canonical+'"/></head><body><main>'+parts.map(x=>'<p>'+x+'</p>').join(" ")+'</main></body></html>';
for(const v of venues)test(v.id+" exact public product, no sibling facts or calendar guess",()=>{
 const h=html(v),s=parseRegistered(v,h,h,today,stamp).sections[0];
 assert.equal(s.id,v.id);assert.equal(s.reservationOnly,true);assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.hotTub.available,null);assert.equal(s.amenities.gym.available,null);assert.deepEqual(s.hours,[]);assert.deepEqual(s.location,[59.24067,14.90417]);assert.equal(s.sources.facts.url,v.url);
 if(v.id==="lannalodge-spa"){assert.equal(s.amenities.sauna.available,true);assert.deepEqual(s.pools.map(p=>p.name),["Varm infinitypool","Utomhusjacuzzi","Kallbad"]);assert.deepEqual(s.admission[0].prices,["Spaentré från 150 kr/person"]);}
 else{assert.equal(s.amenities.sauna.available,null);assert.deepEqual(s.pools,[{name:"Infinitypool",kind:"leisure",length:14,width:3}]);assert.equal(s.admission,undefined);}
 for(const wrong of [html(v,fragments[v.id].slice(1)),html(v,fragments[v.id],"https://example.test/different")])assert.throws(()=>parseRegistered(v,wrong,wrong,today,stamp),/Unrecognized|Lannalodge|season/i);
});
test("Lannalodge two separate product sections grouped under one exact venue",async()=>{
 const by=new Map(venues.map(v=>[v.url,html(v)]));
 const fs=await importRegistered(async url=>{if(by.has(url))return by.get(url);throw Error("offline unrelated");},async(_label,fn)=>{try{return await fn()}catch{return undefined;}},{facilities:[]},stamp,today);
 const own=fs.filter(f=>f.id==="lannalodge");assert.equal(own.length,1);assert.deepEqual(own[0].sections.map(s=>s.id).sort(),venues.map(v=>v.id).sort());assert.equal(own[0].municipalityCode,"1814");
 const catalogue={version:1,market:"se",generatedAt:stamp,directories:[],facilities:own};assert.ok(isCatalogue(catalogue));
 const health=await collectionHealth(catalogue,new Date(stamp));assert.ok(health.queue.every(q=>venues.some(v=>v.id===q.section)));
 assert.equal(health.queue.length,21);console.log("New venue, separate product questions only:",health.queue.length);
});

test("Lannalodge new pool labels have translations in all supported languages",()=>{
 for(const name of ["Varm infinitypool","Utomhusjacuzzi","Kallbad","Infinitypool"])for(const locale of Object.keys(languages))if(locale!=="sv")assert.ok(poolLabel(name,locale,"sv"),locale+" "+name);
});
