import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyHaraldshallenAbsence133,haraldshallenAbsence133 as r} from "../scripts/norwegian-haraldshallen-absence133.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T05:00:00Z",original=seed.facilities.find(f=>f.id===r.sectionId);
function fixture(c=structuredClone(seed)){const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:original,section:original.sections[0]};return {f,s,entry};}
test("Haraldshallen standalone warm tub absent in documented ordinary public inventory only",()=>{
 const {f,s,entry}=fixture();
 s.amenities.gym={available:true,source:{url:"https://www.mova.no/treningssenter/haugesund",checkedAt:"2027-01-01T04:08:14.568Z"}};
 s.pools[0].temperatureApproximate=27;s.pools[0].temperatureSource={url:"https://www.medley.no/dokumenter/innbydelser/2026/September/20260905HaugesundSKAraberswimI.pdf",checkedAt:"2027-01-01T13:36:35.517Z"};
 const before=structuredClone(s);
 assert.equal(applyHaraldshallenAbsence133("no",f,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.source.url,r.url);
 assert.match(s.amenities.hotTub.guidance,/separate MOVA-tilbudet/);assert.match(s.amenities.hotTub.guidance,/Herregarderobens badstue er oppgitt ute av drift/);
 assert.deepEqual({...s,amenities:before.amenities,visit:before.visit},before);
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 assert.equal(applyHaraldshallenAbsence133("no",f,s,entry,at),false);
 for(const mode of ["early","expired","other-site","new-pool","changed-pool","independent-positive"]){
  const {f,s,entry}=fixture();let t=at;
  if(mode==="early")t="2027-01-02T01:00:00Z";
  if(mode==="expired")t="2027-06-30T22:00:00Z";
  if(mode==="other-site")s.location=[0,0];
  if(mode==="new-pool")s.pools.push({name:"New pool"});
  if(mode==="changed-pool")s.pools[0].width=12;
  if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};
  const before=structuredClone(s);assert.equal(applyHaraldshallenAbsence133("no",f,s,entry,t),false,mode);assert.deepEqual(s,before);
 }
});
test("Haraldshallen production overlay keeps ordinary gym and pool evidence",()=>{
 const c=structuredClone(seed),{s}=fixture(c);applyReviewedSections(c,seed,at,()=>{});
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.pools[0].width,12.5);
 assert.equal(s.amenities.gym.available,true);assert.match(s.amenities.sauna.guidance,/ikke i drift/);
 validateMarketCatalogue("no",c);
});
