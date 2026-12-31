import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-silfra-spa",f=seed.facilities.find(f=>f.id===id);
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
const now="2026-12-31T10:52:10Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("New Silfra Spa is a distinct public visitor facility with exact address, photo and dated seed",()=>{
 assert.equal(seed.facilities.length,166);validateMarketCatalogue("is",seed,true);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 const s=f.sections[0];assert.deepEqual(s.location,[64.13881,-21.88351]);
 assert.equal(s.hours[0].facilityOnly,true);
 assert.deepEqual(s.pools,[{name:"Flotlaug",kind:"leisure"}]);
 assert.equal(s.amenities.babysim.available,false);
 assert.ok(s.exceptions.every(e=>e.unconfirmed&&!e.intervals));
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Review adds Silfra Spa once, with public price, facility-only timetable and no fabricated swimming dimensions",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const first=await refresh(prior),second=await refresh(first);
 assert.equal(first.facilities.length,166);assert.deepEqual(first.facilities.map(x=>x.id),second.facilities.map(x=>x.id));
 const a=first.facilities.find(x=>x.id===id).sections[0],b=second.facilities.find(x=>x.id===id).sections[0];
 for(const key of ["admission","hours","exceptions","pools"]) {assert.deepEqual(a[key],f.sections[0][key]);assert.deepEqual(b[key],a[key]);}
});
test("Live official Icelandic spa tariff confirms public price, hotel price and eligibility",{skip:process.env.IS_SILFRA_LIVE!=="1"},async()=>{
 const p=pageFor(f),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 assert.deepEqual(s.admission[0].prices,["Dagsgestir 4.200 ISK","Hótelgestir 2.500 ISK"]);
 assert.equal(s.admission[0].checkedAt,now);
});
