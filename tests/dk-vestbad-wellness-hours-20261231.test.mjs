import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {availability} from "../src/availability.ts";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {vestbadEvents} from "../scripts/danish-vestbad-event-source.mjs";
import {vestbadWellnessHours,vestbadWellnessRoute,applyVestbadWellnessHours} from "../scripts/danish-vestbad-wellness-hours.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const at="2026-12-31T19:13:00.000Z",now=new Date(at),source={url:vestbadEvents,checkedAt:at};
const rows=[
  ["43737","Hverdags Wellness (kun online booking)","Man 4. jan 2027","18:00 - 20:00","DKK 175,00","8 ledige pladser"],
  ["44848","Formiddags wellness (kun online booking)","Tir 5. jan 2027","10:00 - 12:00","DKK 149,00","14 ledige pladser"],
  ["43738","Hverdags Wellness (kun online booking)","Ons 6. jan 2027","18:30 - 20:30","DKK 175,00","Optaget - 0 på venteliste"],
  ["44849","Formiddags wellness (kun online booking)","Tor 7. jan 2027","10:00 - 12:00","DKK 149,00","18 ledige pladser"],
];
const doc=(input=rows)=>'<title>Vestbad</title><table>'+input.map(([id,name,date,time,price,status])=>{
  const slot="Wellness: Wellnesslokale"+time+"<br>"+status+'<span class="strong">'+price+'</span>';
  return '<tr class="infinite-item" id="item'+id+'"><td class="liste_wide min992"><span class="strong">'+name+'</span>'+date+time+'</td>'+
  '<td class="liste_wide min992 holdinfo">'+slot+'</td><td class="liste_medium min640 holdinfo">'+slot+'</td>'+
  '<td><div class="holdinfo"><span class="strong">'+name+'</span>'+date+time+'Wellness: Wellnesslokale<br>'+status+
  '<span class="strong">'+price+'</span></div></td></tr>';
}).join("")+"</table>";
const target=()=>structuredClone(seed.facilities.find(f=>f.id==="dk-vestbad"));

test("Vestbad advertises only exact positive public events, with no free-space claim or walk-in admission",()=>{
  const f=target(),before=structuredClone(f);
  assert.equal(vestbadWellnessRoute(f,now).due,true);
  const s=applyVestbadWellnessHours(f,doc(),at);
  const expected=["2027-01-04","2027-01-05","2027-01-07"];
  assert.deepEqual(s.hours.map(h=>h.validFrom),expected);
  assert.ok(s.hours.every(h=>h.bookingSlots&&h.facilityOnly&&h.validFrom===h.validTo&&h.week.flat().filter(Boolean)
    .every(i=>i.restricted&&i.publicBookable)));
  assert.ok(!JSON.stringify(s.hours).includes("ledige pladser"));
  assert.deepEqual(f.sections.slice(0,2),before.sections.slice(0,2));
  for(const k of ["amenities","admission","visit","booking","pools","exceptions"])assert.deepEqual(s[k],before.sections[2][k]);
  const result=availability(f,now,true,[s],{date:"2026-12-31",minute:1220,localToday:"2026-12-31"});
  assert.equal(result.kind,"booking");assert.equal(result.date,expected[0]);
  assert.equal(vestbadWellnessRoute(f,new Date("2026-12-31T20:13:00Z")).due,false);
  assert.equal(vestbadWellnessRoute(f,new Date("2026-12-31T20:43:00Z")).due,true);
  assert.equal(vestbadWellnessRoute(f,new Date("2027-01-08T12:00:00Z")),undefined);
  validateMarketCatalogue("dk",{...seed,cardThumbnails:undefined,facilities:[f]});
});
test("waitlisted, cancelled or past events never become public bookable; changed source copies fail closed",()=>{
  const f=target();
  const dropped=rows.map((r,i)=>i===0?[...r.slice(0,5),"Aflyst"]:r);
  assert.deepEqual(vestbadWellnessHours(doc(dropped),source).map(h=>h.validFrom),["2027-01-05","2027-01-07"]);
  const full=rows.map(r=>[...r.slice(0,5),"Optaget - 0 på venteliste"]);
  assert.deepEqual(vestbadWellnessHours(doc(full),source),[]);
  assert.deepEqual(vestbadWellnessHours(doc(),{...source,checkedAt:"2027-01-04T17:00:00Z"}).map(h=>h.validFrom),["2027-01-05","2027-01-07"]);
  for(const html of [doc().replace("8 ledige pladser","7 ledige pladser"),doc().replace("DKK 175,00","DKK 176,00"),
    doc().replace("Wellness: Wellnesslokale","Svømmehal: Stort bassin"),doc().replace('id="item43737"','id="item43737" hidden'),
    doc().replace("8 ledige pladser","Tilmelding lukket"),doc().replaceAll("8 ledige pladser","8 ledige pladser ikke til salg"),doc().replace("Hverdags Wellness (kun online booking)","Privat Wellness")]){
    const before=structuredClone(f);
    assert.throws(()=>applyVestbadWellnessHours(f,html,at));
    assert.deepEqual(f,before);
  }
  f.sections[2].reservationOnly=false;
  assert.equal(vestbadWellnessRoute(f,now),undefined);
});
test("actual collector planning has a separate route; booking success survives unrelated public timetable failure",async()=>{
  const f=target(),single={...seed,cardThumbnails:undefined,facilities:[f]},plans=[];
  await refreshNordicCatalogue(single,{now,plan:(...r)=>plans.push(r),report:()=>{},fetchImpl:()=>{throw Error("unexpected network");}});
  assert.ok(plans.some(p=>p[0]==="dk-vestbad-wellness"&&p[1]==="hours"&&p[3]===vestbadEvents));
  assert.ok(plans.some(p=>p[0]==="dk-vestbad"&&p[1]==="hours"&&p[3].endsWith("?side=14")));
  const calls=[];
  const actual=await refreshNordicCatalogue(single,{now,report:()=>{},download:async u=>{
    if(u===vestbadEvents){calls.push(u);return doc();}throw Error("unrelated unavailable");
  },fetchImpl:async()=>new Response("",{status:404})});
  assert.equal(calls.length,1);assert.equal(actual.facilities[0].sections[2].hours.length,3);
  assert.deepEqual(actual.facilities[0].sections.slice(0,2).map(s=>s.hours),f.sections.slice(0,2).map(s=>s.hours));
  validateMarketCatalogue("dk",actual);
});
