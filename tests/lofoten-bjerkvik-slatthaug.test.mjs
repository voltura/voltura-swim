import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import facilities from "./fixtures/lofoten-bergen-bjerkvik-2026-12-31/facilities.json" with {type:"json"};
const now="2026-12-31T06:10:00.000Z";
const current=id=>structuredClone(facilities.find(f=>f.id===id));
const fixture=name=>read(new URL("./fixtures/lofoten-bergen-bjerkvik-2026-12-31/"+name+".html",import.meta.url),"utf8");
const catalogue=f=>({version:1,market:"no",generatedAt:now,directories:[],facilities:[f]});

test("Leknes: official price list and named basins only, no assumed temperatures or infant courses",()=>{
 const f=current("no-leknes-svommehall"),s=f.sections[0],before=structuredClone(s);
 const entry={facility:structuredClone(f),section:before};
 assert.equal(applyNordicVisitorReview("no",f,s,entry,now),true);
 assert.equal(s.amenities.hotTub.available,true);
 assert.deepEqual(s.amenities.babysim,before.amenities.babysim);
 assert.deepEqual(s.pools.map(p=>[p.name,p.length]),[["Hovedbasseng",25],["Terapibasseng",undefined],["Babybasseng",undefined],["Jacuzzi",undefined],["Kuldekulp",undefined]]);
 assert.ok(s.pools.every(p=>!p.temperature&&!p.temperatureSource));
 assert.equal(s.poolCount,before.poolCount);
 assert.match(s.admission[0].prices[0],/190 kr/);
 assert.equal(isCatalogue(catalogue(f)),true);
 assert.deepEqual(s.hours,before.hours);
 const pages=nordicReviewedArticles("no",f,now,true).filter(p=>p.url.startsWith("https://www.lofotenarena.com/"));
 for(const [suffix,fixtureName,changed] of [["om-oss","lof-about","jacuzzi"],["priser","lof-price","190"]]){
  const p=pages.find(p=>p.url.endsWith(suffix)),html=fixture(fixtureName);
  assert.ok(p);
  assert.ok(p.rules.every(r=>reviewedArticleFingerprint(html,r.url).digest===r.digest));
  applyNordicReviewedArticle(p,s,html,now);
  const retained=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(p,s,html.replace(changed,"endret"),now));
  assert.deepEqual(s,retained);
 }
 assert.equal(s.amenities.hotTub.source.checkedAt,now);
 assert.equal(s.admission[0].checkedAt,now);
 assert.equal(s.sources.poolMeasurements.checkedAt,now);
 const p=pages.find(p=>p.url.endsWith("priser"));s.admission=[{...s.admission[0],prices:["Uavhengig pris"]}];
 const retained=structuredClone(s.admission);
 applyNordicReviewedArticle(p,s,fixture("lof-price"),now);
 assert.deepEqual(s.admission,retained);
 const unrelated=current(f.id);unrelated.sections[0].address="Other building";
 assert.equal(nordicReviewedArticles("no",unrelated,now,true).some(p=>p.url.endsWith("om-oss")),false);
});

test("Bjerkvik temperature is approximately 27.5, never a guaranteed or exact measurement",()=>{
 const f=current("no-bjerkvik-svommehall"),s=f.sections[0],before=structuredClone(s),entry={facility:structuredClone(f),section:before};
 const p=nordicReviewedArticles("no",f,now,true).find(p=>p.keys.includes("temperature"));
 assert.ok(p);
 assert.equal(applyNordicVisitorReview("no",f,s,entry,now),true);
 assert.equal(s.pools[0].temperatureApproximate,27.5);
 assert.equal(s.pools[0].temperature,undefined);
 assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
 assert.equal(isCatalogue(catalogue(f)),true);
 const html=fixture("last-26");
 applyNordicReviewedArticle(p,s,html,now);
 assert.equal(s.pools[0].temperatureSource.checkedAt,now);
 const retained=structuredClone(s);
 assert.throws(()=>applyNordicReviewedArticle(p,s,html.replace("27,5","26"),now));
 assert.deepEqual(s,retained);
 s.pools[0].temperatureSource={url:"https://another.example/temperature",checkedAt:now};s.pools[0].temperatureApproximate=26;
 const independent=structuredClone(s.pools[0]);
 applyNordicReviewedArticle(p,s,html,now);
 assert.deepEqual(s.pools[0],independent);
});

test("Slåtthaug offered advanced baby course, full enrollment disclosed and bounded review",async()=>{
 const row=swimOrganiserReviews.find(r=>r.facilityId==="no-slatthaughallen"&&r.key==="babysim"),html=fixture("nls-baby");
 assert.ok(row);
 assert.equal(swimOrganiserArticle(html,row.url).digest,row.digest);
 assert.match(row.guidance,/fulltegnet/);
 const f=current(row.facilityId),s=f.sections[0],before=structuredClone(s),candidate=catalogue(f),reviewedSeed=structuredClone(candidate);
 const {swimOrganiserPages:pages,refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector([row]);
 assert.equal(pages(f,s,"2026-12-31").length,1);
 assert.equal(pages(f,s,"2027-02-01").length,0);
 await refresh({candidate,reviewedSeed,checkedAt:now,canStartSource:()=>false,report:assert.fail,sharedDownload:assert.fail});
 assert.equal(s.amenities.babysim.available,true);
 assert.equal(s.amenities.babysim.guidance,row.guidance);
 assert.deepEqual(s.pools,before.pools);
 assert.equal(isCatalogue(candidate),true);
});
