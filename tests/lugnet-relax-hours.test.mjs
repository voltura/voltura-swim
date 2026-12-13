import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { lugnetRelaxSchedule } from "../scripts/registered.mjs";

const stamp = "2026-12-13T14:00:00Z";
const today = "2026-12-13";
const relax = { title:"Relax", URI:"/aktiviteter/relax.html", openingHoursValidTo:"2027-12-31T00:00:00",
  weekdays:["10.00–16.00","Stängt","Stängt","07.30–10.00 13.00–20.00","13.00–20.00","07.30–10.00 13.00–20.00","10.00–16.00"],
  daysOff:[{date:"2026-12-24",time:"10.00–13.00"},{date:"2026-12-25",time:"10.00–16.00"}] };
const html = (...entries) => load(`<link rel="canonical" href="/om-lugnet/oppettider.html"><main><h1>Öppettider</h1>
<div class="sv-opening-hours" id="svid12_time"></div><script>registerInitialState('12.time', ${JSON.stringify({landingPages:entries})});</script></main>`);
const target = () => ({ hours: [{ label:"Familjebadet", kind:"swim", week:[] }], schedules:[], exceptions:[] });

test("Lugnet uses only the paid Relax row, applying both its dates and verified whole-venue closures", () => {
  const section = target();
  section.exceptions.push({ from:"2026-12-25",to:"2026-12-26",intervals:[] },{ from:"2026-12-24",to:"2026-12-24",label:"Familjebadet",kind:"swim",intervals:[] });
  lugnetRelaxSchedule(html({ title:"Badhuscaféet", daysOff:[{date:"2027-0-01",time:"10.00–16.00"}] },relax),section,undefined,today,stamp);
  assert.equal(section.hours[0].label,"Familjebadet");
  assert.equal(section.exceptions.length,2);
  const x = section.schedules[0];
  assert.equal(x.to,"2026-12-27");
  assert.ok(x.windows.every(w => w.publicLanes === null && w.activities[0] === "Relax"));
  assert.equal(x.windows.filter(w => w.date === "2026-12-16").length,2);
  assert.deepEqual(x.windows.find(w => w.date === "2026-12-24"), { date:"2026-12-24",start:600,end:780,publicLanes:null,activities:["Relax"] });
  assert.equal(x.windows.some(w => ["2026-12-25","2026-12-26"].includes(w.date)),false);
});

test("Lugnet holds last verified Relax windows on identity drift without extending or restamping", () => {
  const old=target(), current=target(), expired=target();
  lugnetRelaxSchedule(html(relax),old,undefined,today,stamp);
  lugnetRelaxSchedule(html({...relax,URI:"/cafe.html"}),current,old,today,"2026-12-13T15:00:00Z");
  assert.deepEqual(current.schedules,old.schedules);
  lugnetRelaxSchedule(html(relax),expired,old,"2028-01-01","2028-01-01T14:00:00Z");
  assert.deepEqual(expired.schedules,[]);
});
