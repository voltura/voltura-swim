import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const at="2027-01-01T13:48:00Z";
const ids=["no-haraldshallen-svommehall","no-elverum-svommehall","no-barentsbadet"];
const rules=ids.map(id=>nordicPoolReviews.get(id).find(r=>r.pdfPage&&r.pools.some(p=>p.temperatureApproximate===27)));
async function verify(c,hydrate){
 const before=await collectionHealth(c,new Date(at));
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections.find(s=>s.id===r.sectionId),o={facility:f,section:s};
  // Existing measured basins and independently verified earlier rules
  // run before these new temperature observations.
  if(hydrate || r.sectionId==="no-haraldshallen-svommehall")applyNordicVisitorReview("no",f,s,o,"2027-01-01T13:35:00Z");
  const prior=structuredClone(s),i=s.pools.findIndex(p=>p.name===r.pools[0].name);
  assert.ok(i>=0);assert.equal(s.pools[i].length,25);assert.equal(s.pools[i].temperature,undefined);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)&&p.readDocument));
  assert.ok(applyNordicVisitorReview("no",f,s,o,at));
  prior.pools[i].temperatureApproximate=27;prior.pools[i].temperatureSource={url:r.url,checkedAt:r.checkedAt};
  assert.deepEqual(s,prior);assert.ok(before.queue.some(q=>q.section===r.sectionId&&q.field==="temperature"));
 }
 const after=await collectionHealth(c,new Date(at));
 for(const id of ids)assert.ok(!after.queue.some(q=>q.section===id&&q.field==="temperature"));
 validateMarketCatalogue("no",c,true);
}
test("Three exact federation published main pool nominal temperatures without unrelated changes",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual three independently named temperature answers",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
