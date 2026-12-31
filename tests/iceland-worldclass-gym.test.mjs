import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandWorldClassGymReviews as reviews,worldClassGymEvidence,readWorldClassGym} from "../scripts/iceland-worldclass-gym.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

const at="2026-12-31T15:43:00.000Z";
const site=rule=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const pageFor=(rule,facility=site(rule))=>nordicReviewedArticles("is",facility,at,true).find(page=>page.rules.includes(rule));
test("World Class connected gym sources are pinned to three exact existing pools",async()=>{
  assert.equal(reviews.length,3);
  for(const rule of reviews){
    const facility=site(rule),[section]=facility.sections;
    const p=pageFor(rule,facility);
    assert.ok(p);
    for(const mutate of [
      (f)=>{f.name="Wrong pool";},(_f,s)=>{s.address="Other address";},
      (_f,s)=>{s.website+="?other";},(_f,s)=>{s.reservationOnly=true;},
    ]){const bad=site(rule);mutate(bad,bad.sections[0]);assert.equal(pageFor(rule,bad),undefined);}
    const before=structuredClone(section);
    assert.throws(()=>applyNordicReviewedArticle(p,section,Buffer.from("unsupported"),at),/changed/);
    assert.deepEqual(section,before);
  }
  assert.throws(()=>worldClassGymEvidence(reviews[0].url,{
    title:"Other | World Class",canonical:reviews[0].url,heading:"Hella",
    address:"Útskálar 4, 850 Hella",text:"UM STÖÐINA World Class Hella",
  }),/Changed/);
  await assert.rejects(readWorldClassGym(reviews[0].url,()=>{}),/live browser proof unavailable/);
});

test("World Class initial reviewed facts remove exactly three gym questions without implying pool tickets",async()=>{
  const snapshot={...seed,facilities:reviews.map(site)};
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
  for(const rule of reviews){
    const section=result.facilities.find(f=>f.id===rule.sectionId).sections[0];
    assert.deepEqual(section.amenities.gym,{available:true,source:{url:rule.url,checkedAt:rule.checkedAt}});
    assert.ok(section.visit.links.some(l=>l.url===rule.url));
    assert.ok(section.visit.notes.some(n=>n.includes("sér rekstraraðila")));
  }
  const health=await collectionHealth(result,new Date(at));
  assert.equal(health.queue.filter(x=>x.field==="gym").length,0);
});

test("World Class live rendered source preserves exact pin, gym evidence and distinct access",{
  skip:process.env.IS_WORLDCLASS_GYM_LIVE!=="1",
},async()=>{
  for(const rule of reviews){
    const data=await readWorldClassGym(rule.url);
    assert.equal(createHash("sha256").update(data).digest("hex"),rule.digest);
    const facility=site(rule),[section]=facility.sections;
    const p=pageFor(rule,facility);
    applyNordicReviewedArticle(p,section,data,at);
    assert.deepEqual(section.amenities.gym,{available:true,source:{url:rule.url,checkedAt:at}});
    assert.ok(section.visit.notes.some(n=>n.includes("sér rekstraraðila")));
    const independent=site(rule).sections[0];
    independent.amenities.gym={available:false,source:{url:"https://independent.example/",checkedAt:at}};
    applyNordicReviewedArticle(p,independent,data,at);
    assert.equal(independent.amenities.gym.available,false);
    assert.equal(independent.amenities.gym.source.url,"https://independent.example/");
  }
});
