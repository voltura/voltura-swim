import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const rows=[["is-sundholl-selfoss","25 m útilaug",5],["is-sundlaugin-hrafnagili","25 m laug",4]],now="2026-12-31T11:17:02Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.url.startsWith("https://triathlon.is/keppni/"));
test("Exact national federation physical lane counts do not transfer to other basins or hours",async()=>{
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 for(const [id,pool,count] of rows){
  const f=seed.facilities.find(x=>x.id===id),s=next.facilities.find(x=>x.id===id).sections[0];
  const p=pageFor(f);assert.ok(p.keys.includes("dimensions"));
  const actual=s.pools.find(x=>x.name===pool);assert.equal(actual.lanes,count);assert.equal(actual.lanesSource.url,p.url);
  assert.ok(s.pools.filter(x=>x.name!==pool).every(x=>x.lanes===undefined));
  assert.deepEqual(s.hours,f.sections[0].hours);
  const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 }
});
test("Live event course descriptions still name each physical 25-metre basin and exact lane count",{skip:process.env.IS_FEDERATION_LANES_LIVE!=="1"},async()=>{
 for(const [id,pool,count] of rows){
  const f=seed.facilities.find(x=>x.id===id),p=pageFor(f),s=structuredClone(f.sections[0]);
  applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
  const actual=s.pools.find(x=>x.name===pool);assert.equal(actual.lanes,count);assert.equal(actual.lanesSource.checkedAt,now);
  assert.deepEqual(s.hours,f.sections[0].hours);
 }
});
