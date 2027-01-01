import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyNordicVisitorReview,nordicVisitorReviews} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="dk-haarby-svoemmehal",at="2027-01-01T13:18:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const owner=seed.facilities.find(f=>f.id===id);
const entry={facility:owner,section:owner.sections[0]};
const rule=nordicVisitorReviews.get(id).find(r=>r.url.endsWith("/english/swimming-pool.aspx"));
assert.ok(rule);
function candidate(){
  const f=structuredClone(owner),s=f.sections[0];
  s.amenities.accessible={available:null};
  return {f,s};
}
test("Haarby operator English visitor article fills only the scoped actual pool lift adaptation",()=>{
  const {f,s}=candidate();
  applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T12:39:00Z");
  assert.deepEqual(s.amenities.accessible,{available:null}); const prior=structuredClone(s);
  applyNordicVisitorReview("dk",f,s,entry,at);
  assert.deepEqual(s.amenities.accessible,{available:true,source:{url:rule.url,checkedAt:rule.checkedAt},guidance:rule.amenityGuidance.accessible});
  assert.deepEqual(s.hours,prior.hours);
  assert.deepEqual(s.admission,prior.admission);
  assert.deepEqual(s.pools,prior.pools);
  const known={available:false,source:{url:"https://example.com/independent",checkedAt:at}};
  s.amenities.accessible=known;
  applyNordicVisitorReview("dk",f,s,entry,at);
  assert.deepEqual(s.amenities.accessible,known);
  const wrong=candidate();wrong.s.address="Other address";
  applyNordicVisitorReview("dk",wrong.f,wrong.s,entry,at);
  assert.deepEqual(wrong.s.amenities.accessible,{available:null});
});
test("Haarby current English reviewed fingerprint rejects changed or hidden lift text",()=>{
  const {f,s}=candidate();
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page);
  const html=`<title>Swimming pool</title><link rel="canonical" href="${rule.url}"><main><h1>A Swimming Pool for Everyone</h1><p>${rule.amenities.accessible}</p></main>`;
  const proof=reviewedArticleFingerprint(html,rule.url);
  assert.ok(proof.text.includes(rule.amenities.accessible));
  const hidden=reviewedArticleFingerprint(html.replace("<p>","<p hidden>"),rule.url);
  assert.ok(!hidden.text.includes(rule.amenities.accessible));
  assert.notEqual(hidden.digest,proof.digest);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("both","neither"),at));
  assert.deepEqual(s.amenities.accessible,{available:null});
});
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

test("Tinglev sauna documented for the separately registered current municipal course is bounded and not retimed",async()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id==="dk-tinglev-svoemmehal")),s=f.sections[0];
  const r=nordicVisitorReviews.get(s.id).find(r=>r.physicalReviewValidTo==="2027-02-28");
  const source={url:r.url,checkedAt:r.checkedAt};
  assert.ok(r);
  s.amenities.sauna={available:null};const prior=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities.sauna,{available:true,source,validTo:"2027-02-28",guidance:r.amenityGuidance.sauna});
  prior.amenities.sauna=structuredClone(s.amenities.sauna);assert.deepEqual(s,prior);
  assert.match(s.amenities.sauna.guidance,/ikke for almindelige offentlige saunatider/u);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:"2027-02-01T10:00:00Z"},true),false);
  assert.deepEqual(s,prior);
  assert.equal(documentedAmenity(s,"sauna","2027-02-28").available,true);
  assert.equal(documentedAmenity(s,"sauna","2027-03-01").available,null);
  assert.ok(nordicReviewedArticles("dk",f,"2027-02-28T10:00:00Z",true).some(p=>p.rules.includes(r)));
  assert.ok(!nordicReviewedArticles("dk",f,"2027-02-28T23:00:00Z",true).some(p=>p.rules.includes(r)));
  const h=await collectionHealth({...seed,facilities:[f]},new Date("2027-03-01T10:00:00Z"));
  assert.ok(h.queue.some(q=>q.section===s.id&&q.field==="sauna"));
  const changed=structuredClone(r);changed.digest="0".repeat(64);s.amenities.sauna={available:null};
  assert.equal(recordNordicVisitorFacts(s,changed,source),false);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:"2027-03-01T01:00:00Z"},true),false);
  const known={available:false,source:{url:"https://example.com/independent",checkedAt:at}};
  s.amenities.sauna=known;
  assert.equal(recordNordicVisitorFacts(s,r,source),false);
  assert.deepEqual(s.amenities.sauna,known);
});
test("Thyregod venue-reviewed sauna directory evidence stays scoped to the separate wellness house",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id==="dk-center-thyregod")),s=f.sections[0];
  const r=nordicVisitorReviews.get(s.id).find(r=>r.url.startsWith("https://saunakortet.dk/"));
  assert.ok(r);
  s.amenities.sauna={available:null};const prior=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt}));
  assert.deepEqual(s.amenities.sauna,{available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.amenityGuidance.sauna});
  assert.match(s.amenities.sauna.guidance,/ikke en garanti for adgang på en almindelig svømmebillet/u);
  prior.amenities.sauna=structuredClone(s.amenities.sauna);assert.deepEqual(s,prior);
  const html=`<title>Center Thyregod</title><link rel="canonical" href="${r.url}"><main><h1>Center Thyregod</h1><p>${r.amenities.sauna}</p><p>Oplysningerne blev verificeret af stedet 15. oktober 2026.</p></main>`;
  const proof=reviewedArticleFingerprint(html,r.url);
  assert.notEqual(proof.digest,reviewedArticleFingerprint(html.replace("verificeret","ikke verificeret"),r.url).digest);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===r.url);
  assert.ok(page);
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("verificeret","ikke verificeret"),at));
});

test("KAI heated-pool supplement has access to shared changing-room sauna only",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id==="dk-kai-vandkulturhuset-papiroeen"));
  const s=f.sections.find(s=>s.id.endsWith("-varmtvand"));
  const r=nordicVisitorReviews.get(s.id).find(r=>r.url==="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai");
  assert.ok(r);s.amenities.sauna={available:null};const prior=structuredClone(f);
  assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt}));
  assert.deepEqual(s.amenities.sauna,{available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.amenityGuidance.sauna});
  assert.match(s.amenities.sauna.guidance,/særskilt KAI Wellness er ikke inkluderet/u);
  prior.sections.find(s=>s.id.endsWith("-varmtvand")).amenities.sauna=structuredClone(s.amenities.sauna);
  assert.deepEqual(f,prior);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===r.url);
  const html=`<title>KAI</title><link rel="canonical" href="${r.url}"><main><p>${r.amenities.sauna}</p><p>Tillægsbillet varmtvand er kun gyldig sammen med svømmebillet</p></main>`;
  assert.throws(()=>applyNordicReviewedArticle(page,s,html.replace("alle billettyper","kun Wellness"),at));
});
