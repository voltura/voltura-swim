import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorPools} from "../scripts/iceland-operator-reviews.mjs";
import {recordNordicPoolReview,applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T20:00:00Z",rule=icelandOperatorPools.find(r=>r.sectionId==="is-selarlaug"),source={url:rule.url,checkedAt:rule.checkedAt};
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
const row={name:"Sundlaug",length:12.5,width:6};
test("Selárlaug municipal school supplies only measured main pool dimensions",async()=>{
  const f=seed(),s=f.sections[0],cat={...catalogue,facilities:[f]},before=structuredClone(s);
  assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="dimensions"));
  assert.ok(applyNordicPoolReview("is",f,s,{facility:f,section:s},now));
  assert.deepEqual(s.pools,[row]);assert.deepEqual(s.sources.poolMeasurements,source);assert.equal(s.poolCount,undefined);
  const c=structuredClone(s);c.pools=before.pools;delete c.sources.poolMeasurements;assert.deepEqual(c,before);
  assert.ok(isCatalogue(cat));assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="dimensions"));
  assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="temperature"));
  const pages=nordicReviewedArticles("is",f,now,true).filter(p=>p.rules.includes(rule));assert.equal(pages.length,1);assert.ok(pages[0].keys.includes("dimensions"));
});
test("Selárlaug first layout never overwrites independently measured basins or changed destination",()=>{
  const f=seed(),s=f.sections[0],prior=structuredClone(f);
  s.pools=[{name:"Other",length:50}];s.sources.poolMeasurements={url:"https://example.com/independent",checkedAt:now};
  const b=structuredClone(s);assert.ok(!recordNordicPoolReview(s,rule,source));assert.deepEqual(s,b);
  const wrong=seed(),section=wrong.sections[0];section.address="Other address";
  const old=structuredClone(section);assert.ok(!applyNordicPoolReview("is",wrong,section,{facility:prior,section:prior.sections[0]},now));assert.deepEqual(section,old);
});
