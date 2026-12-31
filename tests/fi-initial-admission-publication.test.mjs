import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishMissingTickets } from "../scripts/fi-missing-tickets.mjs";
import { finnishTicketTables } from "../scripts/fi-ticket-tables.mjs";
import { solbackaCourseTicket } from "../scripts/fi-solbacka-course-ticket.mjs";
import { finnishTicketPages, finnishTicketInitialPublicationAge, applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { finnishAdmissionRecoveryGroups, boundedPageActivationFetch } from "../scripts/fi-admission-recovery.mjs";
import { fetchFinnishAdmissionRecoveryPage, finnishPlainAdmissionSource } from "../scripts/fi-browser-source.mjs";

const seed=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T17:00:00Z", old="2026-12-30T00:00:00Z";
const items=[...finnishMissingTickets.filter(x=>["fi-kampin-liikuntakeskuksen-uima-allas","fi-kiikoisten-rantasauna-sastamala","fi-viola-kodin-uima-allas"].includes(x.section)),solbackaCourseTicket];
function facility(item,admission=item.initialAdmission){
 const f=structuredClone(seed.facilities.find(x=>x.id===(item.facility??item.section)));
 const s=f.sections.find(x=>x.id===item.section);
 Object.assign(f,{name:item.owner??f.name,municipalityCode:item.code});
 if(item.operator!==undefined)f.operator=item.operator;
 Object.assign(s,{id:item.section,name:item.name,address:item.address,website:item.website,environment:item.environment,reservationOnly:item.reservationOnly,admission:structuredClone(admission)});
 delete s.closure;delete s.nonPublicAccess;delete f.upcoming;
 return f;
}
function catalogue(facilities){return {...seed,facilities};}
test("Four current initial publication sources are eligible, bounded, rotated; edits, closures, custom and old work excluded",()=>{
 assert.equal(items.length,4);
 const c=catalogue(items.map(i=>facility(i)));
 const seen=new Set();
 for(let i=0;i<4;i++){
   const when=new Date(Date.parse(at)+i*1800000).toISOString();
   const groups=finnishAdmissionRecoveryGroups(c,when);
   const initial=groups.filter(g=>g.initial&&!g.linkedInitial);
   assert.equal(initial.length,2);
   assert.ok(initial.every(g=>!g.effective&&!g.bundle&&!g.custom));
   assert.ok(groups.filter(g=>g.linkedInitial).length<=1);
   assert.ok(groups.reduce((sum,g)=>sum+(g.bundle||g.linkedInitial?2:1),0)<=8);
   for(const g of initial)seen.add(g.url);
 }
 assert.equal(seen.size,4);
 for(const item of items){
   const f=facility(item),s=f.sections[0];
   assert.ok(finnishTicketInitialPublicationAge(item,s,at)!==undefined);
   assert.equal(finnishTicketInitialPublicationAge({...item,from:"2027-01-01"},s,at),undefined);
   assert.equal(finnishTicketInitialPublicationAge({...item,checkedAt:old},s,at),undefined);
   assert.equal(finnishTicketInitialPublicationAge({...item,read:()=>{}},s,at),undefined);
   s.admission=[{title:"Independent correction",prices:["8 €"],url:item.url,checkedAt:old}];
   assert.equal(finnishTicketInitialPublicationAge(item,s,at),undefined);
   const closed=facility(item);closed.sections[0].closure={reason:"Closed"};
   assert.ok(!finnishAdmissionRecoveryGroups(catalogue([closed]),at).some(g=>g.initial));
 }
});
test("First publication spends at most two of eight units and preserves ordinary fairness",()=>{
 const ordinary=[],urls=new Set();
 for(const item of finnishTicketTables){
   if(item.from||item.read||item.reservationOnly||urls.has(item.url)||!finnishPlainAdmissionSource(item.url)||!(item.updated??item.offers)?.length)continue;
   const f=facility(item,(item.updated??item.offers).map(row=>({...row,url:item.url,checkedAt:old})));
   if(!finnishAdmissionRecoveryGroups(catalogue([f]),at).length)continue;
   ordinary.push(f);urls.add(item.url);if(ordinary.length===16)break;
 }
 assert.equal(ordinary.length,16);
 const c=catalogue([...items.map(i=>facility(i)),...ordinary]);
 for(let i=0;i<8;i++){
   const groups=finnishAdmissionRecoveryGroups(c,new Date(Date.parse(at)+i*1800000).toISOString());
   assert.ok(groups.reduce((sum,g)=>sum+(g.bundle||g.linkedInitial?2:1),0)<=8);
   assert.ok(groups.filter(g=>g.initial&&!g.linkedInitial).length<=2);
   assert.ok(groups.filter(g=>g.linkedInitial).length<=1);
   assert.ok(groups.filter(g=>!g.initial&&!g.effective&&!g.custom).length>=5);
   if(i%2===1)assert.ok(!groups[0].initial);
 }
});
test("Live exact already-reviewed missing public purchases install in one bounded GET each",{
 skip:process.env.VOLTURA_LIVE_FI_INITIAL_PUBLICATION!=="1",
},async()=>{
 for(const item of items){
   const f=facility(item),s=f.sections[0],p=finnishTicketPages("fi",f,at,true).find(p=>p.item===item);
   assert.ok(p);
   let calls=0;
   const fetchImpl=boundedPageActivationFetch((url,options)=>{calls++;return fetch(url,options)},item.url,performance.now()+8000,()=>true);
   const html=await fetchFinnishAdmissionRecoveryPage(item.url,{fetchImpl,retries:0,timeoutMs:8000});
   assert.equal(calls,1);
   assert.equal(applyFinnishTicketPage(p,s,html,at),true);
   assert.ok(s.admission.every(r=>r.prices?.length&&r.checkedAt===at));
   assert.equal(finnishTicketInitialPublicationAge(item,s,at),undefined);
   assert.throws(()=>fetchImpl(item.url),/budget/);
 }
});
