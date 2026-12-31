import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sjalfsbjorg-sundlaug",f=seed.facilities.find(f=>f.id===id),s=f.sections[0],timetable=icelandPools.find(p=>p.id===id);
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
const now="2026-12-31T12:45:15Z",source={url:s.website,checkedAt:now};
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("New public card-access pool has exact identity, restricted session and no invented single ticket",()=>{
 assert.equal(seed.facilities.length,168);validateMarketCatalogue("is",seed,true);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 assert.deepEqual(s.location,[64.1423944,-21.8956431]);assert.equal(s.address,"Hátún 12, Reykjavík");
 assert.ok(s.hours[0].week.flat().every(x=>x.restricted===true&&x.note==="Aðgangskort"));
 assert.ok(timetable.destination(f,s));assert.ok(timetable.owns(s,source));
 assert.equal(timetable.owns({...s,closure:{ongoing:true}},source),false);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);assert.equal(timetable.destination(wrong,wrong.sections[0]),false);
});
test("Reviewed seed admits exact card tariff without duplicate venue or general walk-in claim",async()=>{
 const run=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const a=await run(prior),b=await run(a);assert.equal(a.facilities.length,168);assert.deepEqual(a.facilities.map(f=>f.id),b.facilities.map(f=>f.id));
 const t=a.facilities.find(f=>f.id===id).sections[0];assert.deepEqual(t.hours,s.hours);
 assert.ok(t.admission[0].scope.includes("ekki stakur miði"));assert.equal(t.admission[0].prices[0],"Sex mánaða kort 15.000 ISK");
});
test("Official source directly confirms card terms and the Monday/Thursday restricted timetable",{skip:process.env.IS_SJALFSBJORG_LIVE!=="1"},async()=>{
 const h=await fetchNordicSource(s.website),p=pageFor(f),t=structuredClone(s);
 applyNordicReviewedArticle(p,t,h,now);assert.equal(t.admission[0].prices[0],"Sex mánaða kort 15.000 ISK");
 const hours=timetable.parse(h,source,id);assert.deepEqual(hours.hours[0].week,s.hours[0].week);assert.deepEqual(hours.exceptions,s.exceptions);
});
