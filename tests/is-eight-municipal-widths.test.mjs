import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-neslaug", "is-skeidalaug", "is-sudurbaejarlaug", "is-sundlaug-siglufjardar", "is-sundlaug-olafsfjardar", "is-sundlaugin-i-vogum", "is-sundlaugin-laugaskardi", "is-sundlaugin-skagastrond"],now="2026-12-31T12:17:12Z";
const facility=(d,id)=>d.facilities.find(f=>f.id===id);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior&&r.sectionId===f.id));
const refresh=(d,time=now)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(time),canStartSource:()=>false,report:()=>{}});
function measured(id,s,f){
 const p=pageFor(f),rule=p.rules.find(r=>r.geometryPrior);
 assert.equal(s.sources.poolMeasurements.url,p.url);
 assert.ok(new Date(s.sources.poolMeasurements.checkedAt)>=new Date(rule.checkedAt));
 assert.equal(s.pools.length,f.sections[0].pools.length);
 for(const [i,pool] of s.pools.entries()){
  const old=f.sections[0].pools[i],expected=rule.pools[i];
  assert.equal(pool.name,old.name);assert.equal(pool.length,old.length);
  assert.equal(pool.width,expected.width);assert.deepEqual(pool.depth,expected.depth);assert.equal(pool.depthMaximum,expected.depthMaximum);
  assert.deepEqual(pool.lanesSource,old.lanesSource);assert.deepEqual(pool.temperatureSource,old.temperatureSource);
 }
 assert.deepEqual(s.hours,f.sections[0].hours,id);
}
test("Eight exact same-source predecessor scopes gain published widths without retiming lanes or temperature",async()=>{
 const before=await refresh(seed,"2026-12-31T12:17:00Z"),next=await refresh(seed);
 for(const id of ids){
  const f=facility(before,id),s=facility(next,id).sections[0];measured(id,s,f);
  const rule=pageFor(f).rules.find(r=>r.geometryPrior),time={url:rule.url,checkedAt:now};
  const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined,id);
  for(const change of [s=>{s.sources.poolMeasurements.url="https://example.org/independent";},
   s=>{s.sources.poolMeasurements.checkedAt="2026-12-31T12:17:11Z";},s=>{s.pools[0].length=26;},
   s=>{s.pools[0].width=9;}]){
   const independent=structuredClone(f.sections[0]);change(independent);const before=structuredClone(independent);
   assert.equal(recordNordicPoolReview(independent,rule,time),false,id);assert.deepEqual(independent,before,id);
  }
  const invalid=structuredClone(rule);invalid.pools[0].name="Other basin";
  const unchanged=structuredClone(f.sections[0]);assert.equal(recordNordicPoolReview(unchanged,invalid,time),false,id);assert.deepEqual(unchanged,f.sections[0],id);
  const replay=await refresh(next);measured(id,facility(replay,id).sections[0],f);
 }
});
test("Skeiðalaug's existing directory identity and exact municipal alias both retain the same width proof",async()=>{
 const migrated=structuredClone(seed),id="is-skeidalaug",s=facility(migrated,id).sections[0];
 s.website="https://laug.is/laug/skeidalaug";
 assert.equal(pageFor(facility(migrated,id)).url,s.sources.poolMeasurements.url);
 const next=await refreshNordicCatalogue(migrated,{reviewedSeed:migrated,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 assert.equal(facility(next,id).sections[0].pools[0].width,8);
});
test("Eight actual municipal pages match the reviewed pool geometry",{skip:process.env.IS_EIGHT_WIDTHS_LIVE!=="1"},async()=>{
 const before=await refresh(seed,"2026-12-31T12:17:00Z");
 for(const id of ids){
  const f=facility(before,id),s=structuredClone(f.sections[0]),p=pageFor(f);
  applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);measured(id,s,f);
 }
});
