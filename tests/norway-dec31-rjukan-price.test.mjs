import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read} from "node:fs";
import {rjukanPriceReview as review,rjukanPriceEvidence,readRjukanPrice} from "../scripts/norwegian-rjukan-price.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const seed=JSON.parse(read(new URL("../public/pilots/no/catalog.v1.json",import.meta.url)));
const original=seed.facilities.find(f=>f.id===review.sectionId);
const at="2026-12-31T16:00:00Z";
const evidence={title:"Priser og medlemskap – Rjukanbadet | Rjukanbadet",canonical:"https://rjukanbadet.no/",sectionCount:1,
  heading:"Drop-in priser",text:"ENKELTBESØK Drop-in priser "+review.proofs.join(" "),site:true};
test("Rjukanbadet price proof rejects wrong section, changed price, and unverified projection",()=>{
  assert.ok(rjukanPriceEvidence(review.url,evidence).length);
  for(const changed of [{site:false},{sectionCount:2},{canonical:"https://other.invalid/"},{heading:"Medlemskap"},
    {text:evidence.text.replace("kr 195","kr 196")},{text:evidence.text.replace("3 timer","2 timer")}])
    assert.throws(()=>rjukanPriceEvidence(review.url,{...evidence,...changed}));
  assert.throws(()=>rjukanPriceEvidence(review.url+"?different",evidence));
  const facility=structuredClone(original),section=facility.sections[0];
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===review.url);
  assert.ok(page?.readDocument===readRjukanPrice);
  assert.throws(()=>applyNordicReviewedArticle(page,section,rjukanPriceEvidence(review.url,evidence),at));
  assert.deepEqual(section,original.sections[0]);
  section.address="Different pool";
  assert.ok(!nordicReviewedArticles("no",facility,at,true).some(p=>p.url===review.url));
});
test("Rjukanbadet actual visible day-ticket proof is independently scoped",{
  skip:process.env.RJUKAN_PRICE_LIVE!=="1",
},async()=>{
  const data=await readRjukanPrice(review.url);
  assert.equal(createHash("sha256").update(data).digest("hex"),review.digest);
  const facility=structuredClone(original),section=facility.sections[0],now=new Date().toISOString();
  const page=nordicReviewedArticles("no",facility,now,true).find(p=>p.url===review.url);
  applyNordicReviewedArticle(page,section,data,now);
  assert.deepEqual(section.admission,[{url:review.url,checkedAt:now,...review.offer}]);
  for(const key of ["hours","pools","booking","location","amenities","visit"]) assert.deepEqual(section[key],original.sections[0][key]);
  section.admission[0].prices=["Independent updated rate"];
  const before=structuredClone(section);
  applyNordicReviewedArticle(page,section,data,now);
  assert.deepEqual(section,before);
});
