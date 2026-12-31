import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { icelandRenewableTickets } from "../scripts/iceland-renewable-tickets.mjs";

test("Akranes and Norðurþing 2026 tariffs cannot renew into approved 2027 editions",()=>{
  for(const id of ["is-bjarnalaug","is-jadarsbakkalaug","is-sundlaug-husavikur","is-sundlaug-raufarhafnar"]){
    const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
    const rule=icelandRenewableTickets.find(r=>r.sectionId===id);
    assert.ok(rule);
    const before="2026-12-30T12:00:00Z",after="2026-12-31T00:00:00Z";
    const planned=at=>nordicReviewedArticles("is",f,at,true).some(p=>p.rules.includes(rule));
    assert.equal(planned(before),true);
    assert.equal(planned(after),false);
    assert.equal(planned("2027-01-01T00:00:00Z"),false);
    const original=structuredClone(s);
    assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:after},true),false);
    assert.deepEqual(s,original);
  }
});
