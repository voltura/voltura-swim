import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-vesturbaejarlaug", f=seed.facilities.find(f=>f.id===id), now="2026-12-31T11:07:22Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.url.endsWith("/um-vesturbaejarlaug"));
const temperatures=[[27,30],[32,32],[37,37]];
test("Vesturbæjarlaug municipal basin temperatures and designated relaxation area stay independently scoped",async()=>{
 const p=pageFor(f);assert.ok(p);assert.ok(p.keys.includes("relaxArea")&&p.keys.includes("temperature"));
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const next=await refreshNordicCatalogue(seed,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const s=next.facilities.find(x=>x.id===id).sections[0];
 assert.deepEqual(s.pools.map(x=>x.temperature),temperatures);assert.equal(s.amenities.relaxArea.available,true);
 assert.deepEqual(s.pools[0].lanesSource,f.sections[0].pools[0].lanesSource);
 assert.deepEqual(s.sources.poolMeasurements,f.sections[0].sources.poolMeasurements);
});
test("Live current official article confirms separate lap, child and paddling pool temperatures", {skip:process.env.IS_VESTUR_LIVE!=="1"},async()=>{
 const p=pageFor(f),s=structuredClone(f.sections[0]),before=s.pools[0].lanesSource;
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 assert.deepEqual(s.pools.map(x=>x.temperature),temperatures);
 assert.ok(s.pools.every(x=>x.temperatureSource.checkedAt===now));
 assert.equal(s.amenities.relaxArea.available,true);
 assert.deepEqual(s.pools[0].lanesSource,before);
});
