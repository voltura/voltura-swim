import test from "node:test";
import assert from "node:assert/strict";
import { hoursFor, publicHoursFor } from "../src/availability.ts";
import { saunaDocument } from "../scripts/fi-sauna-hours.mjs";
import { saunaRenewals } from "../scripts/fi-winter-sauna-renewals.mjs";
import { teivaanHolidayDocument, teivaanHolidayRoute } from "../scripts/fi-teivaan-hehku-current-hours.mjs";

const id="fi-teivaan-hehku-lahti";
const html="<title>Public sauna</title><article>Normal sessions</article><footer><p><strong>HEHKUN UUSI VUOSI AUKIOLOAJAT</strong><br>Torstai 31.12. klo 14-21<br>Perjantai 1.1. klo 14-22<br>Saunavuorot ostettavissa vain verkon kautta<br>Lauantai 2.1. saunat auki klo 8:30-22<br>Keskiviikko 6.1. klo 14-21</p></footer>";
const review={...saunaRenewals.find(r=>r.id===id),proof:saunaDocument(html).digest};
const route=teivaanHolidayRoute(review,teivaanHolidayDocument(html).digest);
const source={url:review.url,checkedAt:"2026-12-31T19:00:00Z"};

test("Teivaan explicitly dated sauna water hours never treat online-only guests as walk-ins",()=>{
  const parsed=route.parse(html,source,id);
  const swim=parsed.hours.find(h=>h.kind==="swim"), entry=parsed.hours.find(h=>h.kind==="entry");
  assert.deepEqual(hoursFor(parsed,swim,"2026-12-31","fi"),[{start:840,end:1260}]);
  assert.deepEqual(hoursFor(parsed,swim,"2027-01-02","fi"),[{start:510,end:1320}]);
  assert.deepEqual(hoursFor(parsed,swim,"2027-01-06","fi"),[{start:840,end:1260}]);
  const next=hoursFor(parsed,swim,"2027-01-01","fi");
  assert.equal(next[0].start,840);assert.equal(next[0].end,1320);
  assert.equal(next[0].restricted,true);assert.equal(next[0].publicBookable,true);
  assert.match(next[0].note,/verkossa/u);
  for(const date of ["2026-12-31","2027-01-01","2027-01-02","2027-01-06"]){
    assert.equal(hoursFor(parsed,entry,date,"fi"),null);
    assert.equal(publicHoursFor(parsed,swim,date),null);
    assert.deepEqual(parsed.exceptions.find(e=>e.from===date&&e.kind==="swim").source,source);
  }
  assert.equal(swim.facilityOnly,undefined);
  assert.equal(route.ownsPrevious({...parsed,sources:{hours:source}},parsed,source.checkedAt),true);
});

test("Teivaan changed or hidden dated footer cannot refresh the schedule",()=>{
  for(const bad of [
    html.replace("14-22","13-22"),
    html.replace("<footer>","<footer hidden>"),
    html.replace("<p>","<p style=\"visibility:hidden\">"),
    html.replace("HEHKUN UUSI VUOSI AUKIOLOAJAT","Old notice"),
    html.replace("Normal sessions","Changed normal sessions"),
  ]) assert.throws(()=>route.parse(bad,source,id));
});
