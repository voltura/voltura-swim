import test from "node:test";
import assert from "node:assert/strict";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
const now="2026-12-31T13:40:00Z";
const html="<title>Public sauna</title><article>Reviewed public hours</article>",extra="<title>Public water access</title><article>Reviewed operator details</article>";
for(const id of ["fi-veittijarven-sauna-ylojarvi","fi-apian-sauna-valkeakoski","fi-katismaan-saaren-sauna-sakyla","fi-lampila-jyvaskyla"])test(id+" exact named operator sources prove water during paid sauna programme",()=>{
  const review=[...saunaReviews,...saunaRenewals].find(r=>r.id===id);
  const main=id==="fi-lampila-jyvaskyla"?'<title>Lampila</title><main><p>Sauna</p><ul><li data-exception-line="Torstaina 31.12. 14-20"><span data-formatted-text></span></li></ul></main><script>item.getAttribute(\'data-exception-line\')</script>':html;
  const route=saunaHours({...review,proof:saunaDocument(main,review).digest,supplement:{...review.supplement,proof:saunaDocument(extra).digest}}),source={url:route.url,checkedAt:now};
  const result=route.parse(main,source,id,extra),swim=result.hours[0];
  assert.equal(swim.facilityOnly,undefined);
  assert.throws(()=>route.parse(main,source,id));
  assert.throws(()=>route.parse(main,source,id,extra.replace("Reviewed","Changed")));
  assert.ok(result.hours[1].week.every(d=>d===null));
  if(id==="fi-veittijarven-sauna-ylojarvi"){
    assert.deepEqual(swim.week[4],[{start:900,end:1200}]);
    assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01").intervals,[{start:900,end:1260}]);
    assert.match(swim.notes.join(" "),/Kolmas sauna avattiin 19.12.2026/);
  }
  if(id==="fi-lampila-jyvaskyla"){
    assert.deepEqual(swim.week[2],[{start:420,end:600},{start:900,end:1320}]);
    assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06").intervals,[{start:720,end:1260}]);
    assert.match(swim.notes.join(" "),/vain maisemasauna/);
  }
});
