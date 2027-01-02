import test from "node:test";
import assert from "node:assert/strict";
import {carliaAgePages161,carliaAgeReceipt161,refreshCarliaAge161} from "../scripts/swedish-carlia-age161.mjs";
const r=carliaAgeReceipt161;
const section=()=>({id:r.id,name:"Spa Club Lagoon",website:"https://www.carlia.com/sv/lagoon",address:"Norra Drottninggatan 26",environment:"indoor",reservationOnly:true,amenities:{gym:{available:true}}});
const facility=s=>({id:r.id,name:s.name,operator:"Quality Hotel Carlia",municipalityCode:"1485",sections:[s]});
const no=async()=>undefined;
test("Carlia exact dated public daypass restriction never affects other facilities or overrides independently reported courses",async()=>{
 const s=section(),f=facility(s);
 assert.equal(carliaAgePages161(f,s,"2027-01-02").length,1);
 assert.deepEqual(carliaAgePages161(f,{...s,address:"another location"},"2027-01-02"),[]);
 await refreshCarliaAge161([f],new Map(),assert.fail,no,"2027-01-02T14:20:00Z","2027-01-02");
 assert.deepEqual(s.amenities.babysim,{available:false,source:{url:r.source,checkedAt:r.first},validTo:r.validTo,guidance:r.guidance});
 assert.deepEqual(s.amenities.gym,{available:true});
 await refreshCarliaAge161([f],new Map([[s.id,structuredClone(s)]]),assert.fail,no,"2027-02-01T10:00:00Z","2027-02-01");
 assert.deepEqual(s.amenities.babysim,{available:null});
 s.amenities.babysim={available:true,source:{url:"https://example.invalid/course",checkedAt:"2027-01-02T14:00:00Z"}};
 assert.equal(await refreshCarliaAge161([f],new Map(),assert.fail,no,"2027-01-02T14:20:00Z","2027-01-02"),false);
 assert.equal(s.amenities.babysim.available,true);
});
test("A changed complete native daypass verification retires the owned fact; transport failure does not restamp",async()=>{
 const s=section(),f=facility(s),stamp="2027-01-02T14:20:00Z";
 await refreshCarliaAge161([f],new Map(),assert.fail,no,stamp,"2027-01-02");
 const old=structuredClone(s);
 const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshCarliaAge161([f],new Map([[s.id,old]]),async()=>{throw Error("transport failure")},safe,"2027-01-04T10:00:00Z","2027-01-04");
 assert.deepEqual(s,old);
 await refreshCarliaAge161([f],new Map([[s.id,old]]),async()=>"<html>Unrelated</html>",safe,"2027-01-04T10:00:00Z","2027-01-04");
 assert.deepEqual(s.amenities.babysim,{available:null});
});

test("Carlia never overwrites a future-dated owned observation",async()=>{
 const s=section(),f=facility(s);
 await refreshCarliaAge161([f],new Map(),assert.fail,no,"2027-01-02T14:20:00Z","2027-01-02");
 s.amenities.babysim.source.checkedAt="2027-01-05T00:00:00Z";
 const future=structuredClone(s);
 assert.equal(await refreshCarliaAge161([f],new Map(),assert.fail,no,"2027-01-02T14:30:00Z","2027-01-02"),false);
 assert.deepEqual(s,future);
});
