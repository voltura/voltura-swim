import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {jellingGalleryArticle,jellingGalleryReviews,inspectJellingGallery,readJellingGallery} from "../scripts/danish-jelling-gallery-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-jelling-friluftsbad");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.jellingGallery);
const at="2027-01-01T14:47:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections[0];for(const {field} of jellingGalleryReviews)s.amenities[field]={available:null};return {f,s};}
function html(r){const u=new URL(r.url);return `<html><head><title>Jelling Friluftsbad - Vejle Kommune</title><link rel="canonical" href="${jellingGalleryArticle}"></head><body><main><h1>Jelling Friluftsbad</h1><p>Mølvangvej 53 7300 Jelling</p><div class="c-stack-swiper__item"><picture><source srcset="${u.pathname+u.search} 480w"><img src="${u.pathname}"></picture></div></main></body></html>`;}
test("Jelling exact municipal photo link must be visible in named pool gallery",async()=>{
 for(const r of jellingGalleryReviews){
  const synthetic=html(r);
  assert.match(inspectJellingGallery(synthetic,r.url),/^[a-f0-9]{64}$/u);
  for(const changed of [synthetic.replace("Jelling Friluftsbad</h1>","Give Friluftsbad</h1>"),synthetic.replace("<picture>","<picture hidden>"),synthetic.replace("<img","<img hidden"),synthetic.replace("480w","640w"),synthetic.replace("c-stack-swiper__item","other")])assert.throws(()=>inspectJellingGallery(changed,r.url));
  let calls=0;await assert.rejects(readJellingGallery(r.url,async()=>{calls++;return new Response(synthetic,{status:200})}),/Changed Jelling pool article/u);assert.equal(calls,1);
 }
 await assert.rejects(readJellingGallery(jellingGalleryArticle,()=>assert.fail("Wrong source must not fetch")));
});
test("Jelling gallery photos scope exact physical outdoor facilities until summer review",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections[0]};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readJellingGallery);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections[0].amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of jellingGalleryReviews){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different harbour";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.jellingGallery)));
});
