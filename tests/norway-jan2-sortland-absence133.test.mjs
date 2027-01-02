import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applySortlandAbsence133,sortlandAbsence133 as r} from "../scripts/norwegian-sortland-absence133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};
 s.pools=[{name:"25-meters basseng",length:25,temperatureApproximate:28,temperatureSource:{url:r.url,checkedAt:"2027-01-01T17:45:20.257Z"},lanes:6,lanesSource:{url:r.booking.url,checkedAt:"2027-01-01T10:58:33.334Z"}},{name:"Plaske-basseng",kind:"leisure",temperatureApproximate:31,temperatureSource:{url:r.url,checkedAt:"2027-01-01T17:45:20.257Z"}}];
 return {f,s,entry};}
test("Sortlandshallen exact ordinary two-pool roster excludes only a separate warm tub",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applySortlandAbsence133("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/integrerte dyser/);assert.match(s.amenities.hotTub.guidance,/særskilte terapibassenget/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applySortlandAbsence133("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","empty-pools","new-pool","changed-pool","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="empty-pools")s.pools=[];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-pool")s.pools[0].length=12;
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applySortlandAbsence133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Sortlandshallen production overlay keeps two named pool receipts and uses independently reviewed seed roster",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools[0].length,25);assert.equal(s.pools[1].temperatureApproximate,31);
 validateMarketCatalogue("no",c);
 const d=structuredClone(seed),t=d.facilities.find(f=>f.id===r.sectionId).sections[0];applyReviewedSections(d,seed,at,()=>{});
 assert.equal(t.pools.length,2);assert.equal(t.amenities.hotTub.available,false);
});
