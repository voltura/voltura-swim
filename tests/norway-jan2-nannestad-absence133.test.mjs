import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNannestadAbsence133,nannestadAbsence133 as r} from "../scripts/norwegian-nannestad-absence133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};
 s.pools=[{name:"25 m basseng",length:25,kind:"lap",depth:[1.3,4],temperature:[28,28],temperatureSource:{url:"https://www.nls-romerike.no/svommehaller/",checkedAt:"2026-12-31T19:16:18.373Z"}},{name:"Opplæringsbasseng",length:12.5,kind:"teaching",temperature:[33,33],temperatureSource:{url:"https://www.nls-romerike.no/svommehaller/",checkedAt:"2026-12-31T19:16:18.373Z"}}];
 return {f,s,entry};}
test("Nannestad exact ordinary two-pool roster excludes only a separate warm tub",()=>{
 const {f,s,entry}=fixture(),before=structuredClone(s);
 assert.equal(applyNannestadAbsence133("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/integrerte dyser/);assert.match(s.amenities.hotTub.guidance,/tilknyttede idrettshallen/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applyNannestadAbsence133("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","empty-pools","new-pool","changed-pool","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="empty-pools")s.pools=[];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-pool")s.pools[0].length=12;
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyNannestadAbsence133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Nannestad production overlay keeps two named pool receipts and requires an exact complete current roster",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools[0].length,25);assert.deepEqual(s.pools[1].temperature,[33,33]);
 validateMarketCatalogue("no",c);
 const d=structuredClone(seed),t=d.facilities.find(f=>f.id===r.sectionId).sections[0];applyReviewedSections(d,seed,at,()=>{});
 assert.equal(t.pools.length,1);assert.equal(t.amenities.hotTub.available,null);
});
