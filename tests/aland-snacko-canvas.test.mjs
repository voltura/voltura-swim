import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
import {amenityPages,applyAmenityPage} from "../scripts/nordic-amenity-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json",import.meta.url),"utf8"));
const id="ax-snacko-canvas-bastuflotte",f=seed.facilities.find(x=>x.id===id),s=f.sections[0],now="2026-12-31T13:30:40Z";
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
test("Snäckö Canvas offers booked group sauna hire with no invented price, pool or hours",async()=>{
 validateMarketCatalogue("ax",seed,true);assert.equal(seed.facilities.length,13);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 assert.deepEqual(s.location,[60.3568429,19.7942817]);assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"privateHire");
 assert.deepEqual(s.hours,[]);assert.deepEqual(s.pools,[]);assert.equal(s.admission,undefined);assert.equal(s.amenities.hotTub.available,null);
 assert.equal(amenityPages("ax",f).length,2);
 const wrong=structuredClone(f);wrong.sections[0].reservationOnly=false;assert.deepEqual(amenityPages("ax",wrong),[]);
 const replay=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const first=await replay(prior),second=await replay(first);
 assert.deepEqual(first.facilities.map(x=>x.id),second.facilities.map(x=>x.id));assert.equal(first.facilities.find(x=>x.id===id).sections[0].admission,undefined);
});
test("Live group-hire, relaxation and official regional property map match Geta venue",{skip:process.env.AX_SNACKO_LIVE!=="1"},async()=>{
 const c=structuredClone(s);
 for(const key of ["sauna","relaxArea"])c.amenities[key].available=null;
 for(const a of amenityPages("ax",f))applyAmenityPage({...a,verifyProof:true},c,await fetchNordicSource(a.url),now);
 for(const key of ["sauna","relaxArea"]){assert.equal(c.amenities[key].available,true);assert.equal(c.amenities[key].source.checkedAt,now);}
 const url=s.sources.details.url,body=await fetchNordicSource(url);
 assert.match(reviewedArticleFingerprint(body,url).text,/Snäckövägen, 22340 Geta/);
 assert.ok(body.includes('lat="60.3568429"')&&body.includes('lng="19.7942817"'));
 assert.deepEqual(c.pools,[]);assert.deepEqual(c.hours,[]);assert.equal(c.admission,undefined);
});
