import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandLateOperatorFacts as rules} from "../scripts/iceland-late-operator-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2026-12-31T15:59:00Z";
const site=rule=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const pageFor=(rule,facility=site(rule))=>nordicReviewedArticles("is",facility,at,true).find(page=>page.rules.includes(rule));
test("operator evidence is exact, with six independent filters and conflicting evidence protected",async()=>{
  assert.equal(rules.length,6);
  assert.deepEqual(rules.filter(r=>!r.amenities).map(r=>r.sectionId),["is-sundlaugin-stokkseyri"]);
  for(const rule of rules){const f=site(rule),[s]=f.sections,p=pageFor(rule,f);assert.ok(p);
    const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>unreviewed page</main>",at),/changed|identity|title/i);assert.deepEqual(s,before);
    f.sections[0].address="Other address";assert.equal(pageFor(rule,f),undefined);
  }
  const snapshot={...seed,facilities:[...new Set(rules.map(r=>r.sectionId))].map(id=>site({sectionId:id}))};
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
  const health=await collectionHealth(result,new Date(at));
  for(const rule of rules){const [s]=result.facilities.find(f=>f.id===rule.sectionId).sections;
    for(const key of Object.keys(rule.amenities??{})){assert.deepEqual(s.amenities[key],{available:true,source:{url:rule.url,checkedAt:rule.checkedAt}});assert.equal(health.queue.some(x=>x.facility===s.id&&x.field===key),false);}
    if(rule.sectionId==="is-sundlaugin-stokkseyri"){assert.deepEqual(s.amenities.cafe,site(rule).sections[0].amenities.cafe);assert.ok(s.visit.links.some(l=>l.url===rule.url));assert.ok(health.queue.some(x=>x.facility===s.id&&x.field==="cafe"));}
    assert.equal(s.reservationOnly,site(rule).sections[0].reservationOnly);
    if(rule.supplementalVisit)assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
  }
});
test("live operator and instructor pages have identical public evidence and preserve other filters",{skip:process.env.IS_LATE_OPERATOR_LIVE!=="1"},async()=>{
  for(const rule of rules){const r=await fetch(rule.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,rule.url);const html=await r.text();const a=reviewedArticleFingerprint(html,rule.url);assert.equal(a.digest,rule.digest);for(const proof of Object.values(rule.amenities??{}))assert.ok(a.text.includes(proof),rule.sectionId+" "+proof);
    const f=site(rule),[s]=f.sections,p=pageFor(rule,f);applyNordicReviewedArticle(p,s,html,at);
    for(const key of Object.keys(rule.amenities??{}))assert.deepEqual(s.amenities[key],{available:true,source:{url:rule.url,checkedAt:at}});
    if(rule.sectionId==="is-sundlaugin-stokkseyri"){assert.ok(a.text.includes(rule.visitProof));assert.deepEqual(s.amenities.cafe,site(rule).sections[0].amenities.cafe);assert.ok(s.visit.links.some(l=>l.url===rule.url));}
    const independent=site(rule).sections[0],key=Object.keys(rule.amenities??{})[0]??"cafe";independent.amenities[key]={available:false,source:{url:"https://independent.example/",checkedAt:at}};applyNordicReviewedArticle(p,independent,html,at);assert.equal(independent.amenities[key].available,false);
  }
});
