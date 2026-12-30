import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {moaPool,parseMoaPool} from "../scripts/norwegian-moa-hours.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===moaPool.id);
const time=new Date("2026-12-30T23:45:00Z");
const url=moaPool.url(moaPool.id);
const hours=readFileSync(new URL("./fixtures/moa-hours-2026-12-30.html",import.meta.url),"utf8");
const inventory=readFileSync(new URL("./fixtures/moa-facilities-2026-12-30.html",import.meta.url),"utf8");

test("Moa keeps ordinary weekday and weekend access separate from the labelled dated closures",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,input,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},
    download:async()=>{throw Error("fixture only");},fetchImpl:async address=>{
      if(address!==url)throw Error("unrelated");
      return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:address});
    }});
  const result=await run(snapshot,hours,time);
  const section=result.facilities[0].sections[0],[swim,entry]=section.hours;
  assert.equal(section.sources.hours.url,url);
  assert.deepEqual(hoursFor(section,swim,"2026-12-31","no"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-01","no"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-02","no"),[{start:600,end:870}]);
  assert.deepEqual(hoursFor(section,entry,"2027-01-02","no"),[{start:600,end:840}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-07","no"),[{start:660,end:1170}]);
  assert.deepEqual(hoursFor(section,entry,"2027-01-07","no"),[{start:660,end:1140}]);
  assert.equal(section.amenities.divingTower.available,true);
  assert.ok(moaPool.matches(result.facilities[0],section));
  const later=new Date("2026-12-31T12:00:00Z");
  const failed=await run(result,hours.replace("Nyttårsaften og 1. nyttårsdag","1. nyttårsdag"),later);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,section.sources.hours);
  assert.deepEqual(failed.facilities[0].sections[0].hours,section.hours);
  assert.throws(()=>parseMoaPool(hours,{url,checkedAt:"2027-02-01T00:00:00Z"},moaPool.id),/expired/u);
});

test("Moa’s official facility inventory proves a 5 metre platform, not just a springboard",()=>{
  const page=nordicReviewedArticles("no",current,time.toISOString(),true).find(row=>row.url==="https://moasvommehall.no/fasiliteter/");
  const section=structuredClone(current.sections[0]);
  applyNordicReviewedArticle(page,section,inventory,time.toISOString());
  assert.equal(section.amenities.divingTower.available,true);
  const before=structuredClone(section);
  assert.throws(()=>applyNordicReviewedArticle(page,section,inventory.replace("1m, 3m og 5m","1m og 3m"),time.toISOString()));
  assert.deepEqual(section,before);
});
