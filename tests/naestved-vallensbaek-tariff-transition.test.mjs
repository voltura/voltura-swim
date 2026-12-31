import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
for(const id of ["dk-naestved-svoemmehal","dk-vallensbaek-vand-og-idraetsby"]){
  test(id+" old tariff expires and only owned tariff transitions at Danish midnight",()=>{
    const [old,next]=nordicTicketReviews.get(id).toSorted((a,b)=>Date.parse(a.from??a.checkedAt)-Date.parse(b.from??b.checkedAt));
    const s={id},before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
    assert.ok(recordNordicTicket(s,old,{url:old.url,checkedAt:before},true));
    assert.equal(recordNordicTicket(s,next,{url:next.url,checkedAt:before},true),false);
    assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:after},true),false);
    assert.ok(recordNordicTicket(s,next,{url:next.url,checkedAt:after},true));
    if(id.includes("naestved")){
      assert.ok(s.admission[0].prices.includes("Voksen 18–64 år 65 / 80 kr."));
      assert.ok(s.admission[0].prices.includes("Mini 0–3 år 30 kr."));
      assert.ok(s.admission[0].prices.includes("Senior 65+ 50 / 65 kr."));
      assert.ok(!s.admission[0].prices.some(t=>t.includes("Reduceret pris")));
    }else{
      assert.ok(s.admission[0].prices.includes("Voksen 16–64 år 53 kr."));
    }
    const changed={id,admission:[{...old.offer,url:old.url,checkedAt:before,prices:["Independent tariff"]}]};
    assert.equal(recordNordicTicket(changed,next,{url:next.url,checkedAt:after},true),false);
  });
}
