import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
function programme(id){
  const review=[...saunaReviews,...winterSaunaReviews,...saunaRenewals].find(r=>r.id===id);
  assert.ok(review,id);
  const html=id==="fi-lamminrannan-sauna-forssa"?
    "<title>Lamminranta</title><main>"+["Sauna sessions","Use of the changing rooms","Exceptional opening hours"].map((label,i)=>
      '<a class="foxy-accordion-link" id="foxy-accordionlink_'+i+'_12" href="'+review.url+'?accordionid='+i+'">'+label+'</a><div class="foxy-accordion" style="display:none;" id="foxy-accordion_'+i+'_12">Test programme</div>').join("")+"</main>":
    "<title>Public seasonal programme</title><article>Sauna and cold water</article>";
  const r=saunaHours({...review,proof:saunaDocument(html,review).digest});
  const data=r.parse(html,{url:r.url,checkedAt:"2026-12-31T12:00:00Z"},id);
  const day=(i,date)=>hoursFor(data,data.hours[i],date,"fi");
  return {data,day};
}
test("Forssa sauna+water and season pass changing-room schedule stay separate on holidays",()=>{
  const {data,day}=programme("fi-lamminrannan-sauna-forssa");
  assert.equal(data.hours[0].facilityOnly,undefined);
  assert.equal(data.hours[1].facilityOnly,true);
  assert.deepEqual(day(1,"2027-01-05"),[{start:360,end:1260,restricted:true,note:"Kausikortilla"}]);
  assert.deepEqual(day(0,"2027-01-06"),[]);
  assert.equal(day(1,"2027-01-06"),null);
  assert.deepEqual(day(0,"2027-03-29"),[]);
  assert.equal(day(1,"2027-03-29"),null);
});
test("Kolppa season-key water is not assigned the gendered sauna clocks",()=>{
  const {data}=programme("fi-kolpan-talviuintipaikka");
  assert.equal(data.hours[0].facilityOnly,undefined);
  assert.deepEqual(data.hours[0].week[1].map(t=>t.note),["Miesten vuoro","Naisten vuoro"]);
  assert.equal(data.hours[1].label,"Talviuinti kausiavaimella");
  assert.ok(data.hours[1].week.every(d=>d===null));
});
test("Tarvola public winter-water schedule is gender-specific rather than the Aquarius schedule",()=>{
  const {data}=programme("fi-tarvolan-talviuintipaikka");
  assert.equal(data.hours[0].facilityOnly,undefined);
  assert.deepEqual(data.hours[0].week[3],[{start:960,end:1110,restricted:true,note:"Naisten vuoro"},{start:1110,end:1260,restricted:true,note:"Miesten vuoro"}]);
  assert.deepEqual(data.hours[0].week[2],[]);
});
test("INRA-maja paid public Saturday sauna and avanto, no other winter days inferred",()=>{
  const {data}=programme("fi-inra-majan-sauna-hausjarvi");
  assert.equal(data.hours[0].facilityOnly,undefined);
  assert.deepEqual(data.hours[0].week[5],[{start:840,end:1080}]);
  assert.deepEqual(data.hours[0].week[1],[]);
});
test("Siilinjarvi winter sauna+water and summer ticket-only sauna have distinct seasons",()=>{
  const {data,day}=programme("fi-avantosauna-lauteet-siilinjarvi");
  assert.equal(data.hours[0].facilityOnly,undefined);
  assert.equal(data.hours[0].validTo,"2027-05-31");
  assert.equal(data.hours[1].facilityOnly,true);
  assert.equal(data.hours[1].validTo,"2027-08-31");
  assert.deepEqual(day(1,"2027-06-04"),[{start:960,end:1320}]);
  assert.deepEqual(day(1,"2027-06-01"),[]);
});
