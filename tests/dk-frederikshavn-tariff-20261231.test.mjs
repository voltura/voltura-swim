import assert from "node:assert/strict";
import test from "node:test";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
test("Frederikshavn current tariff corrects the exact prior price only",()=>{
  const id="dk-frederikshavn-svoemmehal",r=nordicTicketReviews.get(id)[0],s={id,admission:[structuredClone(r.previous)]};
  const source={url:r.url,checkedAt:r.checkedAt};
  assert.equal(recordNordicTicket(s,r,source,true),true);
  assert.deepEqual(s.admission[0].prices.slice(0,3),["Voksen 66 kr.","Barn under 16 år 40 kr.","Børn under 1 år gratis"]);
  assert.match(s.admission[0].terms.join(" "),/aldrig i weekender, skoleferier eller på helligdage/);
  s.admission=[{...r.previous,terms:["Independent price condition"]}];
  assert.equal(recordNordicTicket(s,r,source,true),false);
  assert.deepEqual(s.admission[0].terms,["Independent price condition"]);
});
