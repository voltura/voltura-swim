import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/registered-venues.json" with {type:"json"};
import rules from "../data/admission-sources.json" with {type:"json"};
import {parseRegistered,importRegistered} from "../scripts/registered.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {parseRegisteredBooking127} from "../scripts/swedish-registered-booking-admission-127.mjs";
const id="kramforsviken-bastu",v=registry.find(v=>v.id===id),stamp="2027-01-02T02:00:00Z",today=stamp.slice(0,10);
const scoped="Vedeldad bastu, 3 timmar Bokningsbara tider, alla dagar i veckan, året runt: kl. 11.00 – 14.00 kl. 14.30 – 17.30 kl. 18.00 – 21.00 – Ta med egen ved och värm upp bastun själva 500:- – Vi värmer upp bastun och ställer fram ved att fortsätta elda med 1000:- Priserna gäller för upp till 4 personer, därefter 200:- tillägg per person. Bastun är lämplig för upp till 8 personer.";
const expected=["Egen ved och uppvärmning: 500 kr","Förvärmd bastu med ved: 1000 kr","Tillägg per person över fyra: 200 kr"];
const html=(text=scoped,url=v.url)=>'<html><head><title>Kramforsviken Camping & Båthamn</title><link rel="canonical" href="'+url+'"></head><body><main>'+text+' HYR KANOT 300:-</main></body></html>';
const attempt=async(_,work)=>{try{return await work()}catch{return undefined;}};
test("Exact current independent new Kramforsviken sauna keeps location, booking, and natural river separate",()=>{
 const h=html(),f=parseRegistered(v,h,h,today,stamp),s=f.sections[0];
 assert.equal(f.id,id);assert.deepEqual(s.location,[62.9395,17.7753]);assert.equal(s.reservationOnly,true);
 assert.deepEqual(s.pools,[]);assert.equal(s.hours.length,1);assert.ok(s.hours[0].facilityOnly&&s.hours[0].weeklyBookingSlots);assert.deepEqual(s.hours[0].week,Array.from({length:7},()=>[{start:660,end:840,restricted:true,publicBookable:true},{start:870,end:1050,restricted:true,publicBookable:true},{start:1080,end:1260,restricted:true,publicBookable:true}]));assert.deepEqual(s.sources.hours,{url:v.url,checkedAt:stamp});assert.equal(s.amenities.sauna.available,true);
 assert.equal(s.amenities.gym.available,null);assert.equal(s.amenities.hotTub.available,null);
 assert.deepEqual(s.admission[0].prices,expected);assert.ok(s.visit.notes.some(n=>n.includes("campingområdet")));
 assert.throws(()=>parseRegistered(v,html(scoped.replace("upp till 4","upp till 6")),html(),today,stamp),/Incomplete|scope|changed|Unexpected/i);
 assert.throws(()=>parseRegistered(v,html(scoped,"https://wrong.example"),html(),today,stamp),/Unexpected/i);
});
test("Registered imports retain current admission after the actual common admission sweep",async()=>{
 const h=html();const fs=await importRegistered(async u=>{if(u===v.url)return h;throw Error("offline unrelated");},attempt,{facilities:[]},stamp,today);
 const own=fs.filter(f=>f.id===id);assert.equal(own.length,1);const f=own[0],s=f.sections[0];
 await refreshAdmission([f],rules,new Map(),async u=>{assert.equal(u,v.url);return h;},attempt,stamp,today);
 assert.deepEqual(s.admission[0].prices,expected);assert.deepEqual(s.admission[0].terms.length,1);
 assert.equal(s.admission[0].scope,"Hela bastun, upp till fyra personer");
 const c={version:1,market:"se",generatedAt:stamp,directories:[],facilities:[f]};assert.ok(isCatalogue(c));
 const q=await collectionHealth(c,new Date(stamp));assert.ok(q.queue.every(x=>x.section===id));assert.equal(q.queue.length,10);
 // Changed price is parsed only inside the same explicit whole-hire terms.
 const changed=html(scoped.replace("500:-","550:-"));assert.equal(parseRegisteredBooking127(changed,rules[id][0]).prices[0],"Egen ved och uppvärmning: 550 kr");
 assert.throws(()=>parseRegisteredBooking127(html(scoped+scoped),rules[id][0]),/Incomplete/);
 const copy=structuredClone(f);copy.id="other-sauna";
 await refreshAdmission([copy],rules,new Map(),async()=>assert.fail("wrong product must not fetch"),attempt,stamp,today);
 assert.equal(copy.sections[0].admission,undefined);
});
test("Previously registered Castor and Lannalodge exact public admission survive common refresh",async()=>{
 for(const [section,facility,parts,prices] of [
  ["folkbastu-castor-pollux","folkbastu-castor-pollux",["Just nu står Castor & Pollux nedanför Eriksdalsbadet i Årstaviken, Södermalm, Stockholm.","Bastuvagnarna Castor & Pollux står öppna för alla att bada bastu i","154-224 kronor för bokning av en plats på ett gemensamt bastupass och 1540-2240 kronor för bokning av en hel bastu."],["Plats på gemensamt bastupass: 154–224 kr","Hel bastu: 1 540–2 240 kr"]],
  ["lannalodge-spa","lannalodge",["spaentré från 150 kr per person","I vår spa- och wellness avdelning hittar ni följande upplevelser","Varm pool med infinity"],["Spaentré från 150 kr/person"]]
 ]){
  const r=rules[section][0],f={id:facility,name:facility,sections:[{id:section}]};
  await refreshAdmission([f],rules,new Map(),async u=>{assert.equal(u,r.url);return html(parts.join(" "),r.url);},attempt,stamp,today);
  assert.deepEqual(f.sections[0].admission[0].prices,prices);
 }
});
test("Live Kramforsviken named current rates match owner and survive real admission sweep",{skip:!process.env.VOLTURA_LIVE_KRAMFORSVIKEN},async()=>{
 const h=await fetchNordicSource(v.url,{retries:0});const f=parseRegistered(v,h,h,today,stamp);const faults=[];
 await refreshAdmission([f],rules,new Map(),async()=>h,async(_,work)=>{try{return await work()}catch(e){faults.push(e.message);}},stamp,today);
 assert.deepEqual(faults,[]);assert.deepEqual(f.sections[0].admission[0].prices,expected);
});
