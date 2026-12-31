import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
const at="2026-12-31T15:16:38.000Z";
function fixture(id){const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicPoolReviews.get(id).find(r=>r.pools.some(p=>p.measuredLength===25));return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};}
function unchanged(s,before){for(const key of ["closure","hours","amenities","exceptions","admission","visit"])assert.deepEqual(s[key],before[key]);}
test("Holmestrand exact competition venue and length are independent of public programme",()=>{
 const {f,s,rule,page}=fixture("no-holmestrand-svommehall"),before=structuredClone(s);
 assert.ok(page.readDocument);const bytes=Buffer.from(rule.pools[0].proof),synthetic={...page,rules:[{...rule,digest:createHash("sha256").update(bytes).digest("hex")}]};
 assert.throws(()=>applyNordicReviewedArticle(synthetic,s,Buffer.from("Other pool"),at),/Operator article changed/u);
 applyNordicReviewedArticle(synthetic,s,bytes,at);assert.deepEqual(s.pools,[{name:"Svømmebasseng",kind:"lap",length:25}]);unchanged(s,before);
 const wrong=structuredClone(f);wrong.sections[0].address="Other facility";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
});
test("Polarbadet adds only verified sports-basin length with independent temperatures and layout intact",()=>{
 const {s,rule,page}=fixture("no-polarbadet");s.pools[1].temperature=[34,34];s.pools[1].temperatureSource={url:"https://other.invalid/inventory",checkedAt:"2026-12-31T15:00:00Z"};const before=structuredClone(s);
 assert.ok(page.keys.includes("dimensions"));assert.equal(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:at},true),true);
 assert.deepEqual(s.pools,[{...before.pools[0],length:25},...before.pools.slice(1)]);assert.equal(s.sources.poolMeasurements.url,rule.url);unchanged(s,before);
 const wrong=structuredClone(before);wrong.pools[0].length=50;assert.equal(recordNordicPoolReview(wrong,rule,{url:rule.url,checkedAt:at},true),false);assert.equal(wrong.pools[0].length,50);
});
test("Holmestrand official November invitation proves exact venue and length",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture("no-holmestrand-svommehall"),bytes=await page.readDocument(page.url,fetch),{text}=await extractText(bytes.slice(),{mergePages:false}),body=text[rule.pdfPage-1].replace(/\s+/gu," ");assert.ok(body.includes("Holmestrand svømmehall (Vesthøyveien 7A, Holmestrand)"));assert.ok(body.includes(rule.pools[0].proof));applyNordicReviewedArticle(page,s,bytes,at);assert.equal(s.pools[0].length,25);
});
test("Polarbadet current operator page verifies 25 m and retains distinct 34 °C therapy evidence",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture("no-polarbadet"),response=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(response.url,page.url);assert.equal(response.status,200);const html=await response.text(),article=reviewedArticleFingerprint(html,page.url);assert.ok(article.text.includes(rule.pools[0].proof));assert.ok(article.text.includes("Terapibasseng Her holder vannet 34 °C."));applyNordicReviewedArticle(page,s,html,at);assert.equal(s.pools[0].length,25);assert.deepEqual(s.pools[1].temperature,[34,34]);assert.equal(s.pools[1].temperatureSource.url,page.url);
});
