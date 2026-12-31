import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="is-sundlaug-bolungarvikur", f=seed.facilities.find(f=>f.id===id);
const from="2027-01-01T00:00:00Z", rules=nordicTicketReviews.get(id);
const rule=rules.find(r=>r.from===from), old=rules.find(r=>r.until==="2026-12-31T00:00:00Z");
const pageFor=at=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===rule.url&&p.keys.includes("admission"));
test("Bolungarvík prevents refreshing old 2026 child prices into 2027 and requires a new exact source",()=>{
  assert.ok(old);
  assert.equal(pageFor("2026-12-31T23:59:59Z"),undefined);
  assert.ok(pageFor(from));
  assert.equal(pageFor("2027-12-31T00:00:00Z"),undefined);
  const s=structuredClone(f.sections[0]), original=structuredClone(s);
  assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:from},true),false);
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:from},false),false);
  assert.deepEqual(s,original);
  assert.throws(()=>applyNordicReviewedArticle(pageFor(from),s,"Changed article",from),/changed|Missing or ambiguous venue article identity/);
  const wrong=structuredClone(f);wrong.sections[0].address="Different";
  assert.equal(nordicReviewedArticles("is",wrong,from,true).some(p=>p.url===rule.url),false);
});
test("The final approved notice changes only the due child policy and never invents adult or senior fees",{skip:process.env.IS_BOLUNGARVIK_POLICY_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]), original=structuredClone(s);
  s.admission[0].checkedAt="2026-12-31T05:45:48.929Z";
  const html=await fetchNordicSource(rule.url,{timeoutMs:7000,retries:0});
  applyNordicReviewedArticle(pageFor(from),s,html,from);
  assert.deepEqual(s.admission[0].prices,["Börn og ungmenni frítt"]);
  assert.match(s.admission[0].terms[0],/lokatilkynningin tilgreinir ekki aldursmörk/);
  assert.match(s.admission[0].terms[1],/ekki verið staðfest/);
  assert.equal(s.admission[0].url,rule.url);
  for(const k of ["pools","hours","exceptions","amenities","visit"]) assert.deepEqual(s[k],original[k],k);
  const independent=structuredClone(original);
  independent.admission[0].url="https://example.com/independent";
  applyNordicReviewedArticle(pageFor(from),independent,html,from);
  assert.equal(independent.admission[0].url,"https://example.com/independent");
});

test("The standard Jan1 collection checks only the exact due Bolungarvík tariff in the first two hours",()=>{
  const facility=structuredClone(f),s=facility.sections[0];
  s.admission[0].checkedAt="2026-12-31T05:45:48.929Z";
  const ordinary=(at,venue=facility)=>nordicReviewedArticles("is",venue,at).some(p=>p.url===rule.url);
  assert.equal(ordinary("2026-12-31T23:59:59Z"),false);
  for(let i=0;i<4;i++){
    assert.equal(ordinary(new Date(Date.parse(from)+i*1800000).toISOString()),true);
  }
  // The normal schedule resumes outside this narrow transition window.
  const slot=pageFor(from).slot, interval=pageFor(from).interval;
  const normal=at=>Math.floor(Date.parse(at)/1800000)%336%interval===slot;
  for(const at of ["2027-01-01T02:00:00Z","2027-01-01T03:00:00Z","2027-01-02T00:00:00Z","2027-01-02T01:30:00Z"]){
    assert.equal(ordinary(at),normal(at));
  }
  const other=structuredClone(facility);
  other.sections[0].admission[0].url="https://example.com/independent";
  for(let i=0;i<4;i++){
    const at=new Date(Date.parse(from)+i*1800000).toISOString();
    assert.equal(ordinary(at,other),normal(at));
  }
  const unrelated=seed.facilities.find(x=>x.id==="is-sundlaug-patreksfjardar");
  assert.equal(ordinary(from,unrelated),false);
  assert.equal(recordNordicTicket(s,rule,{url:rule.url,checkedAt:from},true),true);
  for(let i=0;i<4;i++) assert.equal(ordinary(new Date(Date.parse(from)+i*1800000).toISOString()),false);
  assert.equal(ordinary("2027-01-02T01:30:00Z"),normal("2027-01-02T01:30:00Z"));
});
