import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts,applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { includeReviewedPanels } from "../scripts/nordic-reviewed-panels.mjs";
import { load } from "cheerio";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { documentedAmenity } from "../src/model.ts";
const at="2027-01-01T13:18:00Z";
const rows=[["no-elnesvagen-svommehall","2027-03-19","2027-03-20T12:00:00Z"]];
const rule=id=>norwegianVisitorReviews.find(r=>r.sectionId===id&&r.physicalReviewValidTo);
const get=(c,id)=>{const f=c.facilities.find(f=>f.id===id);return {facility:f,section:f.sections.find(s=>s.id===id)};};
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,hydrate=false){
  if(hydrate)for(const [id] of rows){
    const o=get(c,id);applyNordicVisitorReview("no",o.facility,o.section,o,"2027-01-01T13:01:00Z");
  }
  const before=await collectionHealth(c,new Date(at));
  const eide=structuredClone(get(c,"no-eide-svommehall").section);
  for(const [id,end,next] of rows){
    const r=rule(id),o=get(c,id),s=o.section,prior=structuredClone(s);
    assert.deepEqual(s.amenities.sauna,{available:null});
    const p=nordicReviewedArticles("no",o.facility,at,true).find(p=>p.rules.includes(r));assert.ok(p);
    assert.ok(applyNordicVisitorReview("no",o.facility,s,o,at));
    const exact={available:true,source:src(r),validTo:end,guidance:r.amenityGuidance.sauna};
    prior.amenities.sauna=exact;assert.deepEqual(s,prior);
    assert.deepEqual(documentedAmenity(s,"sauna",end),exact);
    assert.equal(documentedAmenity(s,"sauna",next.slice(0,10)).available,null);
    assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
    assert.ok(!nordicReviewedArticles("no",o.facility,r.until,true).some(p=>p.rules.includes(r)));
    const wrong=structuredClone(s);wrong.amenities.sauna={available:null};
    assert.equal(recordNordicVisitorFacts(wrong,{...r,digest:"0".repeat(64)},src(r)),false);
    assert.equal(recordNordicVisitorFacts(wrong,r,{url:r.url,checkedAt:r.until},true),false);
    const independent={available:true,source:{url:"https://example.invalid/",checkedAt:at}};
    wrong.amenities.sauna=independent;assert.equal(recordNordicVisitorFacts(wrong,r,src(r)),false);
    assert.deepEqual(wrong.amenities.sauna,independent);
    const after=await collectionHealth(c,new Date(at)),expired=await collectionHealth(c,new Date(next));
    assert.ok(before.queue.some(q=>q.section===id&&q.field==="sauna"));
    assert.ok(!after.queue.some(q=>q.section===id&&q.field==="sauna"));
    assert.ok(expired.queue.some(q=>q.section===id&&q.field==="sauna"));
  }
  assert.deepEqual(get(c,"no-eide-svommehall").section,eide);
  validateMarketCatalogue("no",c,true);
}
test("Named physical sauna observation leaves all clocks, closure and independent venue data unchanged",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual one sauna field only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
test("Only exact public swimming disclosure expands, not hidden sibling controls",()=>{
  const r=rule("no-elnesvagen-svommehall");
  const fixture='<article class="artikkel"><div class="faqWrapper js-faq"><div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-controls="a">Svømming</button></div><div class="divFaqSvar" id="a" aria-hidden="true"><p>Named pool</p></div></div><div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-controls="b">Other</button></div><div class="divFaqSvar" id="b" aria-hidden="true"><p>Unrelated</p></div></div></div></article>';
  const $=load(fixture);includeReviewedPanels($,r.url);assert.equal($("#a").attr("aria-hidden"),undefined);assert.equal($("#b").attr("aria-hidden"),"true");
  for(const altered of [fixture.replace('aria-controls="a"','aria-controls="other"'),fixture.replace('>Svømming<','>Other<'),fixture.replace('<button class="js-toggle-faq-button" aria-controls="a"','<button hidden class="js-toggle-faq-button" aria-controls="a"')])
    assert.throws(()=>includeReviewedPanels(load(altered),r.url));
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Native authoritative named public swim programme",async()=>{
  for(const [id] of rows){
    const r=rule(id),response=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});
    assert.equal(response.status,200);const f=reviewedArticleFingerprint(await response.text(),r.url);
    assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.amenities.sauna));
  }
});
