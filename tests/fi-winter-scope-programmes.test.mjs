import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {ukkohallaSaunaPool} from "../scripts/fi-ukkohalla-current-hours.mjs";
const now="2026-12-31T10:00:00Z";
const pdf="https://ukkohalla.fi/wp-content/uploads/2026/12/Saunamaailma_tiedote_verkko-1.pdf";
const doc=copy=>`<html><head><title>Sauna</title></head><body><main><p>${copy}</p></main></body></html>`;
const main=doc("Reviewed public programme");
function route(id){const review=saunaReviews.find(r=>r.id===id);assert.ok(review);return saunaHours({...review,proof:saunaDocument(main).digest});}
const read=r=>r.parse(main,{url:r.url,checkedAt:now},r.id);
test("Eloranta summer programme stays within municipal summer season; no winter times borrowed from Kiperi",()=>{
  const result=read(route("fi-eloranta-eura"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.equal(result.hours[0].validTo,"2027-05-31");
  assert.equal(result.hours[1].validFrom,"2027-06-01");
  assert.deepEqual(result.hours[1].week[0],[{start:1020,end:1260}]);
  assert.deepEqual(result.hours[1].week[6],[{start:960,end:1200}]);
  assert.ok(result.exceptions.find(x=>x.from==="2027-06-25").unconfirmed);
});
test("Jämsän Saunakylä dates are public bookings, conditional on weather and minimum signup",()=>{
  const result=read(route("fi-jyvaskylan-saunakyla"));
  assert.deepEqual(result.hours[0].week,Array(7).fill(null));
  assert.deepEqual(result.exceptions.map(e=>e.from),["2027-01-30","2027-02-27","2027-03-27"]);
  assert.deepEqual(result.exceptions[0].intervals,[{start:900,end:1020,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.match(result.hours[0].notes[0],/20 maksanutta/);
});
test("Ukkohalla current sauna hours require both official documents and renovation PDF proof; indoor pools remain unavailable",()=>{
  const home=doc(`<a href="${pdf}">Katso tiedote</a> Sauna`),extra=doc(`<a href="${pdf}">Katso tiedote!</a> Sauna`);
  const r=ukkohallaSaunaPool({main:saunaDocument(home).digest,extra:saunaDocument(extra).digest,pdf:"checked-pdf"});
  const source={url:r.url,checkedAt:now},result=r.parse(home,source,r.id,{other:extra,digest:"checked-pdf"});
  assert.throws(()=>r.parse(home,source,r.id,{other:extra,digest:"changed"}));
  assert.throws(()=>r.parse(home,source,r.id,{other:extra.replace(pdf,"https://other.invalid/new.pdf"),digest:"checked-pdf"}));
  assert.equal(result.hours[0].facilityOnly,true);
  assert.deepEqual(result.hours[0].week[0],[{start:840,end:1200}]);
  assert.equal(result.hours[0].validTo,"2027-01-06");
  assert.deepEqual(result.exceptions,[]);
  const section={notices:[],sources:{hours:source},visit:{notes:["Unrelated"]}};
  r.applyDetails({},section,result);
  assert.equal(section.closure,undefined);
  assert.equal(section.notices[0].url,pdf);
  assert.match(section.notices[0].text,/Sisäaltaat ovat toistaiseksi suljettuina/);
  assert.equal(section.visit.notes.includes("Unrelated"),true);
});
