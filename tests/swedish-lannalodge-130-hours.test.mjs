import test from "node:test";
import assert from "node:assert/strict";
import {refreshLannalodge130Hours,lannalodgeHoursMatch,lannalodgeHoursPages} from "../scripts/swedish-lannalodge-130-hours.mjs";
const url="https://lannalodge.se/varmt-valkommen-till-vart-nya-spa-pa-lanna-lodge/";
const stamp="2027-01-02T00:30:00Z";
const receipt="2027-01-02T00:25:09.522Z";
function fixture(){
 const spa={id:"lannalodge-spa",name:"Lannalodge Spa & Bastuvärld",address:"Lanna Golfbana 4",environment:"mixed",reservationOnly:true,website:"https://lannalodge.se/spapaket/",hours:[],sources:{hours:{url:"https://lannalodge.se/spapaket/",checkedAt:""},facts:{url:"https://lannalodge.se/spapaket/",checkedAt:stamp}},amenities:{sauna:{available:true}},pools:[{kind:"leisure",name:"Warm pool"}]};
 const beach={...structuredClone(spa),id:"lannalodge-beach-club",name:"Lannalodge Beach Club",environment:"outdoor",website:"https://lannalodge.se/beach-club/"};
 const f={id:"lannalodge",name:"Lannalodge Spa & Bastuvärld",operator:"Lannalodge",municipalityCode:"1814",sections:[spa,beach]};
 return {f,spa,beach};
}
const never=()=>{throw Error("unexpected network");};
test("exact Lannalodge spa four current daily booking sittings, not Beach Club or drop-in",async()=>{
 const {f,spa,beach}=fixture(),before=structuredClone(f);
 assert.deepEqual(lannalodgeHoursPages(f,spa,"2027-01-02"),[{url,keys:["hours"],validTo:"2027-03-31"}]);
 assert.deepEqual(lannalodgeHoursPages(f,beach,"2027-01-02"),[]);
 assert.equal(await refreshLannalodge130Hours([f],new Map(),never,never,stamp,"2027-01-02"),true);
 const g=spa.hours[0];assert.equal(g.weeklyBookingSlots,true);assert.equal(g.facilityOnly,true);
 for(const d of g.week){assert.deepEqual(d.map(s=>[s.start,s.end]),[[480,660],[840,960],[960,1080],[1080,1200]]);assert.ok(d.every(s=>s.restricted&&s.publicBookable));assert.ok(d[0].note.includes("Barn"));assert.equal(d[1].note,undefined);}
 assert.deepEqual(spa.sources.hours,{url,checkedAt:receipt});assert.deepEqual(beach,before.sections[1]);
 const expected=structuredClone(before.sections[0]);expected.hours=spa.hours;expected.sources.hours=spa.sources.hours;assert.deepEqual(spa,expected);
 assert.equal(await refreshLannalodge130Hours([f],new Map(),never,never,"2027-01-02T01:30:00Z","2027-01-02"),true);assert.equal(spa.sources.hours.checkedAt,receipt);
});
test("reject unrelated scope and conflicting standing hours; expire or remove only exact owned group on explicit changed page",async()=>{
 const {f,spa}=fixture();const other={label:"Other schedule",kind:"swim",source:{url:"https://example.test/actual"}};
 spa.hours=[other];assert.equal(await refreshLannalodge130Hours([f],new Map(),never,never,stamp,"2027-01-02"),false);assert.deepEqual(spa.hours,[other]);
 spa.hours=[];spa.address="other";assert.equal(await refreshLannalodge130Hours([f],new Map(),never,never,stamp,"2027-01-02"),false);spa.address="Lanna Golfbana 4";
 await refreshLannalodge130Hours([f],new Map(),never,never,stamp,"2027-01-02");
 const trySource=async(_name,fn)=>{try{return await fn()}catch{return undefined;}};
 await refreshLannalodge130Hours([f],new Map(),async()=>{throw Error("transport")},trySource,"2027-01-03T03:30:00Z","2027-01-03");
 assert.equal(spa.sources.hours.checkedAt,receipt);
 await refreshLannalodge130Hours([f],new Map(),async()=>"<html><head><title>new</title></head><body>Changed</body></html>",trySource,"2027-01-03T03:31:00Z","2027-01-03");assert.deepEqual(spa.hours,[]);
 await refreshLannalodge130Hours([f],new Map(),never,never,stamp,"2027-01-02");
 assert.equal(await refreshLannalodge130Hours([f],new Map(),never,never,"2027-04-01T00:00:00Z","2027-04-01"),true);assert.deepEqual(spa.hours,[]);
});
test("requires exact native canonical, fingerprint and visible owner proof",()=>{
 const a={canonical:url,digest:"66f84e61d877ec8549fd7b62f157066bd939342e84f00454878c2e08504d5cf9",text:"Varmt välkommen till Lanna Lodge Spa. Spat har sittningar varje dag klockan 08–11, 14–16, 16–18 och 18–20. På morgonspat klockan 08–11 är även barn välkomna."};
 assert.ok(lannalodgeHoursMatch(a));assert.ok(!lannalodgeHoursMatch({...a,digest:"changed"}));assert.ok(!lannalodgeHoursMatch({...a,canonical:"https://example.test"}));assert.ok(!lannalodgeHoursMatch({...a,text:"other"}));
});
