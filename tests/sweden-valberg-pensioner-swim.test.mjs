import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="valbergs-simhall");
const apr=(title,body)=>'<div class="ks-accordion"><h3>'+title+'</h3><div class="sv-decoration-content">'+body+'</div></div>';
const page="<main>"+apr("Ordinarie öppettider simhallen",
  "<h4>Måndag</h4><p>14.30 − 15.30 Pensionärsbad<br>16.30 − 18.00 Barnbad<br>18.00 − 20.30 Motionssim*</p>"+
  "<h4>Tisdag</h4><p>16.30–18.00 Barnbad</p><h4>Onsdag</h4><p>16.30–18.00 Motionssim</p>"+
  "<h4>Torsdag</h4><p>16.30–18.00 Barnbad</p><p>Kassan stänger klockan 20.00.</p>")+
  apr("Avvikande öppettider simhallen","<h4>Under 2026</h4><p>28/12 stängt</p>")+"</main>";
test("Vålberg includes pensioner swim without widening ordinary public swimming",()=>{
  const section=parseRegistered(venue,page,undefined,"2026-12-13","2026-12-13T22:05:00Z").sections[0],[s,e]=section.hours;
  const monday="2026-12-14";
  assert.deepEqual(hoursFor(section,s,monday)[0],{start:870,end:930,restricted:true,note:"Pensionärsbad"});
  assert.deepEqual(hoursFor(section,e,monday)[0],{start:870,end:930,restricted:true});
  assert.equal(publicHoursFor(section,s,monday).find(x=>!x.restricted).start,990);
  assert.deepEqual(hoursFor(section,s,"2026-12-28"),[]);
});
