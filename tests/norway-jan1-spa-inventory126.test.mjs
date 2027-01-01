import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianSpaInventory126 as rules,recordNorwegianSpaInventory126} from "../scripts/norwegian-spa-pool-inventory126.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T01:00:00Z";
test("Exact current Farris five constructed pools and Son only one certain named pool preserve independent facts",()=>{
 assert.deepEqual(rules.map(r=>r.pools.length),[5,1]);
 for(const r of rules){
  const facility=seed.facilities.find(f=>f.id===r.sectionId),f=structuredClone(facility),s=f.sections[0],entry={facility,section:facility.sections[0]};
  assert.deepEqual(s.pools,[]);const prior=structuredClone(s);
  if(r.from){applyNordicPoolReview("no",f,s,entry,r.checkedAt);assert.deepEqual(s,prior);}
  assert.ok(applyNordicPoolReview("no",f,s,entry,at));
  assert.deepEqual(s.pools,r.pools.map(({name,kind})=>({name,kind})));
  assert.equal(s.poolCount,undefined);assert.deepEqual(s.sources.poolMeasurements,{url:r.url,checkedAt:r.checkedAt});
  assert.ok(s.visit.notes.includes(r.note));assert.ok(s.visit.links.some(l=>l.url===r.url));
  prior.pools=s.pools;prior.sources.poolMeasurements=s.sources.poolMeasurements;prior.visit=s.visit;assert.deepEqual(s,prior);
  const known=structuredClone(s);known.pools[0].length=12;const before=structuredClone(known);
  assert.equal(recordNorwegianSpaInventory126(known,r,{url:r.url,checkedAt:at},true),false);assert.deepEqual(known,before);
  const wrong=structuredClone(facility.sections[0]);wrong.address="Incorrect address";
  assert.equal(recordNorwegianSpaInventory126(wrong,r,{url:r.url,checkedAt:at}),false);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===r.url&&p.rules.includes(r));assert.ok(page);assert.ok(!page.keys.includes("dimensions"));assert.ok(!page.keys.includes("temperature"));
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<head><title>Changed spa</title></head><main><h1>Changed spa</h1></main>",at));
  validateMarketCatalogue("no",{...seed,cardThumbnails:undefined,facilities:[f]});
 }
});
