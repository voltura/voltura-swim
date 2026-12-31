import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
for(const id of ["dk-aarhus-svoemmestadion","dk-lyseng-svoemmebad","dk-badeanstalten-spanien"]){
  test(id+" renews only the owned prior venue ticket at Danish midnight",()=>{
    const [old,next]=nordicTicketReviews.get(id).toSorted((a,b)=>Date.parse(a.from??a.checkedAt)-Date.parse(b.from??b.checkedAt));
    const before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z",section={id};
    assert.ok(recordNordicTicket(section,old,{url:old.url,checkedAt:before},true));
    assert.ok(section.admission[0].prices.includes("Voksen 26–66 år 57 kr."));
    assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:before},true),false);
    assert.equal(recordNordicTicket(section,old,{url:old.url,checkedAt:after},true),false);
    assert.ok(recordNordicTicket(section,next,{url:next.url,checkedAt:after},true));
    assert.ok(section.admission[0].prices.includes("Voksen 26–66 år 60 kr."));
    const independent={id,admission:[{...old.offer,url:old.url,checkedAt:before,prices:["Independent tariff"]}]};
    assert.equal(recordNordicTicket(independent,next,{url:next.url,checkedAt:after},true),false);
    if(id.endsWith("spanien"))assert.ok(old.offer.terms.some(t=>t.includes("Grossererbadet kræver særskilt billet")));
  });
}
