import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="arjeplogs-simhall");
const block=(title,body)=>'<div class="accordion-item"><h2>'+title+'</h2><div class="accordion-item__content">'+body+'</div></div>';
const dates=hours=>["23 dec 2026","28–30 dec 2026","4–5 jan 2027","7–9 jan 2027","11–12 jan 2027"].map(d=>d+" – "+hours).join("<br>");
const holiday="<p>Sporthallen är öppen 09.00–15.00.<br>Gymmet är öppet 06.00–21.00 under jullovet.</p>"+
  "<p>Motionssim<br>"+dates("09.00–11.00")+"</p>"+
  "<p>Barnbad (över 10 år)<br>"+dates("11.00–12.00")+"</p>"+
  "<p>Allmänt bad<br>"+dates("12.00–14.00")+"</p>";
const html="<main>"+block("Övriga öppettider Sporthall och simhall","<p>Motionssim<br>Måndag 09.00–11.00</p><p>Ordinarie tider:<br>Måndag 15.00–18.00</p>")+
  block("Öppettider badhus – jul och nyår 2026-2027",holiday)+"</main>";
const parse=source=>parseRegistered(venue,source,undefined,"2026-12-13","2026-12-13T09:00:00Z").sections[0];
test("Arjeplog Christmas ranges keep lap swim, age-restricted children's swim and general admission separate",()=>{
  const section=parse(html);
  assert.equal(new Set(section.exceptions.map(x=>x.from)).size,11);
  const win=d=>section.hours.map(h=>hoursFor(section,h,d)?.map(({start,end,restricted})=>[start,end,Boolean(restricted)]));
  for(const date of ["2026-12-23","2026-12-30","2027-01-08","2027-01-12"]){
    assert.deepEqual(win(date),[[[540,660,false]],[[660,720,true],[720,840,false]]]);
  }
  assert(!section.exceptions.some(x=>x.from==="2026-12-25"));
  assert.deepEqual(win("2026-12-14"),[[[540,660,false]],[[900,1080,false]]]);
  assert.throws(()=>parse(html.replace("23 dec 2026 – 09.","23 dec 2027 – 09.")),/Invalid Arjeplog Christmas row/);
});

