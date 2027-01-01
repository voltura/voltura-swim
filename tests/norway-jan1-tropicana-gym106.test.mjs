import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-tropicana-badeland",at="2027-01-01T16:17:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),rule=nordicVisitorReviews.get(id).find(r=>r.amenities?.gym);
test("Tropicana only separate ordinary dry gym unavailable in exact bath, hotel partner preserved",()=>{
 const f=seed(),s=f.sections[0],old=structuredClone(s);
 assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
 assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T16:06:10.607Z",true).some(p=>p.rules.includes(rule)));
 for(const invalid of [{...s,reservationOnly:true},{...s,address:"Furuvegen 5"},{...s,name:"Tibia Trening"}])
   assert.ok(!recordNordicVisitorFacts(structuredClone(invalid),rule,{url:rule.url,checkedAt:rule.checkedAt}));
 assert.ok(!recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.until}));
 assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
 assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");
 assert.match(s.amenities.gym.guidance,/Tibia Trening.*hotellets gjester.*ikke tilgang med vanlig badebillett/u);
 old.amenities.gym=structuredClone(s.amenities.gym);assert.deepEqual(s,old);
 assert.ok(!nordicReviewedArticles("no",f,rule.until,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Tropicana previous unknown is only changed field",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],old=structuredClone(s);
 assert.equal(s.amenities.gym.available,null);assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
 assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
 old.amenities.gym=structuredClone(s.amenities.gym);assert.deepEqual(s,old);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live hotel partner gym statement matches exact proof",async()=>{
 const a=reviewedArticleFingerprint(await fetchNordicSource(rule.url),rule.url);assert.equal(a.digest,rule.digest);assert.ok(a.text.includes(rule.amenities.gym));
});
