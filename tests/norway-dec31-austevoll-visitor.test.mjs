import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="no-austevollbadet",at="2026-12-31T16:33:03Z",url="https://www.austevollbadet.no/badereglar";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Austevoll visitor guidance doesn't change opening, price or amenity claims",()=>{
  const f=get(),s=f.sections[0],p=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(p);
  assert.deepEqual(p.keys,["visitor"]);
  const before=structuredClone(s),rule=p.rules[0],source={url,checkedAt:at};
  assert.equal(recordNordicVisitorFacts(s,rule,source,true),true);
  assert.match(s.visit.notes[0],/12 år.*maks tre/u);
  assert.deepEqual(s.sources.visit,source);assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.amenities,before.amenities);
  assert.ok(s.visit.links.some(x=>x.url===url));
  const other=get();other.sections[0].address="Prestanesvegen 53, 5392 Storebø";
  assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.url===url));
});
test("Austevoll official current rules explicitly establish age and supervision",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const f=get(),p=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url),r=await fetch(url);assert.equal(r.url,url);assert.equal(r.status,200);
  const html=await r.text(),a=reviewedArticleFingerprint(html,url);
  assert.equal(a.digest,p.rules[0].digest);
  for(const proof of ["Du må vera 12 år og symjedyktig for å bade aleine i Austevollbadet.","Ein symjedyktig vaksen som er over 18 år, kan ha med seg inntil 3 born under 12 år eller inntil 3 personar som ikkje er symjedyktige.","Bleieborn skal bruke badebleie og ha noko tett utanpå"])assert.ok(a.text.includes(proof),proof);
  applyNordicReviewedArticle(p,f.sections[0],html,at);
  assert.equal(f.sections[0].sources.visit.checkedAt,at);
});
