import assert from "node:assert/strict";
import {test} from "node:test";
import venues from "../data/registered-venues.json" with {type:"json"};
import {refreshSpaAmenities} from "../scripts/visitor-amenities.mjs";
const venue=venues.find(v=>v.id==="duva-pool-motion"),rule=venue.spaAmenityPages[0],now="2027-01-01T15:30:00Z";
const html='<main><div class="et_pb_text_inner"><h2>Boka privat spa</h2><ul><li>Loungeavdelning för avkoppling och umgänge</li><li>Möjlighet att beställa något enklare att äta och något gott i glasen</li></ul></div></main>';
const read=async()=>html,attempt=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
const owned={available:true,source:{url:rule.url,checkedAt:now}};
const independent={available:true,source:{url:"https://example.org/cafe",checkedAt:now}};
const note="Vid privat spabokning kan enklare mat och dryck beställas.";
const create=cafe=>({id:venue.id,name:venue.name,address:venue.address,website:venue.url,amenities:{gym:{available:true},...(cafe&&{cafe})},sources:{facts:{checkedAt:now}},visit:{notes:[note],links:[]}});
test("private group food order cannot prove an ordinary café, but lounge remains and unrelated facts are untouched",async()=>{
 const fresh=create(undefined),out=await refreshSpaAmenities(fresh,undefined,venue,read,attempt,now);
 assert.equal(out.cafe,undefined);
 assert.equal(out.relaxArea.available,true);
 assert.deepEqual(out.gym,fresh.amenities.gym);
 assert.deepEqual(fresh.visit.notes,[note]);
 assert.equal((await refreshSpaAmenities(create(owned),create(owned),venue,read,attempt,now)).cafe,undefined);
 assert.equal((await refreshSpaAmenities(create(owned),create(owned),venue,async()=>{throw Error("transport")},attempt,now)).cafe,undefined);
 assert.deepEqual((await refreshSpaAmenities(create(independent),create(owned),venue,read,attempt,now)).cafe,independent);
 assert.deepEqual((await refreshSpaAmenities(create(owned),create(independent),venue,read,attempt,now)).cafe,independent);
});
test("only exact Duva private-rental legacy wording is excluded, separate café source remains",async()=>{
 for(const wrong of [{...venue,id:"other"},{...venue,operator:"Other"},{...venue,municipalityCode:"0000"}]){
  assert.equal((await refreshSpaAmenities(create(undefined),undefined,wrong,read,attempt,now)).cafe.available,true);
 }
 const changed={...venue,spaAmenityPages:[{...rule,evidence:{...rule.evidence,cafe:"^I vårt café kan du köpa mat$"}}]};
 const real=html.replace("Möjlighet att beställa något enklare att äta och något gott i glasen","I vårt café kan du köpa mat");
 assert.equal((await refreshSpaAmenities(create(undefined),undefined,changed,async()=>real,attempt,now)).cafe.available,true);
 const other={url:independent.source.url,keys:["cafe"],evidence:{cafe:"^I vårt café kan du köpa mat$"}};
 const mixed={...venue,spaAmenityPages:[rule,other]};
 assert.deepEqual((await refreshSpaAmenities(create(owned),create(owned),mixed,async u=>u===rule.url?html:"<main><p>I vårt café kan du köpa mat</p></main>",attempt,now)).cafe,independent);
});
