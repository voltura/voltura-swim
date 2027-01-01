import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import axSeed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {alandPoolVisitorReviews} from "../scripts/aland-pool-reviews.mjs";
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {icelandRenewableTickets} from "../scripts/iceland-renewable-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const at="2027-01-01T06:17:00Z";
const site=id=>structuredClone(seed.facilities.find(f=>f.id===id));
for(const [id,field,expected,guidance] of [
  ["is-laugardalslaug","relaxArea",true,/sólbaðsaðstöðu.*útisvæði.*ekki sérstök innandyra/],
])test(id+" exact named physical provision, not unrelated venues",()=>{
  const rule=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.amenities?.[field]&&r.checkedAt.startsWith("2027-01-01T05:5"));
  assert.ok(rule);
  const f=site(id),s=f.sections[0];
  if(rule.unknownPrior?.[field])s.amenities[field]={available:null,source:structuredClone(rule.unknownPrior[field])};
  const page=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const backup=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Unrelated facility</title><p>"+rule.amenities[field]+"</p>",at),/changed|identity|title/i);
  assert.deepEqual(s,backup);
  const wrong=site(id);wrong.sections[0].address="Other building";
  assert.ok(!nordicReviewedArticles("is",wrong,at,true).some(p=>p.rules.includes(rule)));
  applyNordicVisitorReview("is",f,s,{facility:f,section:s},at);
  const current=s.amenities[field];
  assert.equal(current.available,expected);
  assert.deepEqual(current.source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.match(current.guidance,guidance);
  // A separately verified changed answer cannot be overwritten by this pinned observation.
  const newer=site(id),ns=newer.sections[0];
  ns.amenities[field]={available:!expected,source:{url:"https://independent.example/",checkedAt:at}};
  const original=structuredClone(ns.amenities[field]);
  applyNordicVisitorReview("is",newer,ns,{facility:newer,section:ns},at);
  assert.deepEqual(ns.amenities[field],original);
});
test("Secret Lagoon 2027 changed ordinary tariff and unchanged temperature share only the current edition",()=>{
  const f=site("is-secret-lagoon"),s=f.sections[0],source="https://secretlagoon.is/";
  const newRule=icelandRenewableTickets.find(r=>r.sectionId===s.id&&r.checkedAt.startsWith("2027-01-01"));
  const oldRule=icelandRenewableTickets.find(r=>r.sectionId===s.id&&r.checkedAt.startsWith("2026-12-30"));
  assert.ok(newRule&&oldRule);
  const before=nordicReviewedArticles("is",f,"2026-12-31T23:59:59Z",true).find(p=>p.url===source);
  const after=nordicReviewedArticles("is",f,at,true).find(p=>p.url===source);
  assert.deepEqual(before.rules.map(r=>r.digest),[oldRule.digest,oldRule.digest]);
  assert.deepEqual(after.rules.map(r=>r.digest),[newRule.digest,newRule.digest]);
  s.admission=[{...oldRule.previous,checkedAt:"2026-12-31T17:45:06.105Z"}];
  const old=structuredClone(s);
  assert.equal(recordNordicTicket(s,newRule,{url:source,checkedAt:at}),false); // needs real source recheck
  assert.deepEqual(s,old);
  assert.throws(()=>applyNordicReviewedArticle(after,s,"<title>Secret Lagoon</title><p>Adult 9999</p>",at),/changed/i);
  assert.deepEqual(s,old);
  assert.equal(recordNordicTicket(s,oldRule,{url:source,checkedAt:at},true),false); // expired edition
  assert.equal(recordNordicTicket(s,newRule,{url:source,checkedAt:at},true),true);
  assert.deepEqual(s.admission[0].prices,["Ages 15 and older 4,750 ISK","Ages 14 and younger 280 ISK","Seniors 67+ and people with disabilities 3,470 ISK with current ID"]);
  assert.deepEqual(s.pools,old.pools);
  const newer=structuredClone(s); newer.admission[0].checkedAt="2027-01-01T07:00:00Z";
  assert.equal(recordNordicTicket(newer,newRule,{url:source,checkedAt:at},true),false);
});

test("Käringsund outdoor pool relaxation seating never changes its seasonal or private-access rules",()=>{
  const id="ax-karingsund-resort";
  const rule=alandPoolVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.relaxArea);
  const f=structuredClone(axSeed.facilities.find(r=>r.id===id)),s=f.sections[0];
  const page=nordicReviewedArticles("ax",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const old=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Private cottage sunbed</title><p>Solstol 10 €</p>",at),/changed/i);
  assert.deepEqual(s,old);
  const wrong=structuredClone(f);wrong.sections[0].address="Another resort";
  assert.ok(!nordicReviewedArticles("ax",wrong,at,true).some(p=>p.rules.includes(rule)));
  applyNordicVisitorReview("ax",f,s,{facility:f,section:s},at);
  const a=s.amenities.relaxArea;
  assert.equal(a.available,true);
  assert.deepEqual(a.source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.match(a.guidance,/betalt tillval.*inte att poolområdet är öppet vintertid/);
  for(const key of ["hours","reservationOnly","closure","sources","pools","admission"])assert.deepEqual(s[key],old[key]);
});

for(const [id,field] of [["is-dalslaug","sauna"],["is-sundlaug-dalvikur","relaxArea"]])test(id+" ambiguous amenity is not closed; narrow venue information remains",()=>{const f=site(id),s=f.sections[0];const r=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.checkedAt.startsWith("2027-01-01T05:5"));assert.ok(r?.visitLinkTitle);assert.equal(r.amenities?.[field],undefined);const prior=structuredClone(s.amenities[field]);applyNordicVisitorReview("is",f,s,{facility:f,section:s},at);assert.deepEqual(s.amenities[field],prior);assert.ok(s.visit.links.some(x=>x.url===r.url));});
