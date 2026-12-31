import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-skalakot-spa",f=seed.facilities.find(f=>f.id===id);
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
const now="2026-12-31T10:56:15Z";
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("New Skálakot spa is a distinct public visitor facility with exact address, photo and dated seed",()=>{
 assert.equal(seed.facilities.length,168);validateMarketCatalogue("is",seed,true);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 const s=f.sections[0];assert.deepEqual(s.location,[63+34.267/60,-(19+47.702/60)]);
 assert.deepEqual(s.hours,[]);
 assert.deepEqual(s.pools,[]);
 assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.hotTub.available,true);
 assert.deepEqual(s.exceptions,[]);assert.equal(s.reservationOnly,undefined);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("Review adds Skálakot spa once, with public price, unknown regular timetable and no fabricated swimming dimensions",async()=>{
 const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const first=await refresh(prior),second=await refresh(first);
 assert.equal(first.facilities.length,168);assert.deepEqual(first.facilities.map(x=>x.id),second.facilities.map(x=>x.id));
 const a=first.facilities.find(x=>x.id===id).sections[0],b=second.facilities.find(x=>x.id===id).sections[0];
 for(const key of ["admission","hours","exceptions","pools"]) {assert.deepEqual(a[key],f.sections[0][key]);assert.deepEqual(b[key],a[key]);}
});
test("Live official Icelandic spa tariff confirms public price, private hire and hotel guest access",{skip:process.env.IS_SKALAKOT_LIVE!=="1"},async()=>{
 const p=pageFor(f),s=structuredClone(f.sections[0]);
 applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
 assert.deepEqual(s.admission[0].prices,["Dagsgestir 4.500 ISK á mann","Einkaaðgangur 45.000 ISK á klukkustund"]);
 assert.equal(s.admission[0].checkedAt,now);
});
