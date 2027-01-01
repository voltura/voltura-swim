import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-01T06:47:00Z";
const id="is-sundlaugin-a-birkimel";
const site=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Birkimel's separate shoreline hot pot does not imply winter access or measured temperature",()=>{
  const rule=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.amenities?.hotTub);
  assert.ok(rule);
  const f=site(),s=f.sections[0];
  s.amenities.hotTub={available:null,source:structuredClone(rule.unknownPrior.hotTub)};
  const page=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const old=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Unrelated pool</title><p>"+rule.amenities.hotTub+"</p>",at),/changed|identity|title/i);
  assert.deepEqual(s,old);
  const wrong=site();wrong.sections[0].address="Another bathing site";
  assert.ok(!nordicReviewedArticles("is",wrong,at,true).some(p=>p.rules.includes(rule)));
  applyNordicVisitorReview("is",f,s,{facility:f,section:s},at);
  const a=s.amenities.hotTub;
  assert.equal(a.available,true);
  assert.deepEqual(a.source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.match(a.guidance,/óstaðfest.*árstíðabundin.*ekki vetraropnun/);
  for(const key of ["hours","reservationOnly","closure","sources","pools"])assert.deepEqual(s[key],old[key]);
  const newer=site(),ns=newer.sections[0];
  ns.amenities.hotTub={available:false,source:{url:"https://independent.example/",checkedAt:at}};
  const original=structuredClone(ns.amenities.hotTub);
  applyNordicVisitorReview("is",newer,ns,{facility:newer,section:ns},at);
  assert.deepEqual(ns.amenities.hotTub,original);
});
for(const [gymId,expect] of [
  ["is-sundlaug-grundarfjardar",/sama húsi.*Ekki er staðfest að aðgangur að líkamsrækt fylgi sundmiða/],
])test(gymId+" named same-building independent gym does not confer public pool-ticket access",()=>{
  const rule=icelandOperatorAmenities.find(r=>r.sectionId===gymId&&r.amenities?.gym&&r.checkedAt.startsWith("2027-01-01T06:2"));
  assert.ok(rule);
  const f=structuredClone(seed.facilities.find(f=>f.id===gymId)),s=f.sections[0];
  const page=nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const old=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,rule.pdfPage?Buffer.from("Different permit or building"):"<title>Unrelated gym</title><p>"+rule.amenities.gym+"</p>",at),/changed|identity|title/i);
  assert.deepEqual(s,old);
  const wrong=structuredClone(f);wrong.sections[0].address="Another building";
  assert.ok(!nordicReviewedArticles("is",wrong,at,true).some(p=>p.rules.includes(rule)));
  applyNordicVisitorReview("is",f,s,{facility:f,section:s},at);
  const a=s.amenities.gym;
  assert.equal(a.available,true);
  assert.deepEqual(a.source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.match(a.guidance,expect);
  for(const key of ["hours","reservationOnly","sources","pools"])assert.deepEqual(s[key],old[key]);
  const newer=structuredClone(seed.facilities.find(f=>f.id===gymId)),ns=newer.sections[0];
  ns.amenities.gym={available:false,source:{url:"https://independent.example/",checkedAt:at}};
  const original=structuredClone(ns.amenities.gym);
  applyNordicVisitorReview("is",newer,ns,{facility:newer,section:ns},at);
  assert.deepEqual(ns.amenities.gym,original);
  if(rule.until)assert.ok(!nordicReviewedArticles("is",f,rule.until,true).some(p=>p.rules.includes(rule)));
});

test("Olafsvik licence does not prove public gym access",()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id==="is-sundlaug-olafsvikur")),s=f.sections[0];
 const rule=icelandOperatorAmenities.find(r=>r.sectionId===s.id&&r.checkedAt.startsWith("2027-01-01T06:2"));
 assert.ok(rule.visitLinkTitle);assert.equal(rule.amenities?.gym,undefined);
 const prior=structuredClone(s.amenities.gym);
 applyNordicVisitorReview("is",f,s,{facility:f,section:s},at);
 assert.deepEqual(s.amenities.gym,prior);
});
