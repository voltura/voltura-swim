import test from "node:test";
import assert from "node:assert/strict";
import {nayaJanuaryClosureRule as r,refreshNayaJanuaryClosure,verifyNayaJanuaryClosure} from "../scripts/swedish-naya-january-closure.mjs";
const verified={digest:r.digest,text:r.proof.join(" ")};
const fingerprint=html=>html;
const safe=async(_url,fn)=>{try{return await fn()}catch{return undefined}};
const offline=async()=>{throw Error("transport")};
function fixture(){
 const s={id:r.id,name:r.name,address:r.address,website:r.website,environment:"outdoor",reservationOnly:true,hours:[],exceptions:[],holidays:[],notices:[],
  admission:[{title:"Day spa",prices:["395 kr"]}],sources:{hours:{url:r.website,checkedAt:""},facts:{url:r.website,checkedAt:"2027-01-01T21:00:00Z"}},amenities:{gym:{available:false},sauna:{available:true}},pools:[{name:"Outdoor pool"}],visit:{notes:["Other"],links:[]}};
 return {s,f:{id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[s]}};
}
test("Naya exact January plan adds only finite scoped closure, leaves unknown ordinary hours and admission intact",async()=>{
 const {s,f}=fixture(),original=structuredClone(s);
 assert.equal(verifyNayaJanuaryClosure(verified,fingerprint),true);
 assert.equal(verifyNayaJanuaryClosure({...verified,digest:"changed"},fingerprint),false);
 assert.equal(verifyNayaJanuaryClosure({...verified,text:r.proof.slice(0,1).join(" ")},fingerprint),false);
 const now="2027-01-01T23:30:00Z";
 assert.equal(await refreshNayaJanuaryClosure([f],new Map(),()=>assert.fail("fresh known source"),safe,now,"2027-01-01",fingerprint),true);
 assert.deepEqual(s.closure,{from:"2027-01-02",to:"2027-02-03",url:r.url,text:r.text});
 assert.deepEqual(s.sources.status,{url:r.url,checkedAt:r.checkedAt});
 assert.deepEqual({...s,closure:undefined,sources:{...s.sources,status:undefined}},{...original,closure:undefined,sources:{...original.sources,status:undefined}});
 const old=structuredClone(s);
 assert.equal(await refreshNayaJanuaryClosure([f],new Map([[s.id,old]]),offline,safe,"2027-02-04T10:00:00Z","2027-02-04",fingerprint),true);
 assert.deepEqual(s,original);
});
test("transport has no new stamp, readable mismatch retires exact owned closure only, independent dates and wrong identity cannot be overwritten",async()=>{
 const {s,f}=fixture(),original=structuredClone(s);
 const now="2027-01-01T23:30:00Z";
 s.address="other";
 assert.equal(await refreshNayaJanuaryClosure([f],new Map(),assert.fail,safe,now,"2027-01-01",fingerprint),false);
 s.address=r.address;
 s.closure={from:r.from,to:r.to,url:"https://example.test/",text:"Independent"};
 assert.equal(await refreshNayaJanuaryClosure([f],new Map(),assert.fail,safe,now,"2027-01-01",fingerprint),false);
 assert.equal(s.closure.url,"https://example.test/");
 delete s.closure;
 s.exceptions=[{from:"2027-01-15",to:"2027-01-15",kind:"swim",intervals:[{start:600,end:720,publicBookable:true}]}];
 assert.equal(await refreshNayaJanuaryClosure([f],new Map(),assert.fail,safe,now,"2027-01-01",fingerprint),false);
 s.exceptions=[];
 await refreshNayaJanuaryClosure([f],new Map(),offline,safe,now,"2027-01-01",fingerprint);
 const prior=structuredClone(s);
 await refreshNayaJanuaryClosure([f],new Map([[s.id,prior]]),offline,safe,"2027-01-02T23:30:00Z","2027-01-02",fingerprint);
 assert.equal(s.sources.status.checkedAt,r.checkedAt);
 await refreshNayaJanuaryClosure([f],new Map([[s.id,prior]]),async()=>({...verified,digest:"different"}),safe,"2027-01-02T23:35:00Z","2027-01-02",fingerprint);
 assert.deepEqual(s,original);
});
