import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import {verifyMetropoolenPoster} from "../scripts/metropoolen-christmas-poster.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="metropoolen");
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const tr=(a,b)=>"<tr><td>"+a+"</td><td>"+b+"</td></tr>";
const rows=[["Övriga dagar är det öppet som vanligt",""],["23/12","10:00-17:00"],["24/12","06:00-09:00"],
  ["25/12","Stängt"],["31/12","Stängt"],["1/1","Stängt"],["6/1","10:00-17:00"]];
const page='<link rel="canonical" href="https://avesta.se/gora-och-uppleva/metropoolen/">'+
  '<main class="page-content-main"><table>'+days.map(x=>tr(x,"09:00-21:00")).join("")+'</table>'+
  '<div class="faq" aria-label="Information"><h2 class="collapsible-header">Avvikande öppettider jul och nyår</h2>'+
  '<div class="collapsible-body"><table>'+rows.map(r=>tr(...r)).join("")+'</table></div></div>'+
  '<p>Senast granskad 11 december 2026.</p></main>';
const run=(html,d,prior)=>parseRegistered(venue,html,html,d,d+"T09:00:00Z",undefined,prior).sections[0];
test("Metropoolen honours dated facility swimming without promoting teaching-pool opening",()=>{
  const section=run(page,"2026-12-13");
  assert.equal(section.exceptions.length,9);
  assert.deepEqual(hoursFor(section,section.hours[0],"2026-12-24"),[{start:360,end:540}]);
  assert.deepEqual(hoursFor(section,section.hours[0],"2026-12-25"),[]);
  assert.equal(hoursFor(section,{...section.hours[0],label:"Undervisningsbassängen"},"2026-12-24"),null);
  assert.equal(run(page,"2027-01-07").exceptions.length,0);
  assert.throws(()=>run(page.replace("31/12","30/12"),"2026-12-13"),/Ambiguous/);
});

test("Retain exact holiday rows and their timestamps on disappearance",()=>{
  const prior=run(page,"2026-12-13");
  const missing=page.replace("Avvikande öppettider jul och nyår","Archived");
  const retained=run(missing,"2027-01-01",prior);
  assert.deepEqual(retained.exceptions,prior.exceptions);
  assert.equal(retained.sources.hours.checkedAt,prior.sources.hours.checkedAt);
  assert.deepEqual(hoursFor(retained,retained.hours[0],"2027-01-01"),[]);
  assert.equal(run(missing,"2027-01-07",prior).exceptions.length,0);
});

test("A January CMS update cannot certify regular holiday hours on cold starts",()=>{
  const html=page.replace("11 december 2026","1 januari 2027");
  const noPrior=run(html,"2027-01-01");
  assert.equal(hoursFor(noPrior,noPrior.hours[0],"2027-01-01"),null);
  const prior=run(page,"2026-12-13");
  const restored=run(html,"2027-01-01",prior);
  assert.deepEqual(hoursFor(restored,restored.hours[0],"2027-01-01"),[]);
});

test("Metropoolen does not recast a group-only interval as public swim",()=>{
  assert.throws(()=>run(page.replace("06:00-09:00","06:00-09:00 (skolbad)"),"2026-12-13"),/Ambiguous Metropoolen holiday hours/);
});

test("Metropoolen's verified replacement poster applies only through January 17", async () => {
  const img = "/contentassets/f5991573d5ba42f89d30462aaab9691f/image.png";
  const poster = page.replace('<main class="page-content-main">', '<main class="page-content-main"><h1>Metropoolen</h1>')
    .replace('<div class="collapsible-body"><table>' + rows.map(r => tr(...r)).join("") + '</table>',
      '<div class="collapsible-body"><img src="' + img + '">');
  const current = "2026-12-16", stamp = current + "T11:55:00Z";
  const read = (html, at, proof, prior) => parseRegistered(venue, html, undefined, at, stamp,
    undefined, prior, proof).sections[0];
  const section = read(poster, current, true);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-21"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-15"), [{ start: 360, end: 1200 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-06"), [{ start: 600, end: 1020 }]);
  assert.equal(hoursFor(section, { ...section.hours[0], label: "Undervisningsbassängen" }, "2027-01-06"), null);
  assert.deepEqual(read(poster, "2027-01-18", undefined, section).exceptions, []);
  assert.throws(() => read(poster.replace(img, "/another.png"), "2027-01-08", undefined, section), /Could not reverify/u);
  const proof = await verifyMetropoolenPoster(poster, current, async (url, format) => {
    assert.equal(url, "https://avesta.se" + img);
    assert.equal(format, "bytes");
    return Buffer.from("modified image");
  }, (_, fn) => fn());
  assert.equal(proof, false);
  assert.throws(() => read(poster, current, proof), /Unverified Metropoolen Christmas poster/u);
});
