import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
const checkedAt="2026-12-31T10:30:00Z", at="2026-12-31T23:00:00Z";
function entry(id){
  const f=structuredClone(seed.facilities.find(f=>f.id===id)), s=f.sections.find(s=>s.id===id);
  delete s.admission;
  return {f,s,rule:nordicTicketReviews.get(id).find(r=>r.checkedAt==="2026-12-31T10:23:00.000Z")};
}
test("Comwell-specific tariff scopes preserve bookable durations and advertised price change",()=>{
  const borup=entry("dk-borupgaard"),kellers=entry("dk-kellers-park");
  for(const {f,s,rule} of [borup,kellers]){
    assert.ok(nordicReviewedArticles("dk",f,checkedAt,true).some(p=>p.rules.includes(rule)));
    const previousHours=structuredClone(s.hours);
    assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt},true),true);
    assert.deepEqual(s.hours,previousHours);
  }
  assert.deepEqual(borup.s.admission[0].prices,["395 kr. pr. person"]);
  assert.match(borup.s.admission[0].scope,/3-timers/);
  assert.ok(borup.s.admission[0].terms.some(t=>t.includes("13.30–16.30")));
  assert.deepEqual(kellers.s.admission[0].prices,["495 kr. pr. person til og med 2. januar","595 kr. pr. person fra 3. januar"]);
  assert.ok(kellers.s.admission[0].terms.some(t=>t.includes("enkelte dage")));
  assert.ok(kellers.s.admission[0].terms.some(t=>t.includes("støj")));
});
test("DGI Aabybro retains overlapping operator ages without inventing a boundary",()=>{
  const {s,rule}=entry("dk-dgi-huset-aabybro");
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt},true),true);
  assert.ok(s.admission[0].prices.includes("Ung 13–17 år 45 kr."));
  assert.ok(s.admission[0].prices.includes("Børn 2–14 år 30 kr."));
  assert.ok(s.admission[0].terms.some(t=>t.includes("overlapper")));
});
test("Jetsmark future membership labelled, linked to exact retired and current website",()=>{
  const {f,s,rule}=entry("dk-jetsmark-svoemmehal");
  const planned=()=>nordicReviewedArticles("dk",f,checkedAt,true).some(p=>p.rules.includes(rule));
  assert.equal(planned(),true);
  s.website="https://jic.dk/svoemmehal.html";
  assert.equal(planned(),true);
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt},true),true);
  assert.ok(s.admission[0].prices.some(t=>t.includes("fra 1. januar 2027")));
  assert.ok(s.admission[0].terms.some(t=>t.includes("Springcenter ikke inkluderet")));
  s.website="https://jic.dk/other";
  assert.equal(planned(),false);
});
test("Vordingborg future PDF only activates on Danish local New Year after verified read",()=>{
  const {f,s,rule}=entry("dk-dgi-huset-vordingborg");
  const before="2026-12-31T22:59:59.999Z";
  assert.equal(nordicReviewedArticles("dk",f,before,true).some(p=>p.rules.includes(rule)),false);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(typeof page.readDocument,"function");
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:before},true),false);
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at}),false);
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:at},true),true);
  assert.ok(s.admission[0].prices.includes("Voksen 25–66 år 70 kr."));
  assert.ok(s.admission[0].prices.includes("Barn 0–3 år gratis"));
  assert.ok(s.admission[0].terms.some(t=>t.includes("receptionens åbningstid")));
});
