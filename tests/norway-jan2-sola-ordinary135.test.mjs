import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applySolaOrdinary135,solaOrdinary135 as r} from "../scripts/norwegian-sola-ordinary135.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T06:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(){const f=structuredClone(original),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Sola Strand ordinary wellness inventory excludes a separate warm tub but retains privately booked hydrotherapy",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applySolaOrdinary135("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/separat bestillbar 30-minutters Klafs/);
 assert.match(s.visit.notes.join(" "),/egen behandlingspris/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applySolaOrdinary135("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.address="Other address";
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applySolaOrdinary135("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Sola Strand production overlay preserves previous independently measured cold plunge",()=>{
 const c=structuredClone(seed),s=c.facilities.find(f=>f.id===r.sectionId).sections[0];
 s.pools[1].temperature=[4,4];s.pools[1].temperatureSource={url: "https://www.solastrandhotel.no/basseng-stavanger",checkedAt:"2027-01-01T00:08:07.310Z"};
 applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.deepEqual(s.pools[1].temperature,[4,4]);assert.equal(s.pools.length,2);
 validateMarketCatalogue("no",c);
});
