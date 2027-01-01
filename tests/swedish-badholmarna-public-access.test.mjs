import test from "node:test";
import assert from "node:assert/strict";
import {parseBadholmarnaPublicAccess,refreshBadholmarnaPublicHours,badholmarnaHome} from "../scripts/badholmarna-public-access.mjs";
import {collectJan1CurrentPublicAdmission} from "../scripts/jan1-current-public-admission.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const details=badholmarnaHome+"pa-holmarna/",sauna=badholmarnaHome+"bastu/";
const id="badholmarna-bovallstrand",today="2027-01-01",stamp=today+"T07:20:00Z";
const page=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><main>'+body+'</main></html>';
const home=page(badholmarnaHome,"Badholmarna — Bovallstrand sedan 1910",`
 <div class="hero-in"><h1>Badholmarna</h1><p>Upplev bad i vacker skärgårdsmiljö! Tre holmar förbundna med broar i Bottnafjorden vid Bovallstrand — så långt ut det går att komma utan båt. Öppet dygnet runt, hela året, och alltid fri entré.</p></div>
 <p>Kalender 2027</p><p>Hyr hela bastun för ditt sällskap. Max 10 personer, dock ej sommartid. Bokning sker i vårt bokningssystem.</p>
 <a href="/pa-holmarna/">På holmarna</a><a href="/bastu/">Bastu</a>`);
const info=page(details,"På holmarna — Badholmarna",`
 <h1>På holmarna</h1><p>Badholmarna är tre holmar i Bottnafjorden, förbundna med broar och öppna för alla. Bakom dem står AB Bovallstrands Badinrättning, som ägt och skött platsen sedan 1930. Entrén är fri och allt arbete sker ideellt. Här berättar vi vad som finns på holmarna och hur det fungerar när du är här.</p>`);
const saunaPage='<main><div class="boka-pris"><p class="boka-pris">1 500 kr / 3 timmar</p></div><div id="fredagsbastu"><div class="prose"><p>Pris per gång 50 kr, terminskort 350 kr och årskort 650 kr. Endast betalning via Swish.</p></div></div></main>';
const read=(h=home,d=info)=>async u=>{assert.ok([badholmarnaHome,details,sauna].includes(u));return u===details?d:u===sauna?saunaPage:h;};
const attempt=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
const section=()=>({id,environment:"outdoor",hours:[],exceptions:[],sources:{hours:{url:sauna,checkedAt:""},facts:{url:sauna,checkedAt:stamp}},visit:{notes:["Independent sauna guidance"],links:[]}});

test("Badholmarna public sea-bath access is corroborated by the owner homepage and separate holmarna page; never free sauna",async()=>{
 const p=parseBadholmarnaPublicAccess(home,info);
 assert.deepEqual(p.prices,["Fri entré – havsbadet"]);
 assert.match(p.terms[0],/Bastun har separata tider och avgifter/);
 for(const bad of [home.replace("hela året","under sommaren"),home.replace("alltid fri entré","avgift tillkommer"),home.replace("Kalender 2027","Kalender 2026"),home.replace('class="hero-in"','class="hero-in" hidden'),home.replace('href="/bastu/"','href="/other/"')]){
   assert.throws(()=>parseBadholmarnaPublicAccess(bad,info),/scope/);
 }
 assert.throws(()=>parseBadholmarnaPublicAccess(home,info.replace("Entrén är fri","Entrén är avgiftsbelagd")),/scope/);
 const rule=rules[id].find(r=>r.format==="jan1CurrentPublicAdmission");
 assert.deepEqual(await collectJan1CurrentPublicAdmission(rule,read(),today),p);
 assert.deepEqual(await collectJan1CurrentPublicAdmission(rule,read(),"2028-01-01"),{prices:[],terms:[]});
 const x=section(),f={id,name:"Badholmarna",sections:[x]};
 await refreshAdmission([f],{[id]:rules[id]},new Map(),read(),attempt,stamp,today);
 assert.equal(x.admission.length,3);
 assert.deepEqual(x.admission.map(a=>a.prices),[p.prices,["Pris per gång 50 kr, terminskort 350 kr och årskort 650 kr. Endast betalning via Swish."],["1 500 kr / 3 timmar"]]);
 for(const date of ["2026-12-31","2028-01-01"]){
   const outside=section(),requested=[];
   await refreshAdmission([{id,name:"Badholmarna",sections:[outside]}],{[id]:rules[id]},new Map([[id,x]]),
     async url=>{requested.push(url);assert.equal(url,sauna);return saunaPage;},attempt,date+"T12:00:00Z",date);
   assert.deepEqual(outside.admission.map(a=>a.prices),x.admission.slice(1).map(a=>a.prices));
   assert.ok(requested.length>0&&requested.every(u=>u===sauna));
 }
 const wrong=section();
 await refreshAdmission([{id:"other-venue",name:"Other",sections:[wrong]}],{[id]:[rule]},new Map(),read(),attempt,stamp,today);
 assert.ok(!wrong.admission?.length);
});

test("Public outdoor hours are year-scoped and leave private sauna guidance untouched; transport retains original stamp",async()=>{
 const base=section();
 const reviewed=await refreshBadholmarnaPublicHours(base,base,read(),attempt,stamp,today);
 assert.equal(reviewed.hours.length,1);const [g]=reviewed.hours;
 assert.equal(g.label,"Havsbad (utomhus, ej bastu)");
 assert.deepEqual(g.week,Array.from({length:7},()=>[{start:0,end:1440}]));
 assert.equal(g.validFrom,"2027-01-01");assert.equal(g.validTo,"2027-12-31");
 assert.deepEqual(reviewed.visit,base.visit);
 assert.equal(reviewed.sources.hours.url,badholmarnaHome);
 const next="2027-01-02T07:20:00Z",offline=async()=>{throw Error("transport");};
 const retained=await refreshBadholmarnaPublicHours(base,reviewed,offline,attempt,next,"2027-01-02");
 assert.deepEqual(retained.hours,reviewed.hours);assert.equal(retained.sources.hours.checkedAt,stamp);
 const changed=await refreshBadholmarnaPublicHours(reviewed,reviewed,read(home.replace("dygnet runt","dagligen")),attempt,next,"2027-01-02");
 assert.equal(changed.hours.length,0);assert.equal(changed.sources.hours.checkedAt,"");
 const stale=await refreshBadholmarnaPublicHours(reviewed,reviewed,read(),attempt,next,"2028-01-01");
 assert.equal(stale.hours.length,0);
 const wrong={...base,environment:"indoor"};
 assert.deepEqual(await refreshBadholmarnaPublicHours(wrong,reviewed,read(),attempt,next,today),wrong);
});
