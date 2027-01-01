import test from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const id="dk-hedenstedcentret";
const rule=nordicTicketReviews.get(id).find(r=>r.checkedAt==="2027-01-01T10:30:47.945Z");
const source={url:rule.url,checkedAt:rule.checkedAt};

test("current Hedensted undated ordinary public admission restores exact rollover receipt only",()=>{
  for(const old of [rule.previous,...rule.previousAlternatives]){
    const s={id,admission:[structuredClone(old)]};
    assert.ok(recordNordicTicket(s,rule,source));
    assert.deepEqual(s.admission,[{...source,...rule.offer}]);
  }
  const changed={id,admission:[{...rule.previous,prices:["Voksen 80 kr.","Barn 59 kr."]}]};
  const copy=structuredClone(changed);
  assert.equal(recordNordicTicket(changed,rule,source),false);
  assert.deepEqual(changed,copy);
  const old={id,admission:[structuredClone(rule.previous)]};
  assert.equal(recordNordicTicket(old,rule,{url:rule.url,checkedAt:"2026-12-31T23:59:59Z"}),false);
});
