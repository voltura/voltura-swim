import assert from "node:assert/strict";
import {test} from "node:test";
import {collectDjuronasetInventory,verifyDjuronasetInventory} from "../scripts/swedish-djuronaset-inventory.mjs";
const day="https://www.djuronaset.com/spa/dagspa/",spa="https://www.djuronaset.com/spa/",family="https://www.djuronaset.com/spa/spa-med-barn/",now="2027-01-01T14:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1><p>'+body+'</p></main></body></html>';
const pages={
 [day]:page(day,"Dagspa i Stockholms skärgård | Djurönäset","Dagspa i Stockholms skärgård","Bada i de 37-gradiga infinitypoolerna. Här finns simbassäng, fotbad, bastulandskap och isdusch, och ute väntar de två varma infinitypoolerna med utsikt över skärgården och den nya kalla källan."),
 [spa]:page(spa,"Spa på Värmdö i Stockholms skärgård | Djurönäset","Spa i Stockholms skärgård","Vår uppskattade infinitypool har fått sällskap av ytterligare en varm infinitypool, nedsänkt bland skärgårdsklipporna. Vårt spa erbjuder två varma infinitypooler. Sjunk ner i det varma vattnet, som håller 37 grader, och vila. Även den håller 37 grader, och här finns vattenmassage."),
 [family]:page(family,"Spa med barn på Värmdö i Stockholms skärgård | Djurönäset","Spa med barn i Stockholms skärgård","Under skolloven är även barn under 16 år välkomna i spa på utvalda tider. Åldersgränsen är 4 år i den nedre infinitypoolen och den kalla källan, och 16 år i den övre infinitypoolen. All övrig tid är det 16-årsgräns i spa.")
};
const old="Normalt 16-årsgräns. Barn är välkomna på utvalda tider under lov. Infinitypoolen har 4-årsgräns.";
const create=()=>({id:"djuronaset",name:"Djurönäset",operator:"Djurönäset",municipalityCode:"0120",sections:[{id:"djuronaset",name:"Djurönäset",website:day,address:"Seregårdsvägen 1",environment:"mixed",pools:[{name:"Simbassäng",length:25,kind:"lap"},{name:"Infinitypool",kind:"leisure",temperature:[37,37],temperatureSource:{url:spa,checkedAt:"2026-12-31T12:00:00Z"}}],visit:{notes:[old,"En annan uppgift"],links:[]},hours:[{label:"Dagspa",week:[null,null,null,null,null,null,[{start:630,end:810},{start:840,end:960}]]}],admission:[{prices:["Dagspa 395 kr"]}],amenities:{gym:{available:true}}}]});
const read=async u=>pages[u],attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("two actual warm outdoor infinity pools and distinct cold basin; exact selected family limits; preserve separate existing facts",async()=>{
 const f=create(),s=f.sections[0],out=await collectDjuronasetInventory(f,s,now,read,attempt),n=out.sections[0];
 assert.deepEqual(n.pools.slice(0,2),s.pools);assert.equal(n.pools.length,4);assert.deepEqual(n.pools[2],{name:"Ytterligare infinitypool",kind:"leisure",temperature:[37,37],temperatureSource:{url:spa,checkedAt:now}});assert.deepEqual(n.pools[3],{name:"Kall källa (utomhus)",kind:"leisure"});
 assert.equal(n.visit.notes.includes(old),false);assert.match(n.visit.notes.find(x=>x.startsWith("Normalt"))??"",/familjetider på skollov.*4-årsgräns i den nedre infinitypoolen och den kalla källan.*övre infinitypoolen har 16-årsgräns/);
 assert.deepEqual(n.hours,s.hours);assert.deepEqual(n.admission,s.admission);assert.deepEqual(n.amenities,s.amenities);
 const rebuilt=await collectDjuronasetInventory(f,n,"2027-01-02T14:00:00Z",read,attempt);assert.equal(rebuilt.sections[0].pools.length,4);assert.equal(rebuilt.sections[0].visit.notes.length,n.visit.notes.length);
});
test("exact public source or no new facts; no hidden, different pool count, altered age or wrong venue",async()=>{
 for(const [u,h] of Object.entries(pages))assert.equal(verifyDjuronasetInventory(h,u),true);
 assert.equal(verifyDjuronasetInventory(pages[day].replace("de två varma","den varma"),day),false);
 assert.equal(verifyDjuronasetInventory(pages[spa].replace("<p>","<p hidden>"),spa),false);
 assert.equal(verifyDjuronasetInventory(pages[family].replace(" och 16 år i den övre"," och 4 år i den övre"),family),false);
 const f=create();
 for(const [u,h] of [[day,pages[day].replace("den nya kalla källan","isduschen")],[family,pages[family].replace("på utvalda tider","hela tiden")],[spa,pages[spa].replace("Även den håller 37 grader","Även den håller 35 grader")]]){
  assert.deepEqual(await collectDjuronasetInventory(f,undefined,now,async x=>x===u?h:pages[x],attempt),f);
 }
 assert.deepEqual(await collectDjuronasetInventory({...f,municipalityCode:"0000"},undefined,now,read,attempt),{...f,municipalityCode:"0000"});
});
test("prior physical evidence survives transport without refreshed temperature; changed family text does not perpetuate misleading old rule",async()=>{
 const f=create(),known=await collectDjuronasetInventory(f,undefined,now,read,attempt),p=known.sections[0],fallback=await collectDjuronasetInventory(f,p,"2027-01-03T14:00:00Z",async()=>{throw Error("transport")},attempt);
 assert.deepEqual(fallback.sections[0].pools,p.pools);assert.deepEqual(fallback.sections[0].visit.notes,p.visit.notes);
 const changed=await collectDjuronasetInventory(f,p,"2027-01-03T14:00:00Z",async u=>u===family?pages[u].replace("16 år i den övre","4 år i den övre"):pages[u],attempt);
 assert.deepEqual(changed.sections[0].pools,p.pools);assert.equal(changed.sections[0].visit.notes.some(x=>x.startsWith("Normalt")),false);
 const independent=create();independent.sections[0].pools[1].temperature=[35,35];independent.sections[0].pools[1].temperatureSource.url="https://independent.example/";
 assert.deepEqual(await collectDjuronasetInventory(independent,undefined,now,read,attempt),independent);
});