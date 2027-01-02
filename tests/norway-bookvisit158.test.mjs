import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {bookvisit158,applyBookvisit158Receipt,reviewedBookvisit158,norwegianBookvisit158Route} from "../scripts/norwegian-bookvisit-slots158.mjs";
import {fyriOptions158,fyriBooking158,romskogDayBooking158,romskogEveningBooking158,parseBookvisit158Response} from "../scripts/norwegian-bookvisit-browser158.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now=new Date("2027-01-02T13:15:00Z");
const date="2027-01-04";
const adult={ageGroupInfo:{isAdult:true,isChild:false},maxUnits:1,price:300};
const fyPackageId="770181dc-c6ac-4848-b319-565fc364a561";
const fyResult=()=>({currency:"NOK",extraPackagePriceSearchResults:[{addOnPackageId:fyPackageId,extraBookableAlternatives:fyriOptions158.map(({id,key})=>({addOnId:id,addOnType:"Other",available:key!=="afternoon",hasTimeSlots:false,dayAlternatives:key==="afternoon"?null:[{date:date+"T00:00:00Z",alternatives:[adult]}],alternatives:null}))}]});
const romResult=(id,type,day)=>({currency:"NOK",extraPriceSearchResults:[{addOnId:id,standaloneAddOnBookableAlternatives:{addOnId:id,addOnType:type,available:true,hasTimeSlots:false,dayAlternatives:day?[{date:date+"T00:00:00Z",alternatives:[adult]}]:null,alternatives:day?null:[adult]}}]});
test("date-specific anonymous public inventory accepts only selected-date adult quantity, never sold-out or wrong product",()=>{
 assert.deepEqual(parseBookvisit158Response(fyriBooking158,date,fyResult()),["morning","day","evening"]);
 const invalid=fyResult();invalid.extraPackagePriceSearchResults[0].extraBookableAlternatives[0].dayAlternatives[0].date="2027-01-05T00:00:00Z";
 assert.throws(()=>parseBookvisit158Response(fyriBooking158,date,invalid));
 const missing=fyResult();missing.extraPackagePriceSearchResults[0].extraBookableAlternatives.pop();
 assert.throws(()=>parseBookvisit158Response(fyriBooking158,date,missing));
 const noAdult=fyResult();noAdult.extraPackagePriceSearchResults[0].extraBookableAlternatives[0].dayAlternatives[0].alternatives=[{ageGroupInfo:{isAdult:false,isChild:true},maxUnits:1,price:100}];
 assert.deepEqual(parseBookvisit158Response(fyriBooking158,date,noAdult),["day","evening"]);
 const day="0605c738-6f4e-4d9c-aed0-27b733ae0e95",eve="eef707ce-984a-473b-8ed7-871155698575";
 assert.deepEqual(parseBookvisit158Response(romskogDayBooking158,date,romResult(day,"Spa",true)),["romDay"]);
 assert.deepEqual(parseBookvisit158Response(romskogEveningBooking158,date,romResult(eve,"Other",false)),["romEvening"]);
 assert.throws(()=>parseBookvisit158Response(romskogDayBooking158,date,romResult(eve,"Other",false)));
});
test("static reviewed slots preserve exact venue and do not claim unavailable dates or weekly recurrence",()=>{
 const d=structuredClone(seed);assert.equal(applyBookvisit158Receipt(d,seed,now.toISOString()),true);
 for(const r of bookvisit158){const f=d.facilities.find(x=>x.id===r.id),s=f.sections[0],rt=norwegianBookvisit158Route(f,now),p=reviewedBookvisit158(r);
  assert.deepEqual(s.hours,p.hours);assert.ok(rt.matches(f,s));assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"bookingRequired");assert.equal(s.sources.hours.url,r.url);
  assert.ok(s.hours.every(g=>g.validFrom===g.validTo&&g.week.filter(Boolean).length===1&&g.week.flat().filter(Boolean).every(x=>x.restricted&&x.publicBookable)));
  if(r.id==="no-fyri-pool-club"){assert.equal(s.hours[0].validFrom,"2027-01-04");assert.equal(s.hours.length,5);assert.equal(s.hours.flatMap(g=>g.week.flat()).filter(Boolean).length,18);assert.ok(s.hours.every(g=>g.bookingSlots));}
  else {assert.equal(s.hours.length,13);assert.ok(s.hours.filter(g=>g.label.startsWith("Dagspa")).every(g=>!g.bookingSlots));}
 }
 assert.equal(applyBookvisit158Receipt(d,seed,now.toISOString()),false);
 validateMarketCatalogue("no",d);
 const wrong=structuredClone(seed);for(const r of bookvisit158)wrong.facilities.find(f=>f.id===r.id).sections[0].address="Other";assert.equal(applyBookvisit158Receipt(wrong,seed,now.toISOString()),false);
 assert.equal(applyBookvisit158Receipt(structuredClone(seed),seed,"2027-01-02T18:00:00Z"),false);
});
test("full static health resolves named booking without ordinary opening or route gaps",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now,reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const health=await collectionHealth(actual,now);
 for(const r of bookvisit158){const f=actual.facilities.find(x=>x.id===r.id),s=f.sections[0],row=health.registry.find(x=>x.section===r.id);
  assert.equal(row.status,"booking",r.id);assert.ok(row.sources.some(x=>x.field==="hours"&&x.url===r.url),r.id);assert.equal(health.queue.some(x=>x.section===r.id&&x.field==="hours"),false,r.id);
  assert.ok(norwegianBookvisit158Route(f,now).matches(f,s));
 }
});
