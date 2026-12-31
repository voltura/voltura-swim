import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const reviews=Object.fromEntries(["flintholm","frederiksberg"].flatMap(n=>["","-kurbad"].map(s=>[n+s,nordicTicketReviews.get("dk-"+n+"-svoemmehal"+s)[0]])));
test("shared municipal 2026/27 fares preserve separate public swimming and spa entitlements",()=>{
  for (const [name,r] of Object.entries(reviews)){
    const s={id:r.sectionId,admission:[structuredClone(r.previous)]};
    const source={url:r.url,checkedAt:r.checkedAt};
    assert.ok(recordNordicTicket(s,r,source,true),name);
    assert.equal(s.admission.length,1);
    assert.ok(r.previous.prices.every(p=>s.admission[0].prices.includes(p)));
    assert.equal(recordNordicTicket(s,r,{...source,checkedAt:new Date(Date.parse(r.checkedAt)-1).toISOString()},true),false);
    const independent={id:r.sectionId,admission:[{...r.previous,terms:["Independently reviewed admission"]}]};
    assert.equal(recordNordicTicket(independent,r,source,true),false);
    const replay=JSON.stringify(s);assert.ok(recordNordicTicket(s,r,source,true));assert.equal(JSON.stringify(s),replay);
  }
  assert.ok(reviews.flintholm.offer.prices.some(p=>p.includes("598/617")));
  assert.ok(reviews.flintholm.offer.terms.some(t=>t.includes("Familieområdet i weekender")));
  assert.ok(!reviews.frederiksberg.offer.prices.some(p=>p.includes("598/617")));
  assert.ok(reviews.frederiksberg.offer.terms.some(t=>t.includes("mandag–fredag uden for")));
  assert.ok(reviews["frederiksberg-kurbad"].offer.prices.some(p=>p.includes("Floating")));
  assert.ok(!reviews["flintholm-kurbad"].offer.prices.some(p=>p.includes("Floating")));
  for(const key of ["flintholm-kurbad","frederiksberg-kurbad"]){
    assert.ok(reviews[key].offer.terms.some(t=>t.includes("ikke adgang til familieområdet")));
    assert.ok(reviews[key].offer.terms.some(t=>t.includes("16 år")));
    assert.ok(!reviews[key].offer.prices.some(p=>p.includes("barn under 3")));
  }
});
