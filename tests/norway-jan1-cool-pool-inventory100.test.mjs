import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianCoolPoolReviews } from "../scripts/norwegian-cool-pool-inventory.mjs";
import { applyNordicVisitorReview,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { ovreEikerEvidence,applyOvreEikerFacts } from "../scripts/norwegian-ovre-eiker.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { documentedAmenity } from "../src/model.ts";
const at="2027-01-01T13:18:00Z",expiry="2027-06-30T22:00:00Z";
const ids=["no-bokemoa-svommehall","no-vestfossen-folkebad"];
const rules=ids.map(id=>norwegianCoolPoolReviews.find(r=>r.sectionId===id));
const tasta=nordicPoolReviews.get("no-tastahallen").find(r=>r.checkedAt==="2027-01-01T12:51:27.843Z");
const get=(c,id)=>{const f=c.facilities.find(f=>f.id===id);return {facility:f,section:f.sections.find(s=>s.id===id)};};
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,hydrate){
  if(hydrate){
    // Historical seed may predate the separate verified nominal pools.
    // Hydrate only previously dated rules and exact existing Vestfossen fact.
    for(const id of [...ids,"no-tastahallen"]){
      const o=get(c,id);
      applyNordicVisitorReview("no",o.facility,o.section,o,"2027-01-01T12:49:00Z");
    }
    const v=get(c,ids[1]).section;
    if(v.pools.length===0){
      assert.equal(recordNordicVisitorFacts(v,rules[1],src(rules[1])),false);
      v.pools=[{name:"Folkebadbasseng",kind:"leisure",length:16.5,temperature:[28,28],
        temperatureSource:{url:rules[1].url,checkedAt:"2026-12-11T12:46:54.660Z"}}];
    }
  }
  const before=await collectionHealth(c,new Date(at));
  for(const r of rules){
    const o=get(c,r.sectionId),s=o.section,prior=structuredClone(s);
    assert.deepEqual(s.amenities.hotTub,{available:null});
    const plan=nordicReviewedArticles("no",o.facility,at,true).filter(p=>p.rules.includes(r));
    assert.equal(plan.length,r.ovreEikerDigest?0:1);
    assert.equal(applyNordicVisitorReview("no",o.facility,s,o,at),true);
    prior.amenities.hotTub={available:false,source:src(r),validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};
    assert.deepEqual(s,prior);
    assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
    for(const modify of [s=>s.pools.push({name:"New pool"}),s=>s.address="Other address",
      s=>s.pools[0].temperatureSource.url="https://example.invalid/",s=>s.pools[0].temperatureApproximate=34]){
      const other=structuredClone(s);other.amenities.hotTub={available:null};modify(other);assert.equal(recordNordicVisitorFacts(other,r,src(r)),false);
    }
    const expired=structuredClone(s);expired.amenities.hotTub={available:null};
    assert.equal(recordNordicVisitorFacts(expired,r,{url:r.url,checkedAt:expiry},true),false);
    const independent=structuredClone(s);independent.amenities.hotTub={available:true,source:{url:"https://example.invalid/",checkedAt:at}};
    assert.equal(recordNordicVisitorFacts(independent,r,src(r)),false);
    assert.equal(independent.amenities.hotTub.available,true);
  }
  const o=get(c,"no-tastahallen"),s=o.section,main=structuredClone(s),old=s.pools.length;
  assert.equal(old,1);
  assert.equal(applyNordicVisitorReview("no",o.facility,s,o,at),true);
  main.pools.push({name:"Varmtvannsbasseng (begrenset adgang)",kind:"leisure",restricted:true,temperatureApproximate:33,temperatureSource:src(tasta)});
  assert.deepEqual(s,main);
  applyNordicVisitorReview("no",o.facility,s,o,at);assert.deepEqual(s,main);
  assert.equal(s.amenities.hotTub.available,null);
  assert.equal(s.pools[1].length,undefined);
  validateMarketCatalogue("no",c,true);
  const after=await collectionHealth(c,new Date(at)),expired=await collectionHealth(c,new Date("2027-07-01T12:00:00Z"));
  for(const id of ids){
    assert.ok(before.queue.some(q=>q.section===id&&q.field==="hotTub"));
    assert.ok(!after.queue.some(q=>q.section===id&&q.field==="hotTub"));
    assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"));
  }
  assert.equal(before.queue.filter(q=>q.section==="no-tastahallen").length,after.queue.filter(q=>q.section==="no-tastahallen").length);
}
test("Two additional exact complete inventories and restricted separate warm pool, with all prior scope preserved",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual two new hotTub answers, no Tasta metric addition",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Exact native and owner source reread, Vestfossen existing accordion only",async()=>{
  for(const r of [rules[0],tasta]){
    const response=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});
    assert.equal(response.status,200);const f=reviewedArticleFingerprint(await response.text(),r.url);
    assert.equal(f.digest,r.digest);
    assert.ok(f.text.includes(r.amenities?.hotTub??r.pools[0].proof));
    if(r===tasta)assert.match(f.text,/Varmtvannsbassenget i Tastahallen er åpent/u);
  }
  const v=rules[1],response=await fetch(v.url,{redirect:"error",signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200);const html=await response.text();
  assert.equal(createHash("sha256").update(ovreEikerEvidence(html,"v","venue")).digest("hex"),v.ovreEikerDigest);
  const c=structuredClone(catalogue),s=get(c,v.sectionId).section;
  applyOvreEikerFacts("v",html,s,at);assert.deepEqual(s.amenities.hotTub.source,src(v));
  assert.equal(s.amenities.hotTub.available,false);
});
