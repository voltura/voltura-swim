import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-gvendarlaug",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],now="2026-12-31T13:03:31Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.supplementalVisit?.note.includes("14 manns")));
const p=pageFor(f),rules=p.rules.filter(r=>r.supplementalVisit),source={url:p.url,checkedAt:rules[0].checkedAt};
test("Capacity note applies once to either exact known visitor predecessor, not to swimming geometry or amenities",()=>{
 for(const r of rules){
  const t=structuredClone(s);t.sources.visit=r.supplementalVisit.prior;const prior=structuredClone(t);
  for(const r of rules)recordNordicVisitorFacts(t,r,source);
  assert.deepEqual(t.visit.notes,[...prior.visit.notes,r.supplementalVisit.note]);assert.deepEqual(t.sources,prior.sources);
  assert.deepEqual(t.hours,prior.hours);assert.deepEqual(t.pools,prior.pools);assert.deepEqual(t.amenities,prior.amenities);
  for(const r of rules)assert.equal(recordNordicVisitorFacts(t,r,source),false);
 }
 const other=structuredClone(s);other.sources.visit.checkedAt=now;const prior=structuredClone(other);
 for(const r of rules)assert.equal(recordNordicVisitorFacts(other,r,source),false);assert.deepEqual(other,prior);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Current operator article confirms capacity without changing the independent temperature ranges",{skip:process.env.IS_GVENDARLAUG_CAPACITY_LIVE!=="1"},async()=>{
 const t=structuredClone(s);applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),now);
 assert.equal(t.visit.notes.filter(n=>n.includes("14 manns")).length,1);assert.equal(t.pools.length,s.pools.length);assert.deepEqual(t.pools[1],s.pools[1]);assert.deepEqual(t.sources.visit,s.sources.visit);
});
