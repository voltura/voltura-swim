import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianPoolReviews } from "../scripts/norwegian-pool-reviews.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-ballangen-svommehall",at="2027-01-01T12:18:00Z";
const rule=norwegianPoolReviews.find(r=>r.sectionId===id && r.pools[0].temperatureApproximate===31);
const geometry=norwegianPoolReviews.find(r=>r.sectionId===id && r.pools[0].add);
const note=norwegianVisitorReviews.find(r=>r.sectionId===id && r.supplementalVisit);
const src=r=>({url:r.url,checkedAt:r.checkedAt});
function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections[0];
 if(!s.pools.length)assert.ok(recordNordicPoolReview(s,geometry,src(geometry)));
 const before=structuredClone(s);
 assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)&&p.rules.includes(note)));
 assert.ok(recordNordicPoolReview(s,rule,src(rule)));
 assert.ok(recordNordicVisitorFacts(s,note,src(note)));
 before.pools[0].temperatureApproximate=31;before.pools[0].temperatureSource=src(rule);
 before.visit.notes.push(note.supplementalVisit.note);
 assert.deepEqual(s,before);
 validateMarketCatalogue("no",c,true);
}
test("Ballangen documented nominal basin temperature only; closure and old visit evidence preserved",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Ballangen closure and all unrelated information byte preserved",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
 assert.equal(c.facilities.find(f=>f.id===id).sections[0].closure.from,"2026-12-15");
 verify(c);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact operator published nominal31 and ongoing indefinite closure",async()=>{
 const r=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);
 const p=reviewedArticleFingerprint(await r.text(),rule.url);assert.equal(p.digest,rule.digest);
 assert.ok(p.text.includes(rule.pools[0].proof));assert.ok(p.text.includes(note.supplementalVisit.proof));
});
