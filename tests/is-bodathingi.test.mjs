import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const id="is-sundlaugin-bodathingi",f=seed.facilities.find(f=>f.id===id),s=f.sections[0];
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
const now="2026-12-31T11:26:10Z",nextYear="2027-01-05T14:00:00Z";
const pageFor=(f,at=nextYear)=>nordicReviewedArticles("is",f,at,true).find(p=>p.keys.includes("admission"));
test("Municipal public swimming restricted to seniors is never an unrestricted session",()=>{
 assert.equal(seed.facilities.length,168);validateMarketCatalogue("is",seed,true);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 assert.equal(s.location,undefined);assert.equal(s.address,"Boðaþing 9, 203 Kópavogur");
 assert.ok(s.hours.every(h=>h.week.flat().every(i=>i.restricted===true&&!i.publicBookable)));
 assert.ok(s.visit.notes[0].includes("eingöngu fyrir 67 ára og eldri"));
 assert.equal(s.hours[0].validFrom,"2027-01-04");
 assert.deepEqual(s.pools,[{name:"Innilaug",kind:"leisure"}]);assert.equal(s.amenities.classes.available,true);
 assert.equal(pageFor(f,now),undefined);
 const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
});
test("New senior pool replay preserves restricted hours, with no early 2027 tariff",async()=>{
 const refresh=(d,at)=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(at),canStartSource:()=>false,report:()=>{}});
 const first=await refresh(prior,now),second=await refresh(first,now);
 assert.equal(first.facilities.length,168);assert.deepEqual(first.facilities.map(x=>x.id),second.facilities.map(x=>x.id));
 assert.equal(first.facilities.find(x=>x.id===id).sections[0].admission,undefined);
 const future=(await refresh(first,nextYear)).facilities.find(x=>x.id===id).sections[0];
 assert.deepEqual(future.hours,s.hours);
 assert.equal(future.admission,undefined); // Future tariffs need fresh proof, not an offline replay.
 assert.ok(pageFor(f));
});
test("Live official page confirms exact age, hours and 2027 price scope",{skip:process.env.IS_BODATHINGI_LIVE!=="1"},async()=>{
 const p=pageFor(f),t=structuredClone(s);
 applyNordicReviewedArticle(p,t,await fetchNordicSource(p.url),nextYear);
 assert.deepEqual(t.admission[0].prices,["67 ára og eldri frítt"]);
 assert.deepEqual(t.hours,s.hours);
});
