import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
const html="<title>Public seasonal programme</title><article>Sauna and cold water</article>";
function programme(id){
  const review=[...saunaReviews,...winterSaunaReviews].find(r=>r.id===id);
  assert.ok(review,id);
  const r=saunaHours({...review,proof:saunaDocument(html,review).digest});
  return r.parse(html,{url:r.url,checkedAt:"2026-12-31T12:00:00Z"},id);
}
test("Juurikkasaari one-off public sauna water stays independent from season-pass 24h water and changing clocks",()=>{
  const p=programme("fi-juurikkasaari-jyvaskyla");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[2],[{start:900,end:1140}]);
  assert.equal(p.hours[0].validTo,"2027-01-31");
  assert.equal(hoursFor(p,p.hours[0],"2027-01-06","fi"),null);
  assert.deepEqual(hoursFor(p,p.hours[1],"2027-01-06","fi"),[{start:0,end:1440,restricted:true,note:"Kausikortilla"}]);
  assert.equal(p.hours[1].validTo,"2027-05-05");
  assert.equal(hoursFor(p,p.hours[1],"2027-05-06","fi"),null);
  assert.equal(p.hours[2].facilityOnly,true);
  assert.deepEqual(hoursFor(p,p.hours[2],"2027-01-01","fi"),[{start:360,end:1320,restricted:true,note:"Kausikortilla"}]);
});
test("Pitkajarvi current four public winter sessions include its own ice hole, not private rentals",()=>{
  const p=programme("fi-pitkajarven-sauna-kokemaki");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[5],[{start:480,end:720}]);
  assert.deepEqual(p.hours[0].week[4],[{start:1080,end:1320}]);
  assert.deepEqual(p.hours[0].week[0],[]);
});
test("Marine Sauna sea water is available on regular public sessions and tub remains separate",()=>{
  const p=programme("fi-marine-sauna-rauma");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[2],[{start:360,end:660},{start:900,end:1320}]);
  assert.match(p.hours[0].notes.join(" "),/Palju pe klo 15–22/u);
});
test("Sompasauna free self-managed 24h sauna and swimming is not a staffed opening guarantee",()=>{
  const p=programme("fi-sompasauna");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[{start:0,end:1440}]);
  assert.match(p.hours[0].notes[0],/lämmittävät saunan itse/u);
});
