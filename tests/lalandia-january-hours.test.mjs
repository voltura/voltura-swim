import test from "node:test";
import assert from "node:assert/strict";
import { lalandiaJanuaryRoute, parseLalandiaJanuary } from "../scripts/lalandia-holiday-hours.mjs";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { availability, plannedSwimWindows } from "../src/availability.ts";
const now=new Date("2026-12-31T10:30:00Z");
const names=["Thursday 31. December","Friday 1. January","Saturday 2. January","Sunday 3. January","Monday 4. January","Tuesday 5. January","Wednesday 6. January","Thursday 7. January","Friday 8. January","Saturday 9. January","Sunday 10. January","Monday 11. January","Tuesday 12. January","Wednesday 13. January","Thursday 14. January","Friday 15. January"];
const timings=[
  ["09:30 - 16:30","10:00 - 19:30","09:30 - 19:30","09:30 - 17:30",...Array(4).fill("10:00 - 17:30"),"09:30 - 19:30","09:30 - 19:30","09:30 - 15:30",null,null,null,"15:00 - 19:30","09:30 - 19:30"],
  ["08:00 - 15:30","09:00 - 18:30","09:00 - 18:30","09:00 - 17:00",...Array(4).fill("10:00 - 17:30"),"09:00 - 18:30","09:00 - 18:30","09:00 - 15:30",null,null,null,"15:00 - 18:30","09:00 - 18:30"],
  ["10:00 - 15:30","10:00 - 19:30","10:00 - 19:30","10:00 - 17:00",...Array(4).fill("10:00 - 17:00"),"10:00 - 19:30","10:00 - 19:30","10:00 - 14:30",null,null,null,"15:15 - 19:30","10:00 - 19:30"],
];
const row=(title,when)=>`<div class="opening_hours_column_wrapper"><div class="opening_hours_column"><p>${title}</p></div><div class="opening_hours_column opening_hours_right"><p>${when}</p></div></div>`;
const fixture=timings.map(times=>`<section class="opening-hours-events">${names.map((name,i)=>times[i]?
  `<div class="oh_date"><p class="dark manchet">${name}</p></div><div class="opening_hours_bg">${row("The Aquadome Shop","07:00 - 21:00")}${row("The Aquadome<sup>™</sup>",times[i])}</div>`:
  `<div class="oh_date"><div><p>${name}</p></div></div><div class="row collapseall"><p>Lalandia is closed today</p></div>`).join("")}</section>`);
const makeSeed=()=>({...structuredClone(seed),facilities:structuredClone(seed.facilities.filter(f=>f.id.startsWith("dk-lalandia-")))});
function routes(data,date=now){return data.facilities.map(f=>lalandiaJanuaryRoute(f,date));}
async function refresh(data, inputs=fixture, date=now){
  const urls=routes(data,date).map(r=>r.url);
  return refreshNordicCatalogue(data,{now:date,report:()=>{},fetchImpl:async url=>{
    const i=urls.indexOf(url);return i<0?new Response("",{status:404}):new Response(inputs[i],{status:200});
  }});
}
test("Lalandia January is a bounded continuation of the exact holiday edition, no implied ticket access",async()=>{
  const data=makeSeed();assert.ok(routes(data).every((r,i)=>r.matches(data.facilities[i],data.facilities[i].sections[0])));
  const result=await refresh(data);
  assert.ok(isCatalogue(result));
  for(const [i,f] of result.facilities.entries()){
    const s=f.sections[0];
    assert.equal(s.hours[0].validTo,"2027-01-15");
    assert.equal(s.hours[0].validFrom,"2026-12-31");
    assert.equal(s.exceptions.length,16);
    const closed=s.exceptions.filter(e=>!e.intervals.length);
    assert.deepEqual(closed.map(e=>e.from),["2027-01-11","2027-01-12","2027-01-13"]);
    assert.ok(closed.every(e=>!e.unconfirmed));
    assert.ok(s.exceptions.filter(e=>e.intervals.length).every(e=>e.unconfirmed&&e.intervals.every(v=>v.restricted)));
    assert.equal(plannedSwimWindows(s,s.hours[0],now,{date:"2027-01-02",minute:660,duration:30}).length,0);
    assert.equal(availability(f,now,true,[s],{date:"2027-01-02",minute:660,duration:30}).kind,"unconfirmed");
    assert.deepEqual(s.exceptions.slice(0,2),data.facilities[i].sections[0].exceptions.slice(-2));
    const next=new Date("2026-12-31T10:31:00Z");
    assert.equal(lalandiaJanuaryRoute(f,next).matches(f,s),true);
    assert.equal(lalandiaJanuaryRoute(f,new Date("2027-01-16T00:00:00Z")).matches(f,s),false);
  }
});
test("Lalandia refuses missing closure evidence, wrong resort, hidden rows and unrelated prior schedules",async()=>{
  const data=makeSeed();
  for(const [i,f] of data.facilities.entries()){
    const r=lalandiaJanuaryRoute(f,now),source={url:r.url,checkedAt:now.toISOString()};
    assert.throws(()=>parseLalandiaJanuary(fixture[i].replace("Lalandia is closed today","No programme available"),source,f.id),/closure changed/);
    assert.throws(()=>parseLalandiaJanuary(fixture[(i+1)%3],source,f.id),/interval or resort/);
    assert.throws(()=>parseLalandiaJanuary(fixture[i].replace('class="oh_date"','hidden class="oh_date"'),source,f.id),/structure changed/);
    const changed=structuredClone(f);changed.sections[0].exceptions.push({from:"2027-02-01",to:"2027-02-01",kind:"swim",intervals:[]});
    assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  const result=await refresh(data,[fixture[1],fixture[1].replace("Lalandia is closed today",""),fixture[2]]);
  assert.deepEqual(result.facilities[0].sections[0].hours,data.facilities[0].sections[0].hours);
  assert.deepEqual(result.facilities[1].sections[0].hours,data.facilities[1].sections[0].hours);
  assert.equal(result.facilities[2].sections[0].hours[0].validTo,"2027-01-15");
});
