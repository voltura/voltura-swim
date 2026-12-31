import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaug-saudarkroks", now="2026-12-31T11:56:50Z";
const facility=d=>d.facilities.find(f=>f.id===id);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.rules.some(r=>r.geometryPrior&&r.sectionId===id));
const refresh=(d,time=now)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(time),canStartSource:()=>false,report:()=>{}});
const measured=s=>{
 assert.deepEqual(s.pools[0],{name:"25 m laug",kind:"lap",length:25,width:8,depth:[0.9,2.7]});
 assert.equal(s.sources.poolMeasurements.url,pageFor(facility(seed)).url);
};
test("Sauðárkrókur current regional inventory adds exact depth and width, preserving the independent hot tubs",async()=>{
 const prior=await refresh(seed,"2026-12-31T11:56:00Z"), baseline=facility(prior).sections[0];
 const next=await refresh(seed),s=facility(next).sections[0];measured(s);
 assert.deepEqual(s.pools.slice(1),baseline.pools.slice(1));assert.deepEqual(s.hours,baseline.hours);
 assert.deepEqual(s.visit,baseline.visit);assert.deepEqual(facility(await refresh(next)).sections[0].pools,s.pools);
 const wrong=structuredClone(facility(seed));wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
 const independent=structuredClone(prior),a=facility(independent).sections[0];
 a.sources.poolMeasurements={url:"https://example.org/other",checkedAt:"2026-12-31T11:56:00Z"};
 a.pools[0].width=9;
 assert.deepEqual(facility(await refresh(independent)).sections[0].pools[0],a.pools[0]);
});
test("Regional tourism authority confirms actual depth on named Sauðárkrókur pool",{skip:process.env.IS_SAUDARKROKS_DEPTH_LIVE!=="1"},async()=>{
 const prior=await refresh(seed,"2026-12-31T11:56:00Z"),f=facility(prior),s=structuredClone(f.sections[0]),p=pageFor(f);
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 measured(s);assert.deepEqual(s.pools.slice(1),f.sections[0].pools.slice(1));
});
