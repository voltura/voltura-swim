import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";

test("Alsik, Sofiebadet and Viking publish only named day-spa offers, not unrestricted access",()=>{
  for(const id of ["dk-alsik","dk-sofiebadet","dk-viking"]){
    const f=structuredClone(denmark.facilities.find(f=>f.id===id)),s=f.sections[0],r=nordicTicketReviews.get(id).at(-1);
    delete s.admission;
    const oldHours=structuredClone(s.hours),oldAccess=s.reservationOnly;
    assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt}),true);
    assert.deepEqual(s.hours,oldHours);
    assert.equal(s.reservationOnly,oldAccess);
    const offer=s.admission[0];
    if(id==="dk-alsik"){
      assert.ok(offer.prices.includes("Nordisk Spa som tilkøb til Alsik Pool: 195 kr."));
      assert.ok(offer.terms.join(" ").includes("Minimum 16 år"));
    }else if(id==="dk-sofiebadet"){
      assert.match(offer.scope,/2 timers/);
      assert.equal(offer.prices.length,3);
    }else{
      assert.match(offer.scope,/Gavebevis/);
      assert.match(offer.terms.join(" "),/bookes på forhånd/);
      assert.match(offer.terms.join(" "),/forskellige gyldighedsperioder/);
    }
    const independent={...offer,title:"Independent offer"};
    s.admission=[independent];
    assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2026-12-31T11:00:00Z"},true),false);
    assert.deepEqual(s.admission,[independent]);
  }
});
