import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {askoyReviewedSeed} from "../scripts/norwegian-askoy-inventory127.mjs";
import {applyAskoyArenaEvidence130,askoyArenaEvidence130} from "../scripts/norwegian-askoy-arena-evidence130.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T03:30:00Z";
const restored=()=>{
 const f=structuredClone(askoyReviewedSeed()[0]),s=f.sections[0];
 s.pools=[{name:"25 m basseng",kind:"lap",length:25},{name:"Opplæringsbasseng",kind:"teaching",length:12.5}];
 s.sources.poolMeasurements={url:s.website,checkedAt:"2027-01-01T22:55:04.409Z"};
 for(const k of ["hotTub","cafe","accessible"])s.amenities[k]={available:null};
 s.visit.notes=s.visit.notes.filter(x=>!x.startsWith("Prosjektrapporten"));
 s.visit.links=s.visit.links.filter(x=>![askoyArenaEvidence130.built.url,askoyArenaEvidence130.faq.url,askoyArenaEvidence130.association.url].includes(x.url));
 return f;
};
test("completed Askøy Arena evidence fills exact new-inventory questions and physical fields without temperature or installed tower inference",()=>{
 const f=restored(),s=f.sections[0],prior=structuredClone(f);
 assert.ok(applyAskoyArenaEvidence130(f,at));
 assert.deepEqual(f,askoyReviewedSeed()[0]);
 assert.deepEqual(f,seed.facilities.find(x=>x.id===f.id));
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.accessible.available,true);
 assert.match(s.amenities.cafe.guidance,/Kiosk.*ikke dokumentasjon/);
 assert.match(s.amenities.accessible.guidance,/selvstendig overføring/);
 assert.equal(s.amenities.gym.available,null);assert.equal(s.amenities.divingTower.available,null);
 assert.equal(s.pools[0].lanes,6);assert.equal(s.pools[0].depthMaximum,3.8);
 assert.equal(s.pools[0].width,undefined);assert.equal(s.pools[1].width,9.7);
 assert.ok(s.pools.every(p=>!p.temperature&&!p.temperatureApproximate));
 assert.deepEqual(s.sources.facts,prior.sections[0].sources.facts);
 assert.deepEqual(s.hours,prior.sections[0].hours);assert.deepEqual(s.admission,prior.sections[0].admission);
 assert.deepEqual(s.schedules,prior.sections[0].schedules);assert.equal(applyAskoyArenaEvidence130(f,at),false);
 validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
});
test("exact identity, time, inventory and independent proofs prevent accidental replacement",()=>{
 const f=restored(),other=askoyReviewedSeed()[1],before=structuredClone(other);
 assert.equal(applyAskoyArenaEvidence130(other,at),false);assert.deepEqual(other,before);
 for(const when of ["2027-01-01T23:59:59Z","2027-07-01T03:00:00Z"]){const copy=structuredClone(f);assert.equal(applyAskoyArenaEvidence130(copy,when),false);assert.deepEqual(copy,f);}
 const altered=structuredClone(f);altered.sections[0].location[0]+=0.01;assert.equal(applyAskoyArenaEvidence130(altered,at),false);
 const s=f.sections[0],ind={available:true,source:{url:"https://example.org/independent",checkedAt:at}};
 s.amenities.hotTub=ind;s.pools.push({name:"New basin",kind:"leisure"});s.amenities.accessible=ind;
 assert.ok(applyAskoyArenaEvidence130(f,at));assert.deepEqual(s.amenities.hotTub,ind);assert.deepEqual(s.amenities.accessible,ind);assert.equal(s.pools.length,3);assert.equal(s.pools[0].lanes,undefined);
 const more=restored();more.sections[0].pools.push({name:"Additional pool",kind:"leisure"});assert.ok(applyAskoyArenaEvidence130(more,at));assert.equal(more.sections[0].amenities.hotTub.available,null);
});
