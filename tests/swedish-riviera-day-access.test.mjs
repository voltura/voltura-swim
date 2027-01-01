import test from "node:test";
import assert from "node:assert/strict";
import {collectRivieraDayAccess,rivieraDayPages,verifyRivieraDayAccess} from "../scripts/swedish-riviera-day-access.mjs";
const now="2027-01-01T16:30:00Z",later="2027-01-02T16:30:00Z",id="hotel-riviera-strand-poolhus",name="Hotel Riviera Strand – Poolhuset";
const hours=rivieraDayPages[0].url,day=rivieraDayPages[2].url;
const byUrl=new Map(rivieraDayPages.map(p=>[p.url,p]));
const html=(p,body)=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main><h1>'+p.h1+'</h1><p>'+(body??p.evidence.join(" "))+'</p></main></body></html>';
const read=async u=>html(byUrl.get(u)),attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
function facility(){return {id,name,operator:"Hotel Riviera Strand",municipalityCode:"1278",sections:[{id,name,address:"Rivieravägen 33",website:day,environment:"mixed",reservationOnly:true,pools:[{name:"Inomhuspool",kind:"leisure"}],amenities:{gym:{available:true}},admission:[{title:"Pool Day & Lunch",prices:["495 kr"]}],hours:[],notices:[],visit:{notes:["Annan uppgift"],links:[]},sources:{}}]}}
test("current same hotel two independent restriction pages and still-published day package conflict; no closure or tariff change",async()=>{
 const x=facility(),old=x.sections[0],out=await collectRivieraDayAccess(x,undefined,now,read,attempt),s=out.sections[0];
 assert.match(s.visit.notes.join(" "),/för närvarande.*inte kan ta emot badgäster som inte bor på hotellet/);
 assert.match(s.visit.notes.join(" "),/Samtidigt visas fortfarande.*inte bekräftat.*kontrollera direkt/);
 assert.match(s.visit.notes.join(" "),/inte stängt bad för boende gäster/);
 assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.notices,old.notices);
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.amenities,old.amenities);
 assert.equal(s.sources.visit.url,hours);
 for(const p of rivieraDayPages){
  assert.equal(verifyRivieraDayAccess(html(p),p),true);
  assert.equal(verifyRivieraDayAccess(html(p,"Annan anläggning"),p),false);
  assert.deepEqual(await collectRivieraDayAccess(x,undefined,now,async u=>u===p.url?html(p,"Annan anläggning"):read(u),attempt),x);
 }
 const wrong=facility();wrong.sections[0].address="Annan fastighet";
 assert.deepEqual(await collectRivieraDayAccess(wrong,undefined,now,read,attempt),wrong);
});
test("bounded current restriction retention preserves actual time; changed wording retracts note",async()=>{
 const x=facility(),out=await collectRivieraDayAccess(x,undefined,now,read,attempt),s=out.sections[0];
 const cached=await collectRivieraDayAccess(x,s,"2027-01-01T18:00:00Z",async()=>assert.fail("no repeated read"),attempt);
 assert.deepEqual(cached,out);
 const retained=await collectRivieraDayAccess(x,s,later,async()=>{throw Error("transport");},attempt);
 assert.deepEqual(retained,out);
 const changed=await collectRivieraDayAccess(out,s,later,async u=>u===hours?html(byUrl.get(u),"Ändrad information"):read(u),attempt);
 assert.deepEqual(changed,x);
 const expired=await collectRivieraDayAccess(out,s,"2027-01-04T16:30:00Z",async()=>{throw Error("transport");},attempt);
 assert.deepEqual(expired,x);
});
