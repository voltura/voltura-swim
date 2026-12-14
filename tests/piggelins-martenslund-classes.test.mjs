import { collectPiggelinsClasses, piggelinsClassDates } from "../scripts/piggelins-martenslund-classes.mjs";
import test from "node:test";
import assert from "node:assert/strict";
const index="https://www.piggelins.se/anmalan/", course="https://dinkurs.se/users/489/forms/eventlist.asp?position=513";
const linked='<link rel="canonical" href="'+index+'"><iframe src="about:blank" data-litespeed-src="'+course+'"></iframe>';
const row=(place,date)=>"<tr><td>Måndagar 09:30 - Krabban Kursstart: "+date+"</td><td>"+place+"</td><td>9 ggr</td><td>2110 kr</td><td>BOKA HÄR</td></tr>";
const html='<table class="dinkurs_table">'+row("Mårtenslund, Lund","18 Jan 2027")+row("Södra Sandby","19 Jan 2027")+"</table>";
test("Piggelins verifies a dated Mårtenslund lesson without adding public swim hours",async()=>{
  const today="2026-12-13",checkedAt=today+"T08:29:00Z";
  const id="piggelins-martenslund";
  assert.deepEqual(piggelinsClassDates(linked,html,today,id),["2027-01-18"]);
  assert.deepEqual(piggelinsClassDates(linked,html,"2027-01-19",id),[]);
  assert.throws(()=>piggelinsClassDates(linked.replace("position=513","position=514"),html,today,id));
  const section={id,amenities:{},hours:[]};
  const get=async(url,format)=>url===index?linked:format==="bytes"?Uint8Array.from([...html].map(c=>c.charCodeAt(0))):undefined;
  const safe=async(_u,read)=>{try{return await read();}catch{return undefined;}};
  await collectPiggelinsClasses(section,undefined,get,safe,checkedAt,today);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:index,checkedAt}});
  assert.equal(section.visit.links[0].url,index);
  assert.deepEqual(section.hours,[]);
  const outage={id,amenities:{},hours:[]};
  await collectPiggelinsClasses(outage,section,async()=>{throw new Error("Offline");},safe,today+"T10:00:00Z",today);
  assert.deepEqual(outage.amenities.classes,section.amenities.classes);
});

test("Rönnen's exact bookable Pingvinen course supplies classes but never public hours",async()=>{
  const id="piggelins-ronnen", today="2026-12-14", checkedAt=today+"T08:30:00Z";
  const own=linked.replace("position=513","position=516");
  const programme=('<table class="dinkurs_table">'+row("Rönnen, Malmö","21 Jan 2027")+
    row("Mårtenslund, Lund","18 Jan 2027")+"</table>").replaceAll("Krabban","Pingvinen");
  assert.deepEqual(piggelinsClassDates(own,programme,today,id),["2027-01-21"]);
  assert.deepEqual(piggelinsClassDates(own,programme,"2027-01-22",id),[]);
  assert.deepEqual(piggelinsClassDates(own,programme.replace("BOKA HÄR","Fullbokat"),today,id),[]);
  assert.throws(()=>piggelinsClassDates(linked,programme,today,id),/operator link/u);
  const section={id,amenities:{classes:{available:null}},hours:[],reservationOnly:true};
  const safe=async(_u,read)=>{try{return await read();}catch{return undefined;}};
  const get=async(url,format)=>{
    if(url===index)return own;
    assert.equal(url,course.replace("513","516"));
    assert.equal(format,"bytes");
    return Buffer.from(programme,"latin1");
  };
  await collectPiggelinsClasses(section,undefined,get,safe,checkedAt,today);
  assert.deepEqual(section.amenities.classes,{available:true,source:{url:index,checkedAt}});
  assert.deepEqual(section.hours,[]);
  assert.equal(section.reservationOnly,true);
  assert.match(section.visit.links[0].title,/Rönnen/u);
});
