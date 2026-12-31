import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
for(const id of ["dk-blovstroed-svoemmehal","dk-engholm-svoemmehal"]){
  test(id+" publishes only the unambiguous public walk-up rate",()=>{
    const r=nordicTicketReviews.get(id)[0],s={id};
    assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:before},true));
    assert.deepEqual(s.admission[0].prices,["Drop-in 30 kr."]);
    assert.ok(s.admission[0].terms.some(t=>t.includes("betingelsen for denne pris fremgår ikke")));
    assert.ok(s.admission[0].terms.some(t=>t.includes("vent til du er sikker")));
  });
}
for(const id of ["dk-farum-svoemmehal","dk-glostrup-svoemmehal"]){
  test(id+" 2027 price begins at Danish midnight and owns only its exact prior",()=>{
    const [old,next]=nordicTicketReviews.get(id).toSorted((a,b)=>Date.parse(a.from??a.checkedAt)-Date.parse(b.from??b.checkedAt));
    const s={id};
    assert.ok(recordNordicTicket(s,old,{url:old.url,checkedAt:before},true));
    assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:before},true),false);
    assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:after},true),false);
    assert.ok(recordNordicTicket(s,next,{url:next.url,checkedAt:after},true));
    if(id.includes("farum")){
      assert.ok(s.admission[0].prices.includes("Baby 0–3 år 16 kr."));
      assert.ok(s.admission[0].prices.includes("Voksen 48 kr."));
    }else{
      assert.ok(s.admission[0].prices.includes("Voksen 56 kr."));
      assert.ok(s.admission[0].prices.some(t=>t.includes("bosat i Glostrup: gratis på hverdage 06.30–12.00")));
      assert.ok(s.admission[0].prices.some(t=>t.includes("Person med handicap bosat i Glostrup + hjælper")));
    }
    const independent={id,admission:[{...old.offer,url:old.url,checkedAt:before,prices:["Independent tariff"]}]};
    assert.equal(recordNordicTicket(independent,next,{url:next.url,checkedAt:after},true),false);
  });
}
test("Værløse ordinary ticket excludes wellness and 34°C pool without changing published rates",()=>{
  const id="dk-vaerloese-svoemmehal",r=nordicTicketReviews.get(id)[0],s={id,admission:[structuredClone(r.previous)]};
  assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:before},true));
  assert.deepEqual(s.admission[0].prices,r.previous.prices);
  assert.ok(s.admission[0].terms.some(t=>t.includes("34 grader kræver særskilt billet")));
});
