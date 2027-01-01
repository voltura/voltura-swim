import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {alandPoolVisitorReviews} from "../scripts/aland-pool-reviews.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {fetchSourceResponse,readSourceResponse} from "../scripts/source-response.mjs";
const url="https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/utegym";
const at="2027-01-01T11:07:45Z";
const rule=alandPoolVisitorReviews.find(r=>r.url===url);
const fresh=()=>{
 const cat=JSON.parse(readFileSync(new URL("../public/pilots/ax/catalog.v1.json",import.meta.url)));
 const f=cat.facilities.find(f=>f.id==="ax-mariebad"),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 return {cat,f,s,entry};
};
test("Mariebad neighboring outdoor gym is attributed visitor guidance only",()=>{
 const {cat,f,s,entry}=fresh(),prior=structuredClone(s.sources.visit),gym=structuredClone(s.amenities.gym);
 assert.equal(gym.available,null);
 applyNordicVisitorReview("ax",f,s,entry,at);
 assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
 assert.ok(s.visit.links.some(x=>x.url===url));
 assert.deepEqual(s.amenities.gym,gym);
 assert.deepEqual(s.sources.visit,prior);
 assert.equal(isCatalogue(cat),true);
 applyNordicVisitorReview("ax",f,s,entry,at);
 assert.equal(s.visit.notes.filter(x=>x===rule.supplementalVisit.note).length,1);
 for(const mutate of [(f,s)=>{s.address="Other address";},f=>{f.operator="Other";}]){
   const t=fresh();mutate(t.f,t.s);
   applyNordicVisitorReview("ax",t.f,t.s,t.entry,at);
   assert.ok(!t.s.visit.notes.includes(rule.supplementalVisit.note));
 }
 const t=fresh();t.s.sources.visit={url:"https://other.invalid/",checkedAt:at};
 applyNordicVisitorReview("ax",t.f,t.s,t.entry,at);
 assert.ok(!t.s.visit.notes.includes(rule.supplementalVisit.note));
});
test("live Mariebad municipal outdoor gym witness", {skip:process.env.VOLTURA_LIVE_AX_MARIEBAD_GYM!=="1"},async()=>{
 const r=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
 assert.equal(r.status,200);assert.equal(r.url,url);
 const body=await readSourceResponse(r,"html"),{f,s}=fresh();
 const review=nordicReviewedArticles("ax",f,at,true).find(p=>p.url===url);
 assert.ok(review.keys.includes("visitor"));
 assert.ok(!review.keys.includes("gym"));
 applyNordicReviewedArticle(review,s,body,at);
 assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
 assert.equal(s.amenities.gym.available,null);
});

test("exact canonical migration permits the pinned Mariebad review only",async()=>{
 const {matchesReviewWebsite}=await import("../scripts/nordic-review-destination.mjs");
 const {f,s,entry}=fresh(),former=s.website;
 const current="https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad";
 assert.equal(former,"https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad");
 s.website=current;
 assert.equal(matchesReviewWebsite(s,former),true);
 assert.equal(matchesReviewWebsite({...s,website:former},current),true);
 for(const bad of [{...s,id:"ax-other"},{...s,name:"Other"},{...s,address:"Other address"},{...s,environment:"outdoor"},{...s,reservationOnly:true}]){
   assert.equal(matchesReviewWebsite(bad,former),false);
 }
 assert.equal(matchesReviewWebsite(s,"https://www.mariehamn.ax/unrelated"),false);
 applyNordicVisitorReview("ax",f,s,entry,at);
 assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
 assert.ok(s.visit.notes.some(x=>x.includes("vattentemperaturen och vattennivån")));
 assert.equal(s.amenities.gym.available,null);
});
test("live former municipal paths redirect directly to exact new bath and basin pages", {skip:process.env.VOLTURA_LIVE_AX_MARIEBAD_GYM!=="1"},async()=>{
 const former="https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad";
 const canonical="https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad";
 const formerDetail="https://www.mariehamn.ax/idrott-och-fritid/mariebad/rekreationsbad-och-bassanger";
 const detail=canonical+"/bad-bassanger-och-sandstrand";
 for(const [old,current] of [[former,canonical],[formerDetail,detail]]){
   const response=await fetch(old,{redirect:"manual",signal:AbortSignal.timeout(12000)});
   assert.equal(response.status,301);
   assert.equal(new URL(response.headers.get("location"),old).href,current);
   await response.body?.cancel();
 }
 const response=await fetchSourceResponse(detail,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)});
 assert.equal(response.status,200);assert.equal(response.url,detail);
 const html=await readSourceResponse(response,"html"),{f,s}=fresh();
 s.website=canonical;
 const review=nordicReviewedArticles("ax",f,at,true).find(p=>p.url===detail);
 assert.ok(review.keys.includes("visitor"));
 applyNordicReviewedArticle(review,s,html,at);
 assert.ok(s.visit.notes.some(x=>x.includes("vattentemperaturen och vattennivån")));
});
