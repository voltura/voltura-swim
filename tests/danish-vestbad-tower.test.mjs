import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {vestbadTowerArticle,vestbadTower,inspectVestbadTower,readVestbadTower} from "../scripts/danish-vestbad-tower-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-vestbad");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.vestbadTower);
const at="2027-01-01T15:18:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-vestbad-friluftsbad");for(const {field} of [vestbadTower])s.amenities[field]={available:null};return {f,s};}
function html(r){return `<html><head><title>Vestbad byder vinterbadere velkommen | Rødovre Kommune</title><link rel="canonical" href="${vestbadTowerArticle}"></head><body><main><h1>Vestbad byder vinterbadere velkommen</h1><p>Det er første gang, at Vestbad holder det store friluftsbad åbent hele året</p><div id="gb_b503e377-f1c1-4bc9-9ff0-698b66674a02" class="module multi-box bg-color-white card"><div class="media"><picture><source srcset="${r.url} 1x"><img src="${r.url}"></picture></div></div></main></body></html>`;}
test("Vestbad exact municipal photo link must be visible in named pool gallery",async()=>{
 for(const r of [vestbadTower]){
  const synthetic=html(r);
  assert.match(inspectVestbadTower(synthetic,r.url),/^[a-f0-9]{64}$/u);
  for(const changed of [synthetic.replace("Vestbad byder vinterbadere velkommen</h1>","Give Friluftsbad</h1>"),synthetic.replace("<picture>","<picture hidden>"),synthetic.replace("<img","<img hidden"),synthetic.replace("1x","2x"),synthetic.replace("multi-box","other")])assert.throws(()=>inspectVestbadTower(changed,r.url));
  let calls=0;await assert.rejects(readVestbadTower(r.url,async()=>{calls++;return new Response(synthetic,{status:200})}),/Changed Vestbad pool article/u);assert.equal(calls,1);
 }
 await assert.rejects(readVestbadTower(vestbadTowerArticle,()=>assert.fail("Wrong source must not fetch")));
});
test("Vestbad gallery photos scope exact physical outdoor facilities until summer review",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-vestbad-friluftsbad")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readVestbadTower);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-vestbad-friluftsbad").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [vestbadTower]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different harbour";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.vestbadTower)));
});
