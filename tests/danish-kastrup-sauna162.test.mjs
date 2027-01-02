import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyKastrupSauna162 as apply,kastrupSauna162 as r} from "../scripts/danish-kastrup-sauna162.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T14:45:00Z",f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Kastrup paid standalone sauna cabin has no equipped gym or separate hot tub; harbour outside scope",()=>{
 const v=structuredClone(f),s=v.sections[0],initial=structuredClone(f);s.reservationOnly=true;initial.sections[0].reservationOnly=true;
 applyNordicVisitorReview("dk",initial,initial.sections[0],entry,"2027-01-02T14:41:00Z");
 assert.equal(applyNordicVisitorReview("dk",v,s,entry,now),true);
 assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.hotTub.available,false);
 assert.deepEqual({...s.amenities,gym:initial.sections[0].amenities.gym,hotTub:initial.sections[0].amenities.hotTub},initial.sections[0].amenities);assert.deepEqual(s.hours,initial.sections[0].hours);assert.deepEqual(s.admission,initial.sections[0].admission);
 assert.deepEqual(s.pools,[]);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 assert.equal(apply("dk",v,s,entry,now),false);
 for(const [mut,time] of [[v=>{v.name="Wrong"},now],[v=>{v.sections[0].pools=[{name:"Other"}]},now],[v=>{v.sections[0].sources.facts={url:"https://example.com",checkedAt:now}},now],[()=>{},"2027-01-02T14:41:00Z"],[()=>{},"2027-04-30T22:00:00Z"]]){const n=structuredClone(f);n.sections[0].reservationOnly=true;mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);}
 const n=structuredClone(f);n.sections[0].reservationOnly=true;n.sections[0].amenities.gym={available:true,source:{url:"https://example.com",checkedAt:now}};assert.equal(apply("dk",n,n.sections[0],entry,now),true);assert.equal(n.sections[0].amenities.gym.available,true);
});
