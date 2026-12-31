import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
import {winterOperatorHours,winterOperatorReviews} from "../scripts/fi-winter-operator-hours.mjs";
import {finnishWinterTickets} from "../scripts/fi-winter-tickets.mjs";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
const now=new Date("2026-12-31T15:20:00Z");
const doc="<title>Public visitor programme</title><article>Reviewed water and sauna</article>",extra="<title>Official service</title><article>Reviewed eligibility</article>";
function result(id){
  const review=[...saunaReviews,...saunaRenewals,...winterSaunaReviews].find(r=>r.id===id);
  const r=saunaHours({...review,proof:saunaDocument(doc).digest,...(review.supplement&&{supplement:{...review.supplement,proof:saunaDocument(extra).digest}})});
  const source={url:r.url,checkedAt:now.toISOString()},p=r.parse(doc,source,id,extra);
  return {...p,sources:{hours:source},holidays:[]};
}
test("Pappilanniemi unrestricted water 24h, separate sauna holiday uncertainty",()=>{
  const s=result("fi-pappilanniemen-avantouintipaikka-hattula"),[sauna,water,gate]=s.hours;
  assert.equal(sauna.facilityOnly,true);
  assert.equal(water.facilityOnly,undefined);
  assert.deepEqual(hoursFor(s,water,"2027-01-06","fi"),[{start:0,end:1440}]);
  assert.equal(hoursFor(s,sauna,"2027-01-06","fi"),null);
  assert.match(gate.label,/ilman sisätiloja/);
  assert.ok(plannedSwimWindows(s,water,now,{date:"2027-01-06",minute:300,duration:20}).length);
});
test("Ruuhijärvi paid public sauna swim and daily swim-only with clock unknown",()=>{
  const s=result("fi-ruuhijarven-talviuintipaikka"),[sauna,water]=s.hours;
  assert.equal(sauna.facilityOnly,undefined);
  assert.deepEqual(hoursFor(s,sauna,"2027-01-04","fi"),[{start:1020,end:1200}]);
  assert.equal(hoursFor(s,water,"2027-01-04","fi"),null);
});
for(const id of ["fi-tuusniemen-uimalan-avantosauna","fi-kirikeskuksen-avantosauna-posio","fi-veteraanimajan-sauna-iitti","fi-iso-sauna-loppi","fi-rayskalan-avantouintisauna-loppi"])test(id+" exact named public sauna and swimming",()=>{
  const s=result(id);assert.ok(s.hours.filter(g=>g.kind==="swim").every(g=>!g.facilityOnly));
  if(id==="fi-iso-sauna-loppi")assert.equal(s.hours[0].week[4][0].restricted,true);
});
test("Kiviranta explicitly restricted local-age eligibility remains after water scope correction",()=>{
  const id="fi-kivirannan-sauna-punkalaidun",ticket=finnishWinterTickets.find(t=>t.section===id),review=winterOperatorReviews[id];
  const r=winterOperatorHours(ticket,{...review,verify:()=>true,proof:saunaDocument(doc).digest,supplementProof:saunaDocument(extra).digest});
  const p=r.parse(doc,{url:r.url,checkedAt:now.toISOString()},id,extra);
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.equal(p.hours[0].week[4][0].restricted,true);
  assert.match(p.hours[0].week[4][0].note,/7–99-vuotiaille asukkaille/);
});
