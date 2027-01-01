import test from "node:test";
import assert from "node:assert/strict";
import {getDocumentProxy} from "unpdf";
import {createHash} from "node:crypto";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {documentedAmenity} from "../src/model.ts";
import {applyNordicVisitorReview,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const id="is-highland-baths",rule=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.amenities?.babysim);
const owner=seed.facilities.find(f=>f.id===id),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T05:10:00Z";
test("minimum age is not a tariff or seasonal opening claim",()=>{
 const f=structuredClone(owner),s=f.sections[0],prior=structuredClone(s);
 assert.equal(applyNordicVisitorReview("is",f,s,entry,now),true);
 assert.equal(s.amenities.babysim.available,false);
 assert.equal(s.amenities.babysim.source.url,rule.url);
 assert.equal(s.amenities.babysim.validTo,"2027-12-31");
 assert.equal(documentedAmenity(s,"babysim","2027-12-31").available,false);
 assert.equal(documentedAmenity(s,"babysim","2028-01-01").available,null);
 const expired=structuredClone(prior);
 recordNordicVisitorFacts(expired,rule,{url:rule.url,checkedAt:"2028-01-01T00:00:00Z"},true);
 assert.notEqual(expired.amenities.babysim?.available,false);
 assert.deepEqual(s.hours,prior.hours);assert.deepEqual(s.admission,prior.admission);assert.deepEqual(s.pools,prior.pools);
 const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===rule.url);
 assert.deepEqual(a.keys,["babysim","visitor"]);assert.ok(a.readDocument);
 assert.throws(()=>applyNordicReviewedArticle(a,s,new Uint8Array([0]),now));
 assert.ok(!nordicReviewedArticles("is",f,"2028-01-01T00:00:00Z",true).some(p=>p.url===rule.url));
});
test("live 2027 Highland Baths card confirms exact minimum age, not ordinary retail offer", {skip:process.env.IS_HIGHLAND_AGE_LIVE!=="1"},async()=>{
 const f=structuredClone(owner),s=f.sections[0],a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===rule.url);
 const b=await a.readDocument(a.url,fetch);assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
 const d=await getDocumentProxy(Uint8Array.from(b),{verbosity:0,isEvalSupported:false});try{
   const p=await d.getPage(1),text=(await p.getTextContent()).items.map(i=>i.str??"").join(" ").replace(/\s+/gu," ").trim();
   assert.ok(text.includes("Highland Baths prices 2027."));assert.ok(text.includes(rule.amenities.babysim));assert.ok(text.includes("travel agent"));
 }finally{await d.loadingTask.destroy();}
 const before=s.admission;applyNordicReviewedArticle(a,s,b,now);assert.equal(s.amenities.babysim.available,false);assert.deepEqual(s.admission,before);
});
