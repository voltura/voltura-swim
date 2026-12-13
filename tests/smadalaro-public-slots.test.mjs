import { isCatalogue } from "../src/catalogue-schema.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const {default:venues}=await import("../data/registered-venues.json",{with:{type:"json"}});
const {parseRegistered}=await import("../scripts/registered.mjs");
const venue=venues.find(x=>x.id==="smadalaro-gard-spa");
const html=`<link rel="canonical" href="${venue.hoursUrl}"><main><h1>Spa i Stockholms Skärgård</h1>
<div class="highlight-block__content"><h2>Öppettider &amp; kontakt för vårt spa</h2>
<p>Entré till spa bokas med slottider om tre timmar:</p>
<p>08.00-11.00</p><p>11.00-14.00</p><p>14.00-17.00</p><p>17.00-20.00</p>
<p>*På lördagar kan daggäster endast boka 08.00-11.00, övriga tider är reserverade för våra hotellgäster.</p></div></main>`;
const proof=`<link rel="canonical" href="${venue.hoursCalendarUrl}"><main>
<p>Hos oss på Smådalarö Gård Spa behöver du inte vara en övernattande gäst för att boka.</p></main>`;
const parse=(page=html,access=proof)=>parseRegistered(venue,page,undefined,"2026-12-13","2026-12-13T04:00:00Z",undefined,undefined,access).sections[0];

test("Smådalarö exposes separate three-hour day-spa slots and Saturday only before 11",()=>{
  const section=parse();
  assert(section.reservationOnly);
  assert(section.hours[0].weeklyBookingSlots);
  assert.deepEqual(section.hours[0].week.map(day=>day.length),[4,4,4,4,4,1,4]);
  assert.deepEqual(section.hours[0].week[5],[{start:480,end:660,restricted:true,publicBookable:true}]);
});

test("Smådalarö rejects conflicting Saturday policy, missing public admission or non-three-hour slots",()=>{
  assert.throws(()=>parse(html.replace("endast boka 08.00-11.00","endast boka 11.00-14.00")),/Missing published spa opening hours/u);
  assert.throws(()=>parse(html,proof.replace("inte vara","vara")),/Missing independent public day-spa admission/u);
  assert.throws(()=>parse(html.replace("17.00-20.00","17.00-21.00")),/Unrecognized Smådalarö public spa slots/u);
});

test("weekly spa slots validate only for restricted public booking and never as dated inventory", () => {
  const section = parse();
  const catalogue = { version: 1, directories: [], generatedAt: "2026-12-13T04:00:00Z",
    facilities: [{ id: venue.id, name: venue.name, municipality: "Haninge", operator: venue.name, sections: [section] }] };
  assert(isCatalogue(catalogue));
  const group = section.hours[0];
  group.bookingSlots = true;
  assert(!isCatalogue(catalogue));
  delete group.bookingSlots;
  section.reservationOnly = false;
  assert(!isCatalogue(catalogue));
  section.reservationOnly = true;
  delete group.week[0][0].publicBookable;
  assert(!isCatalogue(catalogue));
});
