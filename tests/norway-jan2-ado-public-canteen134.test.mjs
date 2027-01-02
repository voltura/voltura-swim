import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAdoPublicCanteen134,adoPublicCanteen134 as r} from "../scripts/norwegian-ado-public-canteen134.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:30:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("AdO shared entrance public canteen is separate from swim admission and current opening",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyAdoPublicCanteen134("no",f,s,entry,at),true);
 assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.cafe.source.url,r.url);
 assert.match(s.amenities.cafe.guidance,/felles hovedinngang/);assert.match(s.amenities.cafe.guidance,/ikke inkludert i badebilletten/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 const rest=structuredClone(s.amenities);delete rest.cafe;assert.deepEqual(rest,before.amenities);
 assert.equal(applyAdoPublicCanteen134("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","independent-positive","independent-negative"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="independent-positive")s.amenities.cafe={available:true,source:{url:"https://example.org",checkedAt:at}};
  if(mode==="independent-negative")s.amenities.cafe={available:false,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyAdoPublicCanteen134("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("AdO production overlay preserves all ordinary pool and visitor evidence",()=>{
 const c=structuredClone(seed),{s}=fixture(c);s.visit.notes.push("Reparasjon tidlegast sensommeren 2027.");applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.hotTub.available,true);
 assert.match(s.visit.notes.join("\n"),/sensommeren 2027/);validateMarketCatalogue("no",c);
});
