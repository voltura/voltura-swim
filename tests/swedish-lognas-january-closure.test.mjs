import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {lognasJanuaryClosureRule as r,verifyLognasJanuaryClosure,refreshLognasJanuaryClosure} from "../scripts/swedish-lognas-january-closure.mjs";
const now="2027-01-01T19:30:00Z";
const html=()=>'<html><head><title>'+r.title+'</title><link rel="canonical" href="'+r.canonical+'"></head><body><main><h1>'+r.heading+'</h1><section><h3>'+r.noticeHeading+'</h3>'+r.proof.map(p=>'<p>'+p+'</p>').join("")+'</section></main></body></html>';
const read=async u=>{assert.equal(u,r.url);return html();};
const safe=async(u,fn)=>{try{return await fn()}catch{return undefined;}};
const offline=async()=>{throw Error("transport");};
function fixture(){
 const section={id:r.id,name:r.name,address:r.address,website:r.website,environment:"mixed",reservationOnly:true,
  hours:[{label:"Spa",kind:"swim",week:Array(7).fill([{start:540,end:870,restricted:true,publicBookable:true}])}],
  sources:{hours:{url:r.website,checkedAt:now}},
  exceptions:[{from:"2027-01-03",to:"2027-01-03",kind:"swim",cap:720}],holidays:[],
  notices:[{from:"2027-02-01",to:"2027-02-01",text:"Annan uppgift",url:r.website}],
  pools:[{name:"Pool",kind:"leisure"}],amenities:{gym:{available:true}},visit:{notes:["Annan uppgift"],links:[]}};
 return {section,facility:{id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[section]}};
}
test("Lögnäs finite exact closure caps January10 and closes only January11–28, preserving normal booking/timetable outside",async()=>{
 const {section:s,facility:f}=fixture(),old=structuredClone(s);
 assert.equal(verifyLognasJanuaryClosure(html()),true);
 assert.equal(await refreshLognasJanuaryClosure([f],new Map(),read,safe,now,"2027-01-01"),true);
 assert.deepEqual(s.closure,{from:r.from,to:r.to,url:r.url,text:r.closureText});
 assert.deepEqual(s.sources.status,{url:r.url,checkedAt:now});
 assert.deepEqual(s.hours,old.hours);
 assert.deepEqual(s.visit,old.visit);
 assert.deepEqual(s.pools,old.pools);
 assert.deepEqual(s.amenities,old.amenities);
 assert.deepEqual(s.exceptions[0],old.exceptions[0]);
 assert.deepEqual(s.notices[0],old.notices[0]);
 assert.equal(s.notices[1].from,"2027-01-10");
 const h=s.hours[0];
 assert.deepEqual(hoursFor(s,h,"2027-01-09"),h.week[5]);
 assert.deepEqual(hoursFor(s,h,"2027-01-10"),[{start:540,end:840,restricted:true,publicBookable:true}]);
 for(const day of ["2027-01-11","2027-01-18","2027-01-28"])assert.deepEqual(hoursFor(s,h,day),[]);
 assert.deepEqual(hoursFor(s,h,"2027-01-29"),h.week[4]);
 const prior=structuredClone(s);
 assert.equal(await refreshLognasJanuaryClosure([f],new Map([[s.id,prior]]),offline,safe,"2027-01-29T10:00:00Z","2027-01-29"),true);
 assert.deepEqual(s,old);
});
test("wrong exact article and hidden/changed dates fail; independent closure or precise conflicting booking retained",async()=>{
 assert.equal(verifyLognasJanuaryClosure(html().replace(r.canonical,"https://example.test/")),false);
 assert.equal(verifyLognasJanuaryClosure(html().replace("10 januari 2027","12 januari 2027")),false);
 assert.equal(verifyLognasJanuaryClosure(html().replace("<section>","<section hidden>")),false);
 const {section:s,facility:f}=fixture(),old=structuredClone(s);
 s.address="Wrong address";
 assert.equal(await refreshLognasJanuaryClosure([f],new Map(),()=>assert.fail("wrong identity"),safe,now,"2027-01-01"),false);
 s.address=old.address;
 const conflicting={from:"2027-01-15",to:"2027-01-15",kind:"swim",intervals:[{start:600,end:900,publicBookable:true}]};
 s.exceptions.push(conflicting);
 assert.equal(await refreshLognasJanuaryClosure([f],new Map(),()=>assert.fail("contradictory booking"),safe,now,"2027-01-01"),false);
 assert.ok(s.exceptions.includes(conflicting));
 s.exceptions.pop();
 s.closure={from:r.from,to:r.to,url:"https://example.test/",text:"Annan verifierad stängning"};
 assert.equal(await refreshLognasJanuaryClosure([f],new Map(),()=>assert.fail("independent closure"),safe,now,"2027-01-01"),false);
 assert.equal(s.closure.url,"https://example.test/");
});
test("daily review preserves original timestamp on transport, readable source change retires only owned notice and cap",async()=>{
 const {section:s,facility:f}=fixture(),old=structuredClone(s);
 assert.equal(await refreshLognasJanuaryClosure([f],new Map(),offline,safe,now,"2027-01-01"),true);
 assert.equal(s.sources.status.checkedAt,r.checkedAt);
 const prior=structuredClone(s);
 await refreshLognasJanuaryClosure([f],new Map([[s.id,prior]]),()=>assert.fail("fresh evidence"),safe,"2027-01-01T20:00:00Z","2027-01-01");
 assert.equal(s.sources.status.checkedAt,r.checkedAt);
 await refreshLognasJanuaryClosure([f],new Map([[s.id,prior]]),offline,safe,"2027-01-03T19:00:00Z","2027-01-03");
 assert.equal(s.sources.status.checkedAt,r.checkedAt);
 await refreshLognasJanuaryClosure([f],new Map([[s.id,prior]]),async()=>html().replace("29 januari","30 januari"),safe,"2027-01-03T20:00:00Z","2027-01-03");
 assert.deepEqual(s,old);
});
