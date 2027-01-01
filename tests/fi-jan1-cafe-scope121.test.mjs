import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {applyFinnishPoolFilters,finnishPoolFilterSource} from "../scripts/finnish-pool-filters.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T22:30:00Z";
const cases=[
 ["fi-mallassauna-oulu","https://mallassauna.fi/","2026-12-12T04:39:00.000Z","Pikisaarentie 15, 90100 Oulu","<main><h1>Olutta ja evästä</h1><p>Tervetuloa viihtymään viehättävään olutravintolaan; yleiset saunat lämpimänä, löylyttelemään uniikeissa saunoissa.</p></main>",/olutravintolassa/],
 ["fi-myllysaaren-sauna-lappeenranta","https://livelife.fi/sauna-avanto/","2026-12-12T04:57:40.000Z","Myllysaarenpolku 45, 53100 Lappeenranta","<main><h1>Myllysaaren sauna</h1><p>Yleisiä pulahdusvuoroja on naisille ja miehille erikseen. Terassilla on kaasugrilli, jossa voi valmistaa makkaraa. Myymme makkaroita yksittäin ja paketeissa sekä erilaisia alkoholittomia virvoitusjuomia.</p></main>",/Rantakahvila/],
];
function fixture(row) {
 const [id,url,time,address]=row,f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0];
 s.address=address;s.amenities.cafe={available:true,source:{url,checkedAt:time}};
 s.amenities.sauna={available:true,source:{url,checkedAt:time}};
 s.pools=[];
 const cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,"2027-01-01T20:20:00Z");
 return [cat,f,s];
}
for(const row of cases) {
 const [id,url,time,,html,note]=row;
 test(id+" legacy restaurant or food-sales cafe is withdrawn only to unknown",async()=>{
  const [cat,f,s]=fixture(row),prior=structuredClone(s);
  assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="cafe"));
  applyFinnishVisitorFacts(cat,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.cafe.available,null);assert.ok(!s.amenities.cafe.source);assert.match(s.amenities.cafe.note,note);
  assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="cafe"));
  assert.deepEqual({...s.amenities,cafe:prior.amenities.cafe},prior.amenities);assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);
  const source=finnishPoolFilterSource("fi",f,s);assert.ok(source);assert.ok(!Object.hasOwn(source.amenities,"cafe"));
  applyFinnishPoolFilters(source,s,html,at);assert.equal(s.amenities.cafe.available,null);
  applyFinnishVisitorFacts(cat,"2027-01-02T22:30:00Z");assert.equal(s.amenities.cafe.available,null);
 });
 test(id+" preserves independently sourced or newer cafe evidence and exact identity",()=>{
  for(const [u,t] of [["https://example.com/dedicated-cafe",time],[url,"2027-01-02T00:00:00Z"]]){
   const [cat,,s]=fixture(row);s.amenities.cafe.source={url:u,checkedAt:t};const prior=structuredClone(s.amenities.cafe);
   applyFinnishVisitorFacts(cat,"2027-01-03T00:00:00Z");assert.deepEqual(s.amenities.cafe,prior);
  }
  for(const [k,v]of [["website","https://example.com/"],["address","Other"],["reservationOnly",true]]){
   const [cat,,s]=fixture(row),prior=structuredClone(s.amenities.cafe);s[k]=v;applyFinnishVisitorFacts(cat,at);assert.deepEqual(s.amenities.cafe,prior);
  }
 });
}
