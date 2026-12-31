import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
const now="2026-12-31T13:50:00Z";
const html="<title>Public sauna</title><article>Reviewed public hours</article>",extra="<title>Public access</title><article>Reviewed exact access terms</article>";
function resultFor(id){
  const review=[...saunaReviews,...saunaRenewals].find(r=>r.id===id);
  const route=saunaHours({...review,proof:saunaDocument(html).digest,supplement:{...review.supplement,proof:saunaDocument(extra).digest}}),source={url:route.url,checkedAt:now};
  const result=route.parse(html,source,id,extra);
  assert.throws(()=>route.parse(html,source,id));
  assert.throws(()=>route.parse(html,source,id,extra.replace("Reviewed","Changed")));
  return result;
}
test("Klipunkari public changing facilities remain daily, sauna holidays and actual water time unconfirmed",()=>{
  const result=resultFor("fi-klipunkarin-sauna-kustavi"),[sauna,changing,water,entry]=result.hours;
  assert.equal(sauna.facilityOnly,true);
  assert.equal(changing.facilityOnly,true);
  assert.equal(water.facilityOnly,undefined);
  assert.equal(changing.validTo,"2027-04-30");
  assert.ok(changing.week.every(d=>JSON.stringify(d)===JSON.stringify([{start:360,end:1260}])));
  assert.ok(water.week.every(d=>d===null));
  assert.ok(entry.week.every(d=>d===null));
  assert.equal(hoursFor(result,sauna,"2027-01-02","fi"),null);
  assert.deepEqual(hoursFor(result,changing,"2027-01-02","fi"),[{start:360,end:1260}]);
  assert.equal(hoursFor(result,water,"2027-01-02","fi"),null);
});
test("Kontiolahti public sauna water sessions and independent paid cold swimming are distinct",()=>{
  const result=resultFor("fi-kontiolahden-avantouimarit"),[winter,may,outside]=result.hours;
  assert.equal(winter.facilityOnly,undefined);
  assert.equal(may.facilityOnly,undefined);
  assert.equal(outside.facilityOnly,undefined);
  assert.deepEqual(winter.week[5],[{start:900,end:1200}]);
  assert.deepEqual(may.week[5],[{start:1020,end:1200}]);
  assert.ok(outside.week.every(d=>d===null));
  assert.equal(outside.source.url,"https://kontiolahdenavantouimarit.blogspot.com/p/hinnasto.html");
});
