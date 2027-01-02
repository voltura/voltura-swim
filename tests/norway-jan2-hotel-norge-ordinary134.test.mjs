import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyHotelNorgeOrdinary134,hotelNorgeOrdinary134 as r} from "../scripts/norwegian-hotel-norge-ordinary134.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Hotel Norge ordinary spa single named warmed pool, no standalone public warm tub",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyHotelNorgeOrdinary134("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/private hotellrom/);
 assert.deepEqual(s.pools,r.layout);assert.deepEqual(s.sources.poolMeasurements,{url:r.url,checkedAt:r.checkedAt});
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit,pools:before.pools,sources:before.sources},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applyHotelNorgeOrdinary134("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","independent-positive","independent-inventory"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.address="Other address";
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  if(mode==="independent-inventory")s.sources.poolMeasurements={url:"https://example.org",checkedAt:at};
  const before=structuredClone(s);assert.equal(applyHotelNorgeOrdinary134("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Hotel Norge keeps existing independent geometry and temperature of the same pool",()=>{
 const {f,s,entry}=fixture();s.pools=[{name:"Oppvarmet basseng",kind:"leisure",length:15,temperatureApproximate:30}];
 s.sources.poolMeasurements={url:"https://example.org",checkedAt:at};const before=structuredClone(s);
 assert.equal(applyHotelNorgeOrdinary134("no",f,s,entry,at),true);
 assert.deepEqual(s.pools,before.pools);assert.deepEqual(s.sources,before.sources);
});
test("Hotel Norge production overlay keeps independent cafe, gym and ordinary access",()=>{
 const c=structuredClone(seed),{s}=fixture(c);s.amenities.gym={available:true,source:{url:r.website,checkedAt:"2026-12-30T08:36:58.341Z"}};s.amenities.cafe={available:true,source:{url:"https://www.bergensentrum.no/bedrift/cafe-norge/",checkedAt:"2027-01-01T00:44:20.959Z"}};applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.deepEqual(s.pools,r.layout);
 assert.equal(s.amenities.gym.available,true);assert.equal(s.amenities.cafe.available,true);
 validateMarketCatalogue("no",c);
});
