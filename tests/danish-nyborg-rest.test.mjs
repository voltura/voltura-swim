import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nyborgRestArticle,nyborgRest,inspectNyborgRest,readNyborgRest} from "../scripts/danish-nyborg-rest-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-nyborg-svoemme-og-badeland");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.nyborgRest);
const at="2027-01-01T16:18:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-nyborg-svoemme-og-badeland");for(const {field} of [nyborgRest])s.amenities[field]={available:null};return {f,s};}
function html(r){return `<html><head><title>Svømme- og Badeland i Nyborg | Sjov for hele familien</title><link rel="canonical" href="${nyborgRestArticle}"></head><body><main><h1>Svømme- og Badeland</h1><p>Nyborg Idræts- og Fritidscenter</p><div class="elementor-element-c0f9d62"><div class="elementor-widget-image"><img class="wp-image-672" src="${r.url}"></div></div></main></body></html>`;}
test("Nyborg exact operator photo link must be visible in named pool gallery",async()=>{
 for(const r of [nyborgRest]){
  const synthetic=html(r);
  assert.match(inspectNyborgRest(synthetic,r.url),/^[a-f0-9]{64}$/u);
  for(const changed of [synthetic.replace("Svømme- og Badeland</h1>","Give Friluftsbad</h1>"),synthetic.replace("class=\"elementor-widget-image\"","class=\"elementor-widget-image\" hidden"),synthetic.replace("<img","<img hidden"),synthetic.replace("<img","<img style=\"display:none\""),synthetic.replace("wp-image-672","different-image"),synthetic.replace("</head>","<base href=\"https://other.invalid/\"></head>")])assert.throws(()=>inspectNyborgRest(changed,r.url));
  let calls=0;await assert.rejects(readNyborgRest(r.url,async()=>{calls++;return new Response(synthetic,{status:200})}),/Changed Nyborg pool article/u);assert.equal(calls,1);
 }
 await assert.rejects(readNyborgRest(nyborgRestArticle,()=>assert.fail("Wrong source must not fetch")));
});
test("Nyborg gallery photos scope exact physical poolside rest until summer review",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-nyborg-svoemme-og-badeland")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readNyborgRest);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-nyborg-svoemme-og-badeland").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [nyborgRest]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different pool";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.nyborgRest)));
});
