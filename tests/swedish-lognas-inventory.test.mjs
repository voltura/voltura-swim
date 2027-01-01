import assert from "node:assert/strict";
import {test} from "node:test";
import {collectLognasInventory,verifyLognasInventory} from "../scripts/swedish-lognas-inventory.mjs";
const overview="https://www.lognasgard.se/spa/spa-oversikt",day="https://www.lognasgard.se/spa/dagspa",now="2027-01-01T14:37:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u.replace("https://www.","https://")+'"></head><body><main><h1>'+h+'</h1><p>'+body+'</p></main></body></html>';
const pages={
 [overview]:page(overview,"Spaöversikt & öppettider i Halland | Lögnäs Gård","Upptäck vårt spa i Halland på Lögnäs Gård","Två våningar fyllda med avkoppling väntar på vårt spa i Halland, mellan Laholm och Båstad. Sjunk ner i bubbelpoolen, varva värme och kyla i våra olika bastur och kallbad eller upptäck fotbad, japansk varm källa, tropiska duschar och isregn. Ta dig sedan ut på terrassen med kalltunna, varm utomhuspool, solstolar och sköna loungemöbler. Vi tar endast emot förbokade spabesök och erbjuder inte drop-in."),
 [day]:page(day,"DagSpa & KvällsSpa i Halland nära Båstad | Lögnäs Gård","DagSpa & KvällsSpa i Halland","Letar du efter dagspa i Halland eller spa nära Båstad? Upptäck våra olika spapaket för både dag och kväll och hitta det alternativ som passar dig bäst.")
};
const create=()=>({id:"lognas-gard-spa",name:"Lögnäs Gård Spa",operator:"Lögnäs Gård",municipalityCode:"1381",sections:[{id:"lognas-gard-spa",name:"Lögnäs Gård Spa",website:day,address:"Lögnäsvägen 62",environment:"mixed",pools:[{name:"Uppvärmd utomhuspool",kind:"leisure"}],visit:{notes:["Annan uppgift"],links:[{url:overview,title:"Befintlig källa"}]},hours:[],admission:[],amenities:{hotTub:{available:true}},sources:{facts:{url:overview,checkedAt:"2026-12-31T12:00:00Z"}}}]});
const read=async u=>pages[u],attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact hot pool, Japanese warm bath and outdoor cold barrel added; no more inferred or other changes",async()=>{
 const f=create(),s=f.sections[0],out=await collectLognasInventory(f,s,now,read,attempt),n=out.sections[0];
 assert.deepEqual(n.pools,[...s.pools,{name:"Bubbelpool",kind:"leisure"},{name:"Japansk varm källa",kind:"leisure"},{name:"Kalltunna (utomhus)",kind:"leisure"}]);
 assert.deepEqual(n.hours,s.hours);assert.deepEqual(n.admission,s.admission);assert.deepEqual(n.amenities,s.amenities);assert.deepEqual(n.sources.facts,s.sources.facts);
 assert.equal(n.sources.visit.checkedAt,now);assert.equal(n.visit.links.length,1);assert.equal(n.visit.notes.length,2);
 assert.match(n.visit.notes[1],/Exakta temperaturer, mått och tillgång.*inte bekräftade/);
});
test("reject altered count or hidden copy, wrong canonical/identity, missing day product, independent unknown extra pool",async()=>{
 for(const [u,h] of Object.entries(pages))assert.equal(verifyLognasInventory(h,u),true);
 assert.equal(verifyLognasInventory(pages[overview].replace("kalltunna","isdusch"),overview),false);
 assert.equal(verifyLognasInventory(pages[overview].replace("<p>","<p hidden>"),overview),false);
 assert.equal(verifyLognasInventory(pages[overview].replace("https://lognasgard.se/","https://example.org/"),overview),false);
 const f=create();
 assert.deepEqual(await collectLognasInventory(f,undefined,now,async u=>u===day?pages[day].replace("dag och kväll","boendegäster"):pages[u],attempt),f);
 assert.deepEqual(await collectLognasInventory({...f,municipalityCode:"0000"},undefined,now,read,attempt),{...f,municipalityCode:"0000"});
 const other=create();other.sections[0].pools.push({name:"Andra bassängen",kind:"lap",length:25});
 assert.deepEqual(await collectLognasInventory(other,undefined,now,read,attempt),other);
});
test("physical prior retained with old source on transport/copy change; no overwrite future independent temperature",async()=>{
 const f=create(),known=await collectLognasInventory(f,undefined,now,read,attempt),p=known.sections[0],later="2027-01-10T14:00:00Z";
 const prior=await collectLognasInventory(f,p,later,async()=>{throw Error("transport")},attempt);
 assert.deepEqual(prior.sections[0].pools,p.pools);assert.equal(prior.sections[0].sources.visit.checkedAt,now);
 const changed=await collectLognasInventory(f,p,later,async u=>pages[u].replace("kalltunna","other"),attempt);
 assert.deepEqual(changed.sections[0].pools,p.pools);assert.equal(changed.sections[0].sources.visit.checkedAt,now);
 p.pools[1].temperature=[38,38];p.pools[1].temperatureSource={url:"https://independent.example/",checkedAt:now};
 const kept=await collectLognasInventory(known,p,later,read,attempt);
 assert.deepEqual(kept.sections[0].pools[1],p.pools[1]);
 const other=create();other.sections[0].sources.visit={url:"https://independent.example/",checkedAt:now};
 const result=await collectLognasInventory(other,undefined,now,read,attempt);assert.deepEqual(result.sections[0].sources.visit,other.sections[0].sources.visit);
});
