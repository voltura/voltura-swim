import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync}from"node:fs";
import{inspectSauna85RestLocation,requireSauna85PauseProgramme,readSauna85Rest,sauna85RestLocations,sauna85RestReviews}from "../scripts/danish-sauna85-rest-source.mjs";
import{applyNordicVisitorReview}from "../scripts/nordic-reviewed-visitor-facts.mjs";
import{danishVisitorReviews}from "../scripts/danish-visitor-reviews.mjs";

function location(s){
 return '<html><head><title>Lokationer - Sauna85</title><link rel="canonical" href="'+sauna85RestLocations+'"></head><body><main><div id="'+s.slug+'" data-id="'+s.cardId+'" data-settings=\'{"animation":"fadeInUp"}\'><h3>'+s.name.replace("Sauna85 ","")+', Sauna85</h3><p>'+s.proof+'</p><img class="'+s.imageClass+'" alt="'+s.alt+'" src="https://www.sauna85.dk/wp-content/uploads/2026/04/'+s.image+'.webp" srcset="'+s.url+' 768w"></div></main></body></html>';
}
test("Sauna85 pause photo must match the exact current location card and public programme",async()=>{
 const [a,n]=sauna85RestReviews,h=location(a);
 assert.match(inspectSauna85RestLocation(h,a.url),/^[a-f0-9]{64}$/u);
 assert.throws(()=>inspectSauna85RestLocation(h,n.url));
 for(const changed of [h.replace("fadeInUp","other"),h.replace(a.url,n.url),h.replace('<img class','<img hidden class'),h.replace("Amager, Sauna85","Nordvest, Sauna85")])assert.throws(()=>inspectSauna85RestLocation(changed,a.url));
 const p='<html><head><title>Saunagus</title><link rel="canonical" href="https://www.sauna85.dk/saunagus/"></head><body><main><h1>Saunagus i Nordvest og Amager</h1><p>Pauserne bruges til at køle kroppen ned, gerne med et koldt bad, og til at genoplade med væske.</p></main></body></html>';
 assert.doesNotThrow(()=>requireSauna85PauseProgramme(p));
 assert.throws(()=>requireSauna85PauseProgramme(p.replace("køle kroppen ned","gå hjem")));
 await assert.rejects(readSauna85Rest(sauna85RestLocations,()=>assert.fail("Wrong source must not fetch")));
});
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
test("outdoor resting furniture applies separately to the two exact Copenhagen locations",()=>{
 for(const r of sauna85RestReviews){
  const review=danishVisitorReviews.find(x=>x.url===r.url),original=seed.facilities.find(f=>f.id===review.sectionId),f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};
  s.amenities.relaxArea={available:null};
  applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T11:50:00Z");
  const prior=structuredClone(s);
  assert.equal(applyNordicVisitorReview("dk",f,s,entry,"2027-01-01T12:18:00Z"),true);
  assert.equal(s.amenities.relaxArea.source.url,r.url);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.deepEqual(s.pools,prior.pools);
  assert.deepEqual(s.hours,prior.hours);
  assert.deepEqual(s.admission,prior.admission);
 }
});
