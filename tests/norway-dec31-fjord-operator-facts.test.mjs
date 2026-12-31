import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const at="2026-12-31T16:50:00Z";
const cases=[["no-sunndal-svommehall",["cafe","accessible"],"https://www.sunndal.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall-idrett-og-fritid/sunndal-svommehall/"],["no-saudahallen",["divingTower"],"https://saudahallen.no/utebad-innebad/"]];
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Exact coastal facilities add only named established amenities, not holiday hours or prices",()=>{
  for(const [id,keys,url] of cases){
    const f=get(id),s=f.sections[0],p=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url),r=p.rules.find(r=>keys.every(k=>r.amenities?.[k]));assert.ok(r);
    const before=structuredClone(s),source={url,checkedAt:at};assert.equal(recordNordicVisitorFacts(s,r,source,false),true);
    for(const k of keys)assert.equal(s.amenities[k].available,true);
    const still=Object.fromEntries(Object.entries(s.amenities).filter(([k])=>!keys.includes(k)));assert.deepEqual(still,Object.fromEntries(Object.entries(before.amenities).filter(([k])=>!keys.includes(k))));
    assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.admission,before.admission);
    assert.equal(recordNordicVisitorFacts(s,r,source,false),false);
    const wrong=get(id);wrong.sections[0].address="Another pool";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(r)));
  }
});
test("Named current operator facilities verify each exact amenity proof",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const [id,keys,url] of cases){
    const f=get(id),s=f.sections[0],p=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url),r=p.rules.find(r=>keys.every(k=>r.amenities?.[k]));
    const response=await fetch(url);assert.equal(response.url,url);assert.equal(response.status,200);const h=await response.text(),a=reviewedArticleFingerprint(h,url);assert.equal(a.digest,r.digest);
    for(const proof of Object.values(r.amenities))assert.ok(a.text.includes(proof),proof);
    if(r.visitProof)assert.ok(a.text.includes(r.visitProof));
    applyNordicReviewedArticle({...p,rules:[r]},s,h,at);
    for(const k of keys)assert.equal(s.amenities[k].available,true);
  }
});
