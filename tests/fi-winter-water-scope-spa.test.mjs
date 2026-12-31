import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
function programme(id){
  const review=[...saunaReviews,...winterSaunaReviews].find(r=>r.id===id);
  assert.ok(review,id);
  const html=id==="fi-paksuniemen-maauimala-raakkyla"?
    '<html><head><title>Uimarannat - Rääkkylä</title><title>Uimarannat - Rääkkylä</title><link rel="canonical" href="'+review.url+'"></head><body><h1>Uimarannat</h1><p>Named swim</p></body></html>':
    "<title>Public seasonal programme</title><article>Sauna and cold water</article>";
  const r=saunaHours({...review,proof:saunaDocument(html,review).digest});
  const data=r.parse(html,{url:r.url,checkedAt:"2026-12-31T12:00:00Z"},id);
  assert.ok(data.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly===undefined));
  return data;
}
test("Sipoo booked mixed and gendered pool sessions are not river opening hours",()=>{
  const p=programme("fi-sipoonjoen-perinnesauna-sipoo");
  assert.deepEqual(p.hours[0].week[0],[{start:960,end:1140,restricted:true,note:"Varaus vaaditaan; miesten vuoro",publicBookable:true}]);
  assert.deepEqual(p.hours[0].week[1],[{start:960,end:1140,restricted:true,note:"Varaus vaaditaan; naisten vuoro",publicBookable:true}]);
  assert.deepEqual(p.hours[0].week[4],[]);
  assert.match(p.hours[0].notes.join(" "),/joessa uimisen aukioloa ei vahvistettu/u);
});
test("Hickaro spa water includes booked public sessions, not unidentified morning start times",()=>{
  const p=programme("fi-hickaro-resort-kokkola");
  assert.deepEqual(p.hours[0].week[1],[{start:900,end:1230,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.deepEqual(p.hours[0].week[5],[{start:720,end:1290,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
});
test("Lykynlampi explicitly confirms cold pool and lake during public sauna, Jan1 remains closed",()=>{
  const p=programme("fi-lykynlammen-saunamaailma-kontiolahti");
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-06","fi"),[{start:780,end:1200}]);
  assert.deepEqual(hoursFor(p,p.hours[1],"2027-01-07","fi"),[{start:960,end:1320}]);
});
test("Paljakka public Panorama session includes lake water, not private hot tub access",()=>{
  const p=programme("fi-paljakka-saunapiha");
  assert.deepEqual(p.hours[0].week[6],[{start:420,end:960}]);
  assert.match(p.hours[0].notes[0],/porealtaan käyttöä ei vahvistettu/u);
});
test("Paksuniemi exact municipal winter swim keeps unverified holidays",()=>{
  const p=programme("fi-paksuniemen-maauimala-raakkyla");
  assert.deepEqual(p.hours[0].week[2],[{start:1080,end:1260}]);
  assert.deepEqual(p.hours[0].week[6],[{start:960,end:1260}]);
  assert.equal(hoursFor(p,p.hours[0],"2027-01-06","fi"),null);
});
