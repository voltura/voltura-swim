import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyKarmoyBryneFacts, karmoyBryneVenue, karmoyBryneThrough } from "../scripts/norwegian-karmoy-bryne.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const at="2027-01-01T14:18:00Z",priorAt="2027-01-01T13:40:00Z";
const ids=["no-karmoyhallen","no-voldabadet","no-astveit-svommehall","no-slatthaughallen","no-moheia-bad","no-fordehuset-svommehall"];
const rules=ids.map(id=>nordicPoolReviews.get(id).find(r=>r.pdfPage&&r.checkedAt>priorAt));
function target(c,r){
 const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections.find(s=>s.id===r.sectionId);
 return {f,s,o:{facility:f,section:s}};
}
async function verify(c,hydrate){
 // Establish exactly the prior independent pool and visitor evidence
 // before observing new temperatures; the old seed predates some physical pools.
 for(const r of rules){
  const {f,s,o}=target(c,r);
  if(hydrate && r.sectionId==="no-karmoyhallen" && !s.pools.length){
   const source=readFileSync(new URL("./fixtures/karmoy-bryne-k.html",import.meta.url),"utf8");
   assert.ok(applyKarmoyBryneFacts("k",source,s,"2026-12-11T12:15:00Z"));
  }
  applyNordicVisitorReview("no",f,s,o,priorAt);
 }
 const before=await collectionHealth(c,new Date(at));
 for(const r of rules){
  const {f,s,o}=target(c,r),old=structuredClone(s),i=s.pools.findIndex(p=>p.name===r.pools[0].name);
  assert.ok(i>=0,r.sectionId);assert.equal(s.pools[i].length,25);assert.equal(s.pools[i].temperature,undefined);
  assert.equal(s.pools[i].temperatureApproximate,undefined);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)&&p.readDocument));
  if(r.sectionId==="no-karmoyhallen")assert.equal(karmoyBryneVenue("no",f,s),"k");
  assert.ok(applyNordicVisitorReview("no",f,s,o,at));
  old.pools[i].temperatureApproximate=r.pools[0].temperatureApproximate;
  old.pools[i].temperatureSource={url:r.url,checkedAt:r.checkedAt};
  assert.deepEqual(s,old,r.sectionId);
  if(r.sectionId==="no-karmoyhallen"){
   assert.equal(karmoyBryneVenue("no",f,s),"k");
   for(const alter of [p=>p[0].temperatureApproximate=29,p=>p[0].temperatureSource.url="https://other.invalid/",p=>p[0].length=50,p=>p[1].length=13,p=>p[0].temperatureSource.checkedAt="2026-12-31T00:00:00Z"]){
    const changed=structuredClone(f);alter(changed.sections[0].pools);
    assert.equal(karmoyBryneVenue("no",changed,changed.sections[0]),undefined);
   }
   assert.equal(karmoyBryneThrough("k",at),"2027-01-17");
  }
 }
 const after=await collectionHealth(c,new Date(at));
 // Some sites have independent warm/cold temperatures so their field
 // already closed; count only truly outstanding prior questions.
 const key=q=>q.section+"|"+q.field;
 const oldKeys=new Set(before.queue.map(key)),newKeys=new Set(after.queue.map(key));
 const resolved=[...oldKeys].filter(k=>!newKeys.has(k));
 const opened=[...newKeys].filter(k=>!oldKeys.has(k));
 assert.deepEqual(opened,[]);
 assert.deepEqual(resolved.sort(),ids.filter(id=>oldKeys.has(id+"|temperature")).map(id=>id+"|temperature").sort());
 for(const id of ids){
  const prior=before.registry.find(r=>r.section===id),current=after.registry.find(r=>r.section===id);
  assert.equal(current.status,prior.status,id);
  assert.deepEqual(current.sources.filter(r=>r.field==="venue"),prior.sources.filter(r=>r.field==="venue"),id);
 }
 validateMarketCatalogue("no",c,true);
 console.log("new temperature questions",resolved.length,resolved.sort().join(","));
}
test("Six federation nominal main-pool water descriptions preserve all independent prior evidence and hours routes",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual six scoped main-pool temperature enrichments",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
