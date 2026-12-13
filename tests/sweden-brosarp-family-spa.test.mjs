import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import {hoursFor, generallyBookable} from "../src/availability.ts";
import {brosarpFamilySpa} from "../scripts/brosarp-holiday.mjs";
const url="https://www.gastis.se/spa", source={url,checkedAt:"2026-12-13T10:52:00Z"};
const html='<link rel="canonical" href="'+url+'"><div id="comp-lcjp0zns"><p>JULLOVSPA</p><p>jullovet; 4 &amp; 5 januari 2027</p><p>ENTRÉ TILL SPA</p><p>Fyra tider att välja mellan:</p><p>09:00-11:30<br>09:30-12:00<br>10:00-12:30<br>10:30-13:00</p><p>Barn 4-11 år - 225kr<br>Barn över 11 år och vuxna - 395kr</p></div>';
const read=(h=html,date="2026-12-13")=>brosarpFamilySpa(load(h),source,date);
test("Brösarp exposes only separately bookable family slots on Jan 4 and 5",()=>{
 const {group,exceptions}=read(); const section={exceptions,holidays:[]};
 const intervals=hoursFor(section,group,"2027-01-04");
 assert.deepEqual(intervals.map(({start,end})=>[start,end]),[[540,690],[570,720],[600,750],[630,780]]);
 assert(intervals.every(generallyBookable));
 assert(group.bookingSlots);
 assert.equal(hoursFor(section,group,"2027-01-03"),null);
 assert.deepEqual(hoursFor(section,group,"2027-01-05"),intervals);
 assert.deepEqual(read(html,"2027-01-06"),{});
 assert.deepEqual(read(html.replace("4 &amp; 5","5 &amp; 6")),{});
 assert.deepEqual(read(html.replace("09:30-12:00","09:00-12:00")),{});
});

