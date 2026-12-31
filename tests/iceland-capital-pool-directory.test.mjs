import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandCapitalVisitorReviews as reviews,icelandCapitalPoolReviews as poolReviews,readCapitalDirectory,capitalDirectoryEvidence} from "../scripts/iceland-capital-pool-directory.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2026-12-31T15:54:00.000Z";
const site=rule=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const pageFor=(rule,facility=site(rule))=>nordicReviewedArticles("is",facility,at,true).find(page=>page.rules.includes(rule));
test("metropolitan directory review pins exclude foreign and renamed venues",()=>{
  assert.equal(reviews.length,7);assert.equal(poolReviews.length,1);
  for(const rule of reviews){
    const facility=site(rule),[section]=facility.sections,p=pageFor(rule,facility);
    assert.ok(p);
    for(const mutate of [(f)=>f.name="Wrong pool",(_f,s)=>s.address="Other address",(_f,s)=>s.website+="?other",(_f,s)=>s.reservationOnly=true]){
      const bad=site(rule);mutate(bad,bad.sections[0]);assert.equal(pageFor(rule,bad),undefined);
    }
    const before=structuredClone(section);
    assert.throws(()=>applyNordicReviewedArticle(p,section,Buffer.from("unsupported"),at),/changed/);
    assert.deepEqual(section,before);
    assert.throws(()=>capitalDirectoryEvidence("<main><h1>Wrong pool</h1><p>Veitingasala</p></main>",rule.url),/Changed/);
  }
});
test("seven food sales, Salalaug gym and Klébergslaug length resolve only exact evidence",async()=>{
  const snapshot={...seed,facilities:reviews.map(site)};
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
  for(const rule of reviews){
    const [section]=result.facilities.find(f=>f.id===rule.sectionId).sections;
    for(const key of Object.keys(rule.amenities))assert.deepEqual(section.amenities[key],{available:true,source:{url:rule.url,checkedAt:rule.checkedAt}});
    assert.equal(section.amenities.babysim?.available,site(rule).sections[0].amenities.babysim?.available);
    if(section.id==="is-klebergslaug"){assert.equal(section.pools[0].length,16.7);assert.equal(section.pools[1].length,undefined);}
  }
  const health=await collectionHealth(result,new Date(at));
  assert.equal(health.queue.filter(x=>x.field==="cafe"||x.facility==="is-salalaug"&&x.field==="gym"||x.facility==="is-klebergslaug"&&x.field==="dimensions").length,0);
});
test("metropolitan directory live rechecks the exact official record without overwriting independent facts",{skip:process.env.IS_CAPITAL_DIRECTORY_LIVE!=="1"},async()=>{
  for(const rule of reviews){
    const data=await readCapitalDirectory(rule.url);assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
    const facility=site(rule),[section]=facility.sections,p=pageFor(rule,facility);
    applyNordicReviewedArticle(p,section,data,at);
    assert.equal(section.amenities.cafe.available,true);assert.equal(section.amenities.cafe.source.checkedAt,at);
    const independent=site(rule).sections[0];independent.amenities.cafe={available:false,source:{url:"https://independent.example/",checkedAt:at}};
    applyNordicReviewedArticle(p,independent,data,at);assert.equal(independent.amenities.cafe.available,false);
    if(rule.sectionId==="is-klebergslaug")assert.equal(section.pools[0].length,16.7);
  }
});
