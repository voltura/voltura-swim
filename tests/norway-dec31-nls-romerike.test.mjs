import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPoolReviews, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";

const at="2026-12-31T13:56:28Z",url="https://www.nls-romerike.no/svommehaller/";
test("NLS current venue directory supplies named Bjørkebadet and Jessheimbadet activities without claiming dates or ticket access",()=>{
  const html="<title>Venue catalogue</title><article><h1>Course venues</h1><p>Separate activities at named pools</p></article>";
  for(const [id,classes] of [["no-bjorkebadet",true],["no-jessheimbadet",false]]){
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
    const synthetic={...page,rules:page.rules.map(rule=>({...rule,digest:reviewedArticleFingerprint(html,url).digest}))};
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.amenities.babysim,{available:true,source:{url,checkedAt:at}});
    assert.deepEqual(s.amenities.classes,classes?{available:true,source:{url,checkedAt:at}}:before.amenities.classes);
    assert.ok(s.visit.links.some(x=>x.url===url));
    for(const field of ["hours","exceptions","admission","booking","pools"])assert.deepEqual(s[field],before[field]);
    assert.deepEqual(s.visit.notes,before.visit.notes);
    const wrong=structuredClone(f);wrong.sections[0].address="Other pool";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.url===url));
  }
});
test("Nannestad course operator fills complete named basin layout and exact thermal values only on reviewed predecessor",()=>{
  const f=structuredClone(catalogue.facilities.find(x=>x.id==="no-nannestad-svommehall")),s=f.sections[0];
  const rule=nordicPoolReviews.get(s.id).find(x=>x.url===url),source={url,checkedAt:at};
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
  const old=structuredClone(s);
  old.pools=[{name:"25 m basseng",length:25,kind:"lap"}];
  old.sources.poolMeasurements={url:s.website,checkedAt:"2026-12-31T11:45:55.767Z"};
  const changed=structuredClone(old);changed.pools[0].depth=[1,4];
  assert.equal(recordNordicPoolReview(changed,rule,source,true),false);
  const wrong=structuredClone(old);wrong.sources.poolMeasurements.url="https://other.invalid/";
  assert.equal(recordNordicPoolReview(wrong,rule,source,true),false);
  const preserved=structuredClone(old);
  assert.equal(recordNordicPoolReview(old,rule,source),false);
  assert.deepEqual(old,preserved);
  assert.equal(recordNordicPoolReview(old,rule,source,true),true);
  assert.deepEqual(old.pools.map(p=>[p.length,p.depth,p.temperature]),[[25,[1.3,4],[28,28]],[12.5,undefined,[33,33]]]);
  assert.ok(old.pools.every(p=>p.temperatureSource.url===url));
  assert.equal(old.pools[0].lanes,undefined);
  assert.equal(recordNordicPoolReview(old,rule,{url,checkedAt:"2026-12-31T14:00:00Z"},true),true);
  for(const field of ["hours","exceptions","admission","booking","amenities","visit"])assert.deepEqual(old[field],s[field]);
});
