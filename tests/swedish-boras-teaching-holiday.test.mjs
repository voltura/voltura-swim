import test from "node:test";
import assert from "node:assert/strict";
import {borasTeachingHoliday,borasTeachingSchedule} from "../scripts/boras-teaching-holiday.mjs";
import {addDays} from "../src/availability.ts";
const today="2026-12-13", at="2026-12-13T06:40:00Z";
const rows=Array.from({length:24},(_,i)=>{
 const iso=addDays("2026-12-18",i), month=iso.slice(5,7)==="12"?"december":"januari";
 return "<p>"+Number(iso.slice(8))+" "+month+"</p>"+(iso==="2026-12-24"?"<ul><li>Stängt</li></ul>":
   "<ul><li>Klockan 06.30-06.50</li></ul><ul><li>Klockan 07.00-07.45*</li><li>Klockan 07.45-20.30</li></ul>");
}).join("");
const fixture='<h1 id="h-Schemaundervisningsbassangjullov18december10januari">Schema undervisningsbassäng jullov 18 december - 10 januari</h1>'+
  '<div id="svid12_2e63e6881969f7c3e771fa25"><p>Här ser du när undervisningsbassängen är ledig.</p></div>'+
  '<div id="svid12_6b9461e619afcc9519375251"><div class="sv-text-portlet-content">'+rows+'</div></div>'+
  '<p>Senast ändrad: 25 november, 2026</p>';
test("Stadsparksbadet exposes only the free intervals of its specific teaching-pool schedule",()=>{
 const schedule=borasTeachingHoliday(fixture,undefined,today,at);
 assert.equal(schedule.url,borasTeachingSchedule);
 assert.equal(schedule.from,"2026-12-18");
 assert.equal(schedule.to,"2027-01-10");
 assert.deepEqual(schedule.windows.filter(w=>w.date==="2026-12-18").map(w=>[w.start,w.end,w.publicLanes]),[[390,410,null],[465,1230,null]]);
 assert.equal(schedule.windows.some(w=>w.date==="2026-12-24"),false);
 assert.equal(schedule.windows.length,46);
 const prior={schedules:[schedule]};
 const changed=fixture.replace("<p>20 december</p>","<p>21 december</p>");
 assert.equal(borasTeachingHoliday(changed,prior,today,"2026-12-13T07:40:00Z"),schedule);
 assert.equal(borasTeachingHoliday(undefined,prior,today,"2026-12-13T07:40:00Z"),schedule);
 assert.equal(borasTeachingHoliday(fixture,prior,"2027-01-11","2027-01-11T00:00:00Z"),undefined);
});
