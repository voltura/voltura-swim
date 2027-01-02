import test from "node:test";
import assert from "node:assert/strict";
import {kostaTemperatureNoticeRule as r,refreshKostaTemperatureNotice as refresh,verifyKostaTemperatureNotice as verify} from "../scripts/swedish-kosta-temperature-notice.mjs";
const read=async(_url,fn)=>{try{return await fn();}catch{return undefined;}};
const offline=async()=>{throw Error("transport");};
import {reviewSlot} from "../scripts/nordic-review-slots.mjs";
const weekly=()=>{let ms=Date.parse("2027-01-03T04:00:00Z");while(reviewSlot(new Date(ms).toISOString())!==137)ms+=1800000;return new Date(ms).toISOString();};
const fp=x=>x,at="2027-01-02T03:00:00Z";
const fixture=()=>{
 const s={id:r.id,name:r.name,address:r.address,environment:"mixed",reservationOnly:true,website:r.website,pools:[{name:"Pool",temperature:[38,38]}],hours:[{week:[null]}],admission:[{title:"Day spa",prices:["395 kr"]}],notices:[{from:"2027-01-01",url:r.website,text:"Independent notice"}]};
 return {s,f:{id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[s]}};
};
test("Kosta finite lower temperature warning preserves actual nominal temperatures, hours and unrelated notices",async()=>{
 const {s,f}=fixture(),old=structuredClone(s);
 assert.ok(verify({text:r.proof,digest:r.digest},fp));
 assert.equal(verify({text:r.proof,digest:"different"},fp),false);
 assert.ok(await refresh([f],new Map(),assert.fail,read,at,"2027-01-02",fp));
 assert.deepEqual(s.notices,[...old.notices,{from:r.from,to:r.to,text:r.text,url:r.url}]);
 assert.deepEqual({...s,notices:old.notices},old);
 let prior=structuredClone(s);
 await refresh([f],new Map([[s.id,prior]]),offline,read,"2027-01-03T03:00:00Z","2027-01-03",fp);
 assert.equal(s.notices.length,2);
 await refresh([f],new Map([[s.id,prior]]),async()=>({text:"changed",digest:"different"}),read,weekly(),weekly().slice(0,10),fp);
 assert.deepEqual(s,old);
});
test("Kosta warning refuses wrong identity, absent current proof after review, and expires without any closure",async()=>{
 const {s,f}=fixture(),old=structuredClone(s);s.address="other";
 assert.equal(await refresh([f],new Map(),assert.fail,read,at,"2027-01-02",fp),false);
 s.address=r.address;
 assert.equal(await refresh([f],new Map(),offline,read,"2027-01-03T03:00:00Z","2027-01-03",fp),false);
 await refresh([f],new Map(),assert.fail,read,at,"2027-01-02",fp);
 assert.ok(await refresh([f],new Map(),assert.fail,read,"2027-01-21T03:00:00Z","2027-01-21",fp));
 assert.deepEqual(s,old);
});
