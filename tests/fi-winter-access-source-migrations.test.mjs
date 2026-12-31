import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
const now="2026-12-31T10:00:00Z";
const doc=copy=>`<html><head><title>Winter swimming</title></head><body><main><p>${copy}</p></main></body></html>`;
const main=doc("Reviewed public programme"),extra=doc("Second reviewed source");
const route=id=>{const r=saunaReviews.find(r=>r.id===id);assert.ok(r);return saunaHours({...r,proof:saunaDocument(main).digest,...(r.supplement&&{supplement:{...r.supplement,proof:saunaDocument(extra).digest}})});};
const read=r=>r.parse(main,{url:r.url,checkedAt:now},r.id,extra);
test("Metsälehto's two separate operator event seasons do not fill the March gap",()=>{
  const r=route("fi-metsalehdon-sauna-uusikaupunki"),res=read(r);
  assert.throws(()=>r.parse(main,{url:r.url,checkedAt:now},r.id,doc("Changed April event")));
  assert.equal(res.hours[0].validTo,"2027-03-21");
  assert.equal(res.hours[1].validFrom,"2027-04-04");
  assert.equal(res.hours[1].validTo,"2027-04-25");
  assert.equal(res.hours[1].source.url,r.extraUrl);
  assert.deepEqual(res.hours[1].week[6],[{start:960,end:1080}]);
  assert.equal(res.hours[1].facilityOnly,undefined);
  assert.ok(res.exceptions.find(x=>x.from==="2027-03-28").unconfirmed);
});
test("Haimio keeps Saturday water hours separate from last arrival; adjacent Sunday sauna never borrowed",()=>{
  const r=route("fi-haimion-vapaasauna-uusikaupunki"),res=read(r);
  assert.deepEqual(res.hours[0].week[5],[{start:960,end:1140}]);
  assert.deepEqual(res.hours[1].week[5],[{start:960,end:1050}]);
  assert.deepEqual(res.hours[0].week[6],[]);
  assert.equal(res.hours[0].facilityOnly,undefined);
  assert.ok(res.exceptions.find(x=>x.from==="2027-01-02").unconfirmed);
});
test("Honkalinna normal public sauna and outdoor pool stays scoped outside unconfirmed holiday dates",()=>{
  const r=route("fi-honkalinna-sauna-vuokatti"),res=read(r);
  assert.equal(res.hours[0].facilityOnly,undefined);
  assert.deepEqual(res.hours[0].week[0],[{start:1140,end:1290}]);
  assert.deepEqual(res.hours[0].week[1],[]);
  assert.equal(res.hours[0].validTo,"2027-01-31");
  assert.ok(res.exceptions.find(x=>x.from==="2027-01-05").unconfirmed);
  assert.equal(res.exceptions.length,11);
});
test("Kakola now publishes one weekday close, and retains Saturday adults-only programme",async()=>{
  const {winterAccessEditions,winterPool,winterDocument}=await import("../scripts/finnish-winter-access-hours.mjs");
  const html="<title>Public timetable</title><main>Reviewed current Kakola timetable</main>";
  const extra="<title>Visitor conditions</title><main>Reviewed visitor conditions</main>";
  const item=winterAccessEditions.find(x=>x.id==="fi-kakola-spa");
  const p=winterPool({...item,proof:winterDocument(html).digest,extraProof:winterDocument(extra).digest});
  const result=p.parse(html,{url:p.url,checkedAt:"2026-12-31T10:00:00Z"},p.id,extra);
  assert.deepEqual(result.hours[0].week[4],[{start:840,end:1020},{start:1020,end:1245,restricted:true,note:"K18"}]);
  assert.deepEqual(result.hours[0].week[5],[{start:600,end:1305,restricted:true,note:"K18"}]);
});
