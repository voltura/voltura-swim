import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8")),now="2026-12-31T11:20:58Z";
const lys="is-lysuholslaug",sty="is-sundlaug-stykkisholms",site=(d,id)=>d.facilities.find(f=>f.id===id),section=(d,id)=>site(d,id).sections[0];
const url="https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/lysulaugar";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("temperature")&&(p.url===url||p.url===section(seed,sty).website));
test("Only the old Lýsulaugar main pool label is clarified; the municipal wider range remains variable",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const next=await refresh(seed),s=section(next,lys),old=section(seed,lys);
 assert.equal(s.pools[0].name,"Stóra laugin");assert.deepEqual(s.pools[0].temperatureRangeApproximate,[24,35]);
 assert.deepEqual(s.pools.slice(1),old.pools.slice(1));assert.deepEqual(s.sources.poolMeasurements,old.sources.poolMeasurements);
 assert.ok(s.visit.notes.some(n=>n.includes("28–34 °C")));
 for(const n of old.visit.notes)assert.ok(s.visit.notes.includes(n));
 assert.deepEqual(s.visit,section(await refresh(next),lys).visit);
 assert.deepEqual(section(next,sty).pools.find(p=>p.name==="Kaldur pottur 4–6°C").temperature,[4,6]);
 const wrong=structuredClone(site(seed,lys));wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Live municipality pages reproduce the main-pool variable range and separate cold-pot range without overwriting independent metadata",{skip:process.env.IS_WEST_MINERAL_LIVE!=="1"},async()=>{
 for(const id of [lys,sty]){
  const f=site(seed,id),p=pageFor(f),s=structuredClone(f.sections[0]),html=await fetchNordicSource(p.url);
  applyNordicReviewedArticle(p,s,html,now);
  if(id===lys){
   assert.deepEqual(s.pools[0].temperatureRangeApproximate,[24,35]);assert.equal(s.pools[0].name,"Stóra laugin");
   const conflicting=structuredClone(f.sections[0]);conflicting.pools[0].temperature=[30,30];
   applyNordicReviewedArticle(p,conflicting,html,now);
   assert.deepEqual(conflicting.pools[0],{name:"Stóra laugin (28–34°C)",kind:"leisure",temperature:[30,30]});
  } else assert.deepEqual(s.pools.find(p=>p.name==="Kaldur pottur 4–6°C").temperature,[4,6]);
 }
});
