import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { parseMossbyPasses, mossbyWeekday, mossbyWeekend } from "../scripts/swedish-mossbylund-passes.mjs";
import { hoursFor } from "../src/availability.ts";

const weekdayDescription = "09.00 – 14.00\r\n\r\nVarm inomhuspool.\r\n\r\nSpa 9.00 - 14.00";
const weekendDescription = "10.00 – 14.00 \r\n\r\nVarm inomhuspool. Perfekt för en lördag eller söndag.\r\n\r\nSpa 10.00 – 14.00";
const page = (url, name, description) => load('<link rel="canonical" href="' + url + '"><h1>' + name + '</h1>' +
  [{ "@type":"LodgingBusiness",name:"Hotell Mossbylund",url,address:{streetAddress:"Mossbystrand",addressLocality:"Skivarp"} },
   { "@type":"Product",name,description }].map(x=>'<script type="application/ld+json">'+JSON.stringify(x)+'</script>').join(""));
const venue = { id:"mossbylund-spa", reservationOnly:true, hoursCalendarUrl:mossbyWeekend };
const source = {url:mossbyWeekday,checkedAt:"2026-12-12T19:04:54.139Z"};
const wd = page(mossbyWeekday,"Vardagsspa",weekdayDescription);
const we = page(mossbyWeekend,"Helgspa",weekendDescription);
const replay = (a=wd,b=we,today="2026-12-12")=>parseMossbyPasses(a,venue,source,today,b);

test("Mossbylund uses exact weekday and weekend day passes, not holiday or hotel envelopes",()=>{
  const parsed = replay(), [group] = parsed.hours;
  assert.equal(parsed.hours.length,1);
  assert.deepEqual(group.week[0],[{start:540,end:840,restricted:true,publicBookable:true}]);
  assert.deepEqual(group.week[6],[{start:600,end:840,restricted:true,publicBookable:true}]);
  assert.equal(hoursFor({...parsed,holidays:[]},group,"2026-12-28"),null);
  assert.equal(hoursFor({...parsed,holidays:[]},group,"2027-01-06"),null);
  assert.deepEqual(hoursFor({...parsed,holidays:[]},group,"2027-01-07"),group.week[0]);
  assert.deepEqual(replay(wd,we,"2027-01-07").exceptions,[]);
  assert.throws(()=>replay(wd,page(mossbyWeekend,"Hotellpaket",weekendDescription)),/Unverified/u);
  assert.throws(()=>replay(wd,page(mossbyWeekend,"Helgspa",weekendDescription.replace("Spa 10.00","Spa 09.00"))),/Unverified/u);
  assert.throws(()=>replay(we,wd),/Unverified/u);
});
