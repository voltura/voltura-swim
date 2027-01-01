import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
import {applyNordicPoolReview,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyNordicReviewedArticle,nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="dk-solbjerg-svoemmehal",url="https://xn--svm-1na.solbjerg-if.dk/boernehold/";
const review=danishPoolReviews.find(r=>r.sectionId===id&&r.url===url);
const visitor=danishVisitorReviews.find(r=>r.sectionId===id&&r.url===url);
const stamp="2027-01-01T15:48:00Z";
const geometry={url:"https://svomning.dk/haller/haller_info.php?id=116",checkedAt:"2026-12-31T02:19:00.000Z"};
function fixture(){
  const facility=structuredClone(seed.facilities.find(f=>f.id===id)),section=facility.sections[0];
  const entry={facility:structuredClone(facility),section:structuredClone(section)};
  section.pools=[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:geometry}];
  section.sources.poolMeasurements=geometry;
  return {facility,section,entry};
}
test("Solbjerg exact pool adds only approximate nominal course temperature and keeps independent geometry",()=>{
  const {facility,section,entry}=fixture();
  assert.ok(applyNordicPoolReview("dk",facility,section,entry,stamp));
  assert.deepEqual(section.pools,[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:geometry,
    temperatureApproximate:26.5,temperatureSource:{url,checkedAt:review.checkedAt}}]);
  assert.deepEqual(section.sources.poolMeasurements,geometry);
  assert.match(visitor.visitLinkTitle,/børnehold.*ikke en aktuel måling/u);
});
test("Solbjerg review rejects wrong venue, changed basin and conflicting existing temperature",()=>{
  let {facility,section,entry}=fixture();
  facility.operator="Other operator"; assert.equal(applyNordicPoolReview("dk",facility,section,entry,stamp),false);
  ({section}=fixture());section.pools[0].length=20;
  assert.equal(recordNordicPoolReview(section,review,{url,checkedAt:stamp}),false);
  ({section}=fixture());section.pools[0].temperature=[27,27];section.pools[0].temperatureSource=geometry;
  const before=structuredClone(section);
  assert.equal(recordNordicPoolReview(section,review,{url,checkedAt:stamp}),false);
  assert.deepEqual(section,before);
});
test("Solbjerg exact article guard rejects altered live source and only renews a matching synthetic edition",()=>{
  const {facility,section}=fixture();
  const page=nordicReviewedArticles("dk",facility,stamp,true).find(p=>p.url===url);
  assert.ok(page);
  const html='<html><head><title>Børnehold - Børnehold</title></head><body><main><h1>Børnehold</h1><p>Vandtemperaturen er på ca. 26,5 grader.</p></main></body></html>';
  assert.throws(()=>applyNordicReviewedArticle(page,section,html,stamp),/article changed/u);
  const synthetic={...page,rules:page.rules.map(r=>({...r,digest:reviewedArticleFingerprint(html,url).digest}))};
  applyNordicReviewedArticle(synthetic,section,html,stamp);
  assert.equal(section.pools[0].temperatureApproximate,26.5);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,section,html.replace("26,5","29"),stamp),/article changed/u);
});
