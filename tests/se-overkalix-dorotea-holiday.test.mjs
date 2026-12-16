import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };

const date = "2026-12-16", stamp = date + "T11:58:00Z";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const wrapper = (id,name,body) => {
  const v=registry.find(venue=>venue.id===id);
  const html='<link rel="canonical" href="'+v.url+'"><main><h1>'+name+'</h1>'+body+'</main>';
  return parseRegistered(v,html,undefined,date,stamp).sections[0];
};

test("Överkalix keeps the ordinary timetable but the holiday block does not promise lap-specific access", () => {
  const lines=["Måndag 21/12 kl. 9-12","Tisdag 22/12 kl. 15-19","Onsdag 23/12 kl. 9-12",
    "Måndag 28/12 kl. 9-12","Tisdag 29/12 kl. 15-19","Onsdag 30/12 kl. 9-12","Lördag 2/1 kl. 9-12",
    "Måndag 4/1 kl. 9-12","Tisdag 5/1 kl. 15-19","Torsdag 7/1 kl. 15-19","Lördag 9/1 kl. 9-12"];
  const body='<div class="last-update-date">Senast uppdaterad 16 dec. 2026 07:56</div>'
   +'<h3>Ordinarie öppettider</h3><h4>Måndag</h4><p>Öppet bad 09.00–12.00</p>'
   +'<h3>Öppettider jullovet</h3>'+lines.map(line=>"<p>"+line+"</p>").join("")+'<p>Därefter ordinarie öppettider.</p>';
  const s=wrapper("badhuset-overkalix","Badhuset",body);
  assert.equal(s.exceptions.filter(x=>x.intervals?.length).length,11);
  const [publicSwim,lap]=s.hours;
  assert.deepEqual(hoursFor(s,publicSwim,"2026-12-22"),[{start:900,end:1140}]);
  assert.equal(hoursFor(s,lap,"2026-12-22"),null);
  assert.equal(hoursFor(s,publicSwim,"2026-12-24"),null);
  assert.deepEqual(hoursFor(s,publicSwim,"2027-01-11"),[{start:540,end:720}]);
});

test("Dorotea scopes sparse holiday programmes to the dated school-break weeks", () => {
  const body='<h2>Ordinarie öppettider</h2><ul>'+days.map(day=>"<li>"+day+" 10.00–15.00</li>").join("")+'</ul>'
   +'<h2>Öppettider jul- och nyårsveckorna</h2><h3>Vecka 51</h3><p>Ordinarie öppettider, se nedan</p>'
   +'<h3>Vecka 52</h3><p>Måndag 21 december - 06.15–08.00 motionssim<br>Tisdag 22 december - 11.00–13.00 motionssim, 13.00–15.00 lek och plask</p>'
   +'<h3>Vecka 53</h3><p>Måndag 28 december - 06.15–08.00 motionssim<br>Tisdag 29 december - 11.00–13.00 motionssim<br>Onsdag 30 december - 13.00–15.00 lek och plask<br>Lördag 2 januari - 09.30–10.30 motionssim</p>'
   +'<h3>Vecka 1</h3><p>Måndag 4 januari - 06.15–08.00 motionssim<br>Tisdag 5 januari - 11.00–13.00 motionssim<br>Fredag 8 januari - 06.15–08.00 motionssim<br>Lördag 9 januari -09.30–10.30 motionssim</p>';
  const s=wrapper("dorotea-simhall","Simhall",body);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-22"),[{start:660,end:780,note:"motionssim"},{start:780,end:900,note:"lek och plask"}]);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-06"),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-11"),[{start:600,end:900}]);
  assert.throws(()=>wrapper("dorotea-simhall","Simhall",body.replace("Lördag 9 januari","Söndag 9 januari")),/Conflicting/u);
});
