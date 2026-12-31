import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-reykjafjardarlaug",now="2026-12-31T12:19:40Z";
const facility=d=>d.facilities.find(f=>f.id===id),f=facility(seed);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior&&r.sectionId===id));
const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
function measured(s){
 const source=s.sources.poolMeasurements;assert.equal(source.url,"https://laug.is/laug/reykjafjardarlaug");
 assert.deepEqual(s.pools[0],{...f.sections[0].pools[0],depth:[1.2,1.8]});
 assert.equal(s.pools[1].temperature,undefined);assert.equal(s.pools[1].temperatureMinimum,undefined);
 assert.deepEqual(s.pools[1].temperatureRangeApproximate,[40,45]);assert.equal(s.pools[1].temperatureSource.url,source.url);
 assert.equal(s.pools[1].depth,undefined);assert.deepEqual(s.hours,f.sections[0].hours);
 assert.deepEqual(s.visit,f.sections[0].visit);
}
test("Reykjafjarðarlaug's owned exact depth and natural spring typical range remain separate",async()=>{
 const next=await refresh(seed),s=facility(next).sections[0];measured(s);measured(facility(await refresh(next)).sections[0]);
 const wrong=structuredClone(f);wrong.sections[0].address="Wrong site";assert.equal(pageFor(wrong),undefined);
 const independent=structuredClone(seed),a=facility(independent).sections[0];
 a.sources.poolMeasurements={url:"https://example.org/independent",checkedAt:"2026-12-31T12:19:37Z"};
 a.pools[0].depth=[1,2];a.pools[1].temperature=[41,42];a.pools[1].temperatureSource=a.sources.poolMeasurements;
 const b=facility(await refresh(independent)).sections[0];assert.deepEqual(b.pools,a.pools);assert.deepEqual(b.sources.poolMeasurements,a.sources.poolMeasurements);
});
test("Exact direct directory page describes both named basins and their different scopes",{skip:process.env.IS_REYKJAFJARDAR_DEPTH_LIVE!=="1"},async()=>{
 const s=structuredClone(f.sections[0]),p=pageFor(f);assert.ok(p.keys.includes("temperature")&&p.keys.includes("dimensions"));
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);measured(s);
});
