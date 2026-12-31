import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const f=seed.facilities.find(f=>f.id==="is-sundlaugin-a-hvammstanga"),before="2026-12-31T14:34:38.545Z",after="2027-01-01T00:00:00Z";
const pageFor=(f,t)=>nordicReviewedArticles("is",f,t,true).find(p=>p.keys.includes("admission"));
test("Hvammstangi council-approved tariff editions preserve year scope and exact destination",()=>{
  const p=pageFor(f,before),q=pageFor(f,after);
  assert.match(p.url,/2026/);assert.match(q.url,/2027/);
  assert.equal(pageFor(f,"2026-12-31T14:34:00Z"),undefined);
  assert.equal(pageFor(f,"2027-12-31T00:00:00Z"),undefined);
  for(const t of [before,after])assert.equal(nordicReviewedArticles("is",f,t,true).filter(p=>p.keys.includes("admission")).length,1);
  const wrong=structuredClone(f);wrong.sections[0].address="Other";
  assert.equal(pageFor(wrong,after),undefined);
  const s=structuredClone(f.sections[0]),old=structuredClone(s);
  assert.equal(recordNordicTicket(s,q.rules[0],{url:q.url,checkedAt:before},true),false);
  assert.equal(recordNordicTicket(s,q.rules[0],{url:q.url,checkedAt:after}),false);
  assert.throws(()=>applyNordicReviewedArticle(q,s,Buffer.from("changed"),after),/changed/);
  assert.deepEqual(s,old);
  const independent={url:"https://example.com/independent",checkedAt:after,title:"Independent",scope:"Admission",prices:["Independent price"],terms:[]};
  s.admission=[independent];
  assert.equal(recordNordicTicket(s,q.rules[0],{url:q.url,checkedAt:after},true),false);
  assert.deepEqual(s.admission,[independent]);
});
test("Live approved PDFs supply the same actual rates and safe Jan1 source switch",{skip:process.env.IS_HVAMMSTANGI_TARIFF_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),old=structuredClone(s);
  for(const t of [before,after]){
    const p=pageFor(f,t),bytes=await p.readDocument(p.url,fetch);
    applyNordicReviewedArticle(p,s,bytes,t);
    assert.equal(s.admission.length,1);
    assert.equal(s.admission[0].url,p.url);
    assert.deepEqual(s.admission[0].prices,["Almennt 1.200 ISK","67 ára og eldri, 75% örorkulífeyrisþegar, 16–18 ára: 600 ISK","Börn á grunnskólaaldri 340 ISK","Börn 0–6 ára frítt"]);
  }
  for(const k of ["hours","amenities","pools","exceptions"])assert.deepEqual(s[k],old[k],k);
  const review=pageFor(f,after).rules[0];
  const expected=structuredClone(old.visit);
  expected.notes=expected.notes.map(note=>note===review.retiredPriceNote?review.remainingNote:note);
  assert.deepEqual(s.visit,expected);
  assert.deepEqual(s.sources.visit,old.sources.visit);
  const previous2027=structuredClone(f.sections[0]);
  previous2027.admission=[structuredClone(review.previousAlternatives[0])];
  assert.equal(recordNordicTicket(previous2027,review,{url:review.url,checkedAt:after},true),true);
  assert.deepEqual(previous2027.admission[0].prices,s.admission[0].prices);
});
