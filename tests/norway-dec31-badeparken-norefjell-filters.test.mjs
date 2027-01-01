import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T15:27:07.000Z";
const cases=[
  ["no-badeparken-i-langesund","classes"],
];
function fixture(id,key){
  const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections.find(x=>x.id===id);
  const rule=nordicVisitorReviews.get(id).find(r=>r.amenities?.[key]);
  return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};
}
function verify(s,before,rule,key){
  assert.deepEqual(s.amenities[key],{available:true,source:{url:rule.url,checkedAt:at}});
  for(const field of ["hours","pools","admission","exceptions","booking"]) assert.deepEqual(s[field],before[field]);
  assert.deepEqual(s.visit.notes,before.visit.notes);
  assert.deepEqual(s.sources.visit,before.sources.visit);
}
for(const [id,key] of cases){
  test(id+" verified amenity is scoped to the exact section and preserves admission",()=>{
    const {f,s,rule,page}=fixture(id,key),before=structuredClone(s);
    assert.ok(page.keys.includes(key));
    assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),true);
    verify(s,before,rule,key);
    assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},false),false);
    const wrong=structuredClone(f);wrong.sections.find(x=>x.id===id).address="Other building";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
    if (f.sections.length>1) assert.deepEqual(f.sections.find(x=>x.id!==id),seed.facilities.find(x=>x.id===id).sections.find(x=>x.id!==id));
  });
  test(id+" live operator confirms exact amenity",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
    const {s,rule,page}=fixture(id,key),before=structuredClone(s);
    const r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});
    assert.equal(r.status,200);assert.equal(r.url,page.url);
    const html=await r.text(),article=reviewedArticleFingerprint(html,r.url);
    assert.ok(article.text.includes(rule.amenities[key]));
    applyNordicReviewedArticle(page,s,html,at);verify(s,before,rule,key);
  });
}

test("Norefjell's formerly positive spa-bar café receipt is explicitly retired, not reasserted from historical source",()=>{
  const id="no-norefjell-velvaere-spa",now="2027-01-02T00:30:00Z";
  const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections.find(x=>x.id===id);
  const oldRules=nordicVisitorReviews.get(id);
  assert.ok(!oldRules.some(r=>r.amenities?.cafe));
  const retired=oldRules.find(r=>r.norwegianCafeScope125);assert.ok(retired);
  const legacy=retired.withdraw.cafe;
  assert.equal(legacy.checkedAt,"2026-12-31T15:27:05.949Z");
  assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(retired)));
  s.amenities.cafe={available:true,source:{url:legacy.url,checkedAt:legacy.checkedAt}};
  const before=structuredClone(f);
  assert.equal(recordNordicVisitorFacts(s,retired,{url:retired.url,checkedAt:at}),false);assert.deepEqual(f,before);
  assert.ok(nordicReviewedArticles("no",f,now,true).some(p=>p.rules.includes(retired)));
  assert.ok(recordNordicVisitorFacts(s,retired,{url:retired.url,checkedAt:retired.checkedAt}));
  assert.deepEqual(s.amenities.cafe,{available:null});
  const old=before.sections.find(x=>x.id===id);old.amenities.cafe={available:null};
  if(!old.visit.notes.includes(retired.note))old.visit.notes.push(retired.note);
  if(!old.visit.links.some(x=>x.url===retired.visitLinkUrl))old.visit.links.push({title:retired.visitLinkTitle,url:retired.visitLinkUrl});
  assert.deepEqual(f,before);
  const independent={available:true,source:{url:"https://example.test/actual-cafe",checkedAt:now}};
  s.amenities.cafe=independent;const exact=structuredClone(f);
  assert.equal(recordNordicVisitorFacts(s,retired,{url:retired.url,checkedAt:now}),false);assert.deepEqual(f,exact);
});
