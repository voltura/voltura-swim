import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {klosterbakkenTower133Review as r,klosterbakkenTower133Tuple,readKlosterbakkenTower133} from "../scripts/danish-klosterbakken-tower133.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
test("Klosterbakken verified opposing views distinguish flexible board from fixed tower without a jumping ban",async()=>{
 const v=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=v.sections[0],at="2027-01-02T05:30:00Z";
 const source={url:r.url,checkedAt:r.checkedAt};
 s.amenities.divingTower={available:null,source:{url:r.website,checkedAt:"2026-12-30T08:40:10.287Z"}};
 const before=structuredClone(v),page=nordicReviewedArticles("dk",v,at,true).find(p=>p.rules.includes(r));
 assert.equal(page.readDocument,readKlosterbakkenTower133);
 await assert.rejects(readKlosterbakkenTower133("https://other.invalid",()=>assert.fail("wrong route")));
 await assert.rejects(readKlosterbakkenTower133(r.url,async()=>new Response("<main>Changed</main>",{status:200})));
 assert.equal(recordNordicVisitorFacts({...s,address:"Another building"},r,source),false);
 assert.equal(recordNordicVisitorFacts(s,r,source,false,r.until),false);
 const bytes=Buffer.from(JSON.stringify(klosterbakkenTower133Tuple));
 assert.equal(createHash("sha256").update(bytes).digest("hex"),r.digest);
 assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("other"),at));
 applyNordicReviewedArticle(page,s,bytes,at);
 before.sections[0].amenities.divingTower={available:false,source,validTo:r.validTo,guidance:r.amenityGuidance.divingTower};
 assert.deepEqual(v,before);assert.equal(documentedAmenity(s,"divingTower","2027-07-01").available,null);
 assert.equal(recordNordicVisitorFacts(s,r,source),false);
 for(const previous of [{available:true,source:{url:r.website,checkedAt:r.checkedAt}},{available:null,source:{url:"https://example.invalid",checkedAt:r.checkedAt}}]){
   s.amenities.divingTower=previous;const old=structuredClone(s);
   assert.equal(recordNordicVisitorFacts(s,r,source),false);assert.deepEqual(s,old);
 }
});
