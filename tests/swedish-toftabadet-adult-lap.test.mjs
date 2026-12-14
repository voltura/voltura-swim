import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const v=venues.find(x=>x.id==="toftabadet"),today="2026-12-13";
const ordinary='<main><div class="sv-collapsible-content"><table><caption>Ordinarie öppettider för Toftabadet</caption><tbody>'+
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>'<tr><td>'+d+'</td><td>15.00-20.00</td></tr>').join("")+
  '</tbody></table><p>Kassan stänger en timme före stängning.</p><p>Badtiden slutar en halvtimme före stängning.</p>';
const read=proof=>parseRegistered(v,ordinary+'<p>'+proof+'</p></div></main>',undefined,today,today+'T06:55:00Z').sections[0];
test("Toftabadet adult Thursday lap window does not widen family swim or cut off the entry window",()=>{
 const section=read("*På torsdagar från 17:00 är det bara öppet för motionssim och åldersgräns 18 år.");
 const [swim,entry]=section.hours;
 assert.deepEqual(hoursFor(section,swim,"2026-12-17"),[
  {start:900,end:1020},{start:1020,end:1170,restricted:true,note:"Motionssim, 18-årsgräns"}
 ]);
 assert.deepEqual(hoursFor(section,entry,"2026-12-17"),[{start:900,end:1140}]);
 assert.deepEqual(hoursFor(section,swim,"2026-12-18"),[{start:900,end:1170}]);
 const sauna=read("På torsdagar är det även arombastu från klockan 17:00.");
 assert.deepEqual(hoursFor(sauna,sauna.hours[0],"2026-12-17"),[{start:900,end:1170}]);
});
