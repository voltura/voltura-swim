import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import {applyVenjanSpring,parseVenjanSpringAdmission,venjanSpringUrl} from "../scripts/venjan-spring-2027.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
import admissions from "../data/admission-sources.json" with {type:"json"};
const venue=venues.find(v=>v.id==="venjans-simhall"),today="2027-01-01",stamp=today+"T17:50:00Z";
const html="<p>Dambad: Torsdagar 17-20</p><p>Herrbad: Fredagar 17-20</p><p>Familjebad: Första Lördagen varje månad 11-14</p>" +
 "<p>(i regel är det ovanstående öppettider som gäller, men inte vid t.ex. röda dagar, se annonsering på Simhallen)</p>";
const soft=async(_,fn)=>{try{return await fn()}catch{return undefined}};
const fresh=()=>parseRegistered(venue,html,html,today,stamp);
test("Venjan 2027 dated edition supersedes generic future dates while preserving holiday unknowns",()=>{
 const f=fresh(),s=applyVenjanSpring(f.sections[0],stamp,today),swim=s.hours.find(g=>g.validFrom==="2027-01-11");
 assert.equal(s.hours[0].validTo,"2026-12-31");
 for(const day of ["2027-01-01","2027-01-02","2027-01-06","2027-01-08"])assert.equal(hoursFor(s,swim,day),null);
 assert.deepEqual(hoursFor(s,swim,"2027-01-16"),[{start:660,end:840,note:"Familjebad"}]);
 assert.deepEqual(hoursFor(s,swim,"2027-01-23"),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-03-24"),[{start:1020,end:1200,note:"Herrbad"}]);
 assert.deepEqual(hoursFor(s,swim,"2027-03-26"),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-05-05"),[{start:1020,end:1200,note:"Dambad"}]);
 assert.deepEqual(hoursFor(s,swim,"2027-05-06"),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-06-05"),[{start:660,end:840,note:"Familjebad"}]);
 assert.equal(hoursFor(s,swim,"2027-06-11"),null);
 assert.match(s.notices.find(n=>n.url===venjanSpringUrl).text,/30 kr/);
 assert.equal(s.admission,f.sections[0].admission);
 const changed=applyVenjanSpring(f.sections[0],stamp,today,false);
 assert.equal(changed.hours.some(g=>g.validFrom==="2027-01-11"),false);
 assert.equal(changed.notices.some(n=>n.url===venjanSpringUrl),false);
});
test("Venjan 2027 rates are not effective Jan1 and changed source fails closed",async()=>{
 const f=fresh();let requested=[];
 await refreshAdmission([f],admissions,new Map(),async u=>{requested.push(u);return html},soft,stamp,today);
 assert.ok(!requested.includes(venjanSpringUrl));
 assert.ok(!f.sections[0].admission?.some(a=>a.url===venjanSpringUrl));
 const r=admissions[venue.id].find(r=>r.url===venjanSpringUrl);
 assert.throws(()=>parseVenjanSpringAdmission(html,r,"2027-01-11"));
 assert.throws(()=>parseVenjanSpringAdmission(html,r,today));
});
test("registered import actually applies Venjan reviewed future edition",async()=>{
 const raw=await importRegistered(async u=>{if(u===venue.url)return html;throw Error("offline")},soft,{facilities:[fresh()]},stamp,today);
 const s=raw.find(f=>f.id===venue.id)?.sections[0];
 assert.ok(s?.hours.some(g=>g.validFrom==="2027-01-11"&&g.source.url===venjanSpringUrl));
});
test("Venjan programme remains available June 1–10, not carried into next edition",()=>{
 const date="2027-06-01",s=parseRegistered(venue,html,html,date,date+"T12:00:00Z").sections[0];
 const next=applyVenjanSpring(s,date+"T12:00:00Z",date);
 const swim=next.hours.find(g=>g.validFrom==="2027-01-11");
 assert.ok(swim);
 assert.deepEqual(hoursFor(next,swim,"2027-06-10"),[{start:1020,end:1200,note:"Dambad"}]);
 assert.equal(hoursFor(next,swim,"2027-06-11"),null);
});
test("Leksand park gate dates are not inferred waterland entry intervals",()=>{
 const v=venues.find(v=>v.id==="leksand-sommarland");
 const main="<main><div><h2>Öppettider för sommaren 2027</h2><span><p>12-13 juni: 10.00 – 16.00</p><p>19 juni: 10.00 – 18.00</p><p>20 juni: 10.00 – 16.00</p><p>26 juni – 9 juli: 10.00 – 17.00</p><p>10 juli – 8 augusti: 10.00 – 18.00</p><p>9 augusti – 14 augusti: 10.00 – 17.00</p></span></div></main>";
 const facts="<main><p>Tänk på att badet stänger kl 17:30 under högsäsong.</p></main>";
 const s=parseRegistered(v,main,facts,today,stamp).sections[0],entry=s.hours.find(g=>g.kind==="entry"),swim=s.hours.find(g=>g.kind==="swim");
 assert.equal(s.closure.to,"2027-06-11");
 assert.deepEqual(hoursFor(s,entry,"2027-07-11"),[{start:600,end:1080}]);
 assert.equal(hoursFor(s,swim,"2027-07-11"),null);
 assert.deepEqual(hoursFor(s,swim,"2027-06-14"),[]);
 assert.match(swim.notes.join(" "),/17.30/);
 const blank=parseRegistered(v,main,"<main></main>",today,stamp).sections[0];
 assert.equal(hoursFor(blank,blank.hours.find(g=>g.kind==="swim"),"2027-07-11"),null);
 assert.ok(!blank.hours.find(g=>g.kind==="swim").notes.join(" ").includes("17.30"));
});
