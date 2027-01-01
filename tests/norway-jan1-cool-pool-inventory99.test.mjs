import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {createHash} from "node:crypto";
import {readKnapstadBookup} from "../scripts/norwegian-knapstad-bookup.mjs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianCoolPoolReviews as allCoolPoolReviews } from "../scripts/norwegian-cool-pool-inventory.mjs";
import { recordNordicVisitorFacts,applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2027-01-01T12:48:00Z",expiry="2027-06-30T22:00:00Z";
const norwegianCoolPoolReviews=allCoolPoolReviews.filter(r=>r.checkedAt<=at);
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,hydrateSeed=false){
 if(hydrateSeed){
   // Older archived seed lacks a few current basin inventories. Apply
   // only each prior dated exact pool rule first; no new negative proof
   // can exist before its own observation time.
   for(const r of norwegianCoolPoolReviews){
     const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
     applyNordicVisitorReview("no",f,s,{facility:f,section:s},new Date(Date.parse(r.checkedAt)-1).toISOString());
     assert.equal(s.amenities.hotTub.available,null,r.sectionId);
     if(r.sectionId==="no-skjetten-svommehall"){
       assert.deepEqual(s.pools,[]);
       assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
       assert.deepEqual(s.amenities.hotTub,{available:null});
       // Reproduce the independently witnessed, collected basin from the
       // existing municipal inventory proof (actual replay verifies this
       // exact field shape independently; no seed changes).
       s.pools=[{name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:28,
         temperatureSource:{url:r.url,checkedAt:"2026-12-30T04:58:00.805Z"}}];
     }
     if(r.sectionId==="no-bryne-svommehall"){
       assert.equal(s.pools[0].temperature,undefined);
       assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
       assert.deepEqual(s.amenities.hotTub,{available:null});
       s.pools[0].temperature=[27,27];
       s.pools[0].temperatureSource={url:r.url,checkedAt:"2026-12-11T12:16:38.131Z"};
     }
   }
 }
 const ids=norwegianCoolPoolReviews.map(r=>r.sectionId);
 const beforeHealth=await collectionHealth(c,new Date(at));
 for(const r of norwegianCoolPoolReviews){
   const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],prior=structuredClone(s);
   const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(p,r.sectionId);
   assert.equal(s.amenities.hotTub.available,null);
   assert.ok(recordNordicVisitorFacts(s,r,src(r)),r.sectionId);
   const answer={available:false,source:src(r),validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};
   prior.amenities.hotTub=answer;assert.deepEqual(s,prior);
   assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:"2027-02-01T12:00:00Z"},true),false);assert.deepEqual(s,prior);
   assert.equal(documentedAmenity(s,"hotTub","2027-06-30").available,false);
   assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
   assert.ok(!nordicReviewedArticles("no",f,expiry,true).some(p=>p.rules.includes(r)));
   assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
   const wrong=structuredClone(f);wrong.sections[0].address+=" other";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(r)));
   // A new/missing/warmer basin, wrong temperature source, wrong owner,
   // or forged proof never turns unknown into an absence.
   for(const mutate of [
     s=>s.pools.push({name:"New warm pool",temperature:36}),
     s=>delete s.pools[0][(r.coolBasin??r.coolBasins[0])[3]??"temperature"],
     s=>s.pools[0][(r.coolBasin??r.coolBasins[0])[3]??"temperature"]=35,
     s=>s.pools[0].temperatureSource.url="https://example.invalid/independent",
     s=>s.address="Other address",
     s=>s.reservationOnly=!s.reservationOnly,
   ]){
     const wrong=structuredClone(s);wrong.amenities.hotTub={available:null};mutate(wrong);
     const expected=structuredClone(wrong);assert.equal(recordNordicVisitorFacts(wrong,r,src(r)),false);assert.deepEqual(wrong,expected);
   }
   if(r.coolBasins){
     for(const change of [
       s=>s.pools.pop(),
       s=>s.pools[1].temperature=[35,35],
       s=>s.pools[1].name=s.pools[0].name,
       s=>s.pools[1].temperatureSource.url="https://example.invalid/independent"
     ]){
       const wrong=structuredClone(s);wrong.amenities.hotTub={available:null};change(wrong);
       assert.equal(recordNordicVisitorFacts(wrong,r,src(r)),false);
       assert.deepEqual(wrong.amenities.hotTub,{available:null});
     }
   }
   const blank=structuredClone(s);blank.amenities.hotTub={available:null};
   assert.equal(recordNordicVisitorFacts(blank,r,{url:r.url,checkedAt:expiry},true),false);
   assert.deepEqual(blank.amenities.hotTub,{available:null});
   assert.equal(recordNordicVisitorFacts(blank,{...r,digest:"0".repeat(64)},src(r)),false);
   const after=structuredClone(f);after.sections[0].amenities.hotTub={available:null};
   applyNordicVisitorReview("no",after,after.sections[0],{facility:f,section:s},expiry);
   assert.deepEqual(after.sections[0].amenities.hotTub,{available:null});
   const independent={available:true,source:{url:"https://example.invalid/independent",checkedAt:at}};
   blank.amenities.hotTub=independent;
   assert.equal(recordNordicVisitorFacts(blank,r,src(r)),false);assert.deepEqual(blank.amenities.hotTub,independent);
 }
 validateMarketCatalogue("no",c,true);
 const afterHealth=await collectionHealth(c,new Date(at));
 for(const id of ids){
   assert.ok(beforeHealth.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
   assert.ok(!afterHealth.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
 }
 const expired=await collectionHealth(c,new Date("2027-07-01T12:00:00Z"));
 for(const id of ids)assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
}
test("Exact complete Norwegian cool-pool inventories close only warm whirlpool absence with finite proof",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact Norwegian pool inventories and question reopening",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact owner inventories and completed architect corroboration",async()=>{
 for(const r of norwegianCoolPoolReviews){
   if(r.knapstadBookup){const bytes=await readKnapstadBookup(r.url);assert.equal(createHash("sha256").update(bytes).digest("hex"),r.digest);continue;}
   const response=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
   const p=reviewedArticleFingerprint(await response.text(),r.url);assert.equal(p.digest,r.digest);assert.ok(p.text.includes(r.amenities.hotTub));
 }
 const url="https://nunoarkitektur.no/prosjekter/bad/t%C3%B8yen-midlertidig-bad";
 const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),url);
 assert.equal(p.digest,"51e5e9893f495266aed300a9b34db4616f5b78dc780fcc0a9ae65906f8a5293e");
 assert.match(p.text,/Selve svømmehallen består av et 12,5 m x 25 m stort basseng/u);
 const langhus="https://www.arklf.no/langhusbadet";const lr=await fetch(langhus,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(lr.status,200);
 const lp=reviewedArticleFingerprint(await lr.text(),langhus);assert.equal(lp.digest,"94b204f6a1db9e770b34651b9dee2bab1f13d30a56592006b01ce1f471b75e6e");
 assert.match(lp.text,/Svømmehallen åpnet for publikum i januar 2025/u);assert.match(lp.text,/Bassenget er bygget i stål og har dimensjonene 25 x 21 meter/u);
 const fjell="https://www.lorenskog.kommune.no/fjellhamar-nabo/fjellhamar-arena-er-overtatt-av-kommunen.145098.aspx";
 const fr=await fetch(fjell,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(fr.status,200);
 const fp=reviewedArticleFingerprint(await fr.text(),fjell);assert.equal(fp.digest,"6c05c9d6edd56754ef9d37ce0cd46041af327ee3e07668070150b38a6feced5c");
 assert.match(fp.text,/I svømmehallen er det to basseng, ett med hev\/senk-gulv for opplæring og ett konkurransebasseng med åtte baner/u);
 const supplier="https://public.steelpool.se/projects/1/";
 const sr=await fetch(supplier,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(sr.status,200);
 const sp=reviewedArticleFingerprint(await sr.text(),supplier);assert.equal(sp.digest,"292b7afd8e4eb83011eabbc8a06403471481c0135fc95558dfa046f36626c936");
 assert.match(sp.text,/Sarpsborgs kommun rustade upp sin befintliga simhall med tre stålrenoverade bassänger/u);

});
