import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="badhuset-vastra-ingelstad");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const page='<link rel="canonical" href="'+venue.url+'"><main><time datetime="2026-12-11T13:04:06+01:00"></time>'+
  '<div class="sv-text-portlet-content"><h2>Aktuellt på badhuset</h2><p>Öppettider i jul</p><p>'+
  ["24/12 julafton stängt","25/12 juldagen stängt","26/12 annandag jul öppet kl 10.00 - 15.00","31/12 nyårsafton stängt",
    "1/1 nyårsdagen stängt","6/1 trettonde dag jul öppet kl 10.00 - 15.00","Övriga dagar öppet enligt ordinarie öppettider"].join("<br>")+
  "</p></div><table>"+days.map(d=>"<tr><td>"+d+"</td><td>12.00–16.00</td></tr>").join("")+"</table></main>";
const parse=(html,today,prior)=>parseRegistered(venue,html,html,today,today+"T09:00:00Z",undefined,prior).sections[0];
test("Västra Ingelstad uses only the six named dated Christmas overrides",()=>{
  const section=parse(page,"2026-12-13");
  assert.equal(section.exceptions.length,6);
  assert.deepEqual(hoursFor(section,section.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(section,section.hours[0],"2027-01-06"),[{start:600,end:900}]);
  assert.deepEqual(hoursFor(section,section.hours[0],"2027-01-07"),[{start:720,end:960}]);
  assert.equal(parse(page,"2027-01-07").exceptions.length,0);
  assert.throws(()=>parse(page.replace("1/1 nyårsdagen","2/1 nyårsdagen"),"2026-12-13"),/Ambiguous/);
});

test("Retain exact holiday rows and their timestamps on disappearance",()=>{
  const prior=parse(page,"2026-12-13");
  const missing=page.replace("Öppettider i jul","Archived");
  const retained=parse(missing,"2027-01-01",prior);
  assert.deepEqual(retained.exceptions,prior.exceptions);
  assert.equal(retained.sources.hours.checkedAt,prior.sources.hours.checkedAt);
  assert.deepEqual(hoursFor(retained,retained.hours[0],"2027-01-01"),[]);
  assert.equal(parse(missing,"2027-01-07",prior).exceptions.length,0);
});

test("A January CMS update cannot certify regular holiday hours on cold starts",()=>{
  const html=page.replace("2026-12-11T13:04:06+01:00","2027-01-01T10:00:00+01:00");
  const noPrior=parse(html,"2027-01-01");
  assert.equal(hoursFor(noPrior,noPrior.hours[0],"2027-01-01"),null);
  const prior=parse(page,"2026-12-13");
  const restored=parse(html,"2027-01-01",prior);
  assert.deepEqual(hoursFor(restored,restored.hours[0],"2027-01-01"),[]);
});
