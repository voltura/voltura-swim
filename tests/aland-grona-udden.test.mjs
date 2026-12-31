import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {amenityPages,applyAmenityPage} from "../scripts/nordic-amenity-pages.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json",import.meta.url),"utf8"));
const id="ax-grona-udden-strandbastu",f=seed.facilities.find(x=>x.id===id),s=f.sections[0],now="2026-12-31T13:27:40Z";
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>f.id!==id);
const page=f=>nordicReviewedArticles("ax",f,now,true).find(p=>p.keys.includes("admission"));
test("Gröna Udden adds private shore sauna hire without walk-in opening or a manufactured pool",async()=>{
 validateMarketCatalogue("ax",seed,true);assert.equal(seed.facilities.length,13);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 assert.deepEqual(s.location,[60.091096238321,19.950640797615]);assert.equal(s.reservationOnly,true);assert.equal(s.nonPublicAccess,"privateHire");
 assert.deepEqual(s.hours,[]);assert.deepEqual(s.pools,[]);assert.equal(s.amenities.hotTub.available,null);
 assert.ok(page(f));assert.equal(amenityPages("ax",f).length,2);
 const wrong=structuredClone(f);wrong.sections[0].address="other beach";assert.equal(page(wrong),undefined);assert.deepEqual(amenityPages("ax",wrong),[]);
 const walkin=structuredClone(f);walkin.sections[0].reservationOnly=false;assert.equal(page(walkin),undefined);assert.deepEqual(amenityPages("ax",walkin),[]);
 const replay=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const first=await replay(prior),second=await replay(first);
 assert.deepEqual(first.facilities.map(x=>x.id),second.facilities.map(x=>x.id));assert.deepEqual(first.facilities.find(x=>x.id===id).sections[0].admission,s.admission);
});
test("Live operator page confirms current hire price and FAQ confirms non-staying guests",{skip:process.env.AX_GRONA_LIVE!=="1"},async()=>{
 const p=page(f),c=structuredClone(s);
 applyNordicReviewedArticle(p,c,await fetchNordicSource(p.url),now);
 assert.deepEqual(c.admission[0].prices,s.admission[0].prices);assert.equal(c.admission[0].checkedAt,now);
 assert.match(c.admission[0].terms[0],/exakt fyra/);
 for(const key of ["sauna","relaxArea","cafe"])c.amenities[key].available=null;
 for(const a of amenityPages("ax",f)){
  const body=await fetchNordicSource(a.url);if(a.url.includes("vanliga-fragor"))assert.match(reviewedArticleFingerprint(body,a.url).text,/även kan bokas av dig som inte bor på campingen/);
  applyAmenityPage({...a,verifyProof:true},c,body,now);
 }
 const url=s.sources.details.url,details=reviewedArticleFingerprint(await fetchNordicSource(url),url);
 assert.ok(details.text.includes("60.091096238321, 19.950640797615"));
 for(const key of ["sauna","relaxArea","cafe"]){assert.equal(c.amenities[key].available,true);assert.equal(c.amenities[key].source.checkedAt,now);}
 assert.deepEqual(c.pools,[]);assert.deepEqual(c.hours,[]);
});
