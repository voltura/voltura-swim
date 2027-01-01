import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
const id="strand-hotel-visby-relax",name="Strand Hotel Relax",url="https://www.strandhotel.se/skraddarsydda-konferenspaket/";
const stamp="2027-01-01T16:10:00Z",today="2027-01-01";
const make=(cafe)=>({id,name,operator:"Strand Hotel i Visby",municipalityCode:"0980",sections:[{id,name,address:"Strandgatan 34",website:"https://www.strandhotel.se/relax/",environment:"indoor",amenities:{cafe,relaxArea:{available:true}},pools:[{name:"Rumstempererad pool",kind:"leisure"}],hours:[],sources:{},visit:{notes:["Annan uppgift"],links:[]}}]});
const owned={available:true,source:{url,checkedAt:"2026-12-31T12:00:00Z"}};
const page='<html><head><title>Konferenspaket Gotland - Skräddarsytt | Strand Hotel i Visby</title><link rel="canonical" href="'+url+'"></head><body><main><h1>Konferenspaket Gotland</h1><p>För er som vill avsluta dagen i vår relax med pool och bastu går det att boka till. Det finns även möjlighet att få ost och charkbricka serverad till relaxen.</p></main></body></html>';
const safe=async(_u,fn)=>{try{return await fn();}catch{return undefined;}};
const read=async u=>{if(u===url)return page;throw Error("synthetic transport");};
const run=(f,p,fetch=read)=>collectVerifiedSwedishFilters(f,p,stamp,fetch,safe,today);
test("only legacy conference platter cafe withdrawn; preordered food note survives",async()=>{
 const old=make(owned),prior=old.sections[0],next=(await run(old,prior)).sections[0];
 assert.deepEqual(next.amenities.cafe,{available:null});assert.deepEqual(next.amenities.relaxArea,prior.amenities.relaxArea);
 assert.deepEqual(next.pools,prior.pools);assert.ok(next.visit.notes.includes("Annan uppgift"));
 assert.match(next.visit.notes.join(" "),/förbokad konferens.*Ingen ordinarie servering/);
 const offline=(await run({...old,sections:[next]},next,async()=>{throw Error("transport");})).sections[0];
 assert.deepEqual(offline.amenities.cafe,{available:null});assert.deepEqual(offline.visit,next.visit);
 const wrong=make(owned);wrong.sections[0].address="Annan gata";
 assert.deepEqual((await run(wrong,undefined)).sections[0].amenities.cafe,owned);
});
test("independent affirmative or negative source preserved; no cafe false fabricated",async()=>{
 for(const available of [true,false]){
  const other={available,source:{url:"https://www.strandhotel.se/cafe/",checkedAt:stamp}};
  assert.deepEqual((await run(make(other),undefined)).sections[0].amenities.cafe,other);
  assert.deepEqual((await run(make(owned),make(other).sections[0])).sections[0].amenities.cafe,other);
 }
 assert.deepEqual((await run(make({available:null}),make(owned).sections[0])).sections[0].amenities.cafe,{available:null});
});
