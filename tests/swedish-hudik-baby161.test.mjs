import test from "node:test";
import assert from "node:assert/strict";
import {hudikBabyPages161,hudikReceipt161,refreshHudikBaby161,verifyHudikDecision161,verifyHudikCourse161} from "../scripts/swedish-hudik-baby161.mjs";
const r=hudikReceipt161;
const section=(id,name,address,path)=>({id,name,address,environment:"indoor",website:"https://hudiksvall.se/Sidor/Uppleva-och-gora/Bada/Vara-badhus/"+path,amenities:{gym:{available:true}}});
const facility=s=>({id:s.id,name:s.name,operator:"Hudiksvalls kommun",municipalityCode:"2184",sections:[s]});
const fixtures=()=>[facility(section("delsbo-simhall","Delsbo simhall","Finngatan 2","Delsbo-simhall.html")),facility(section("hudik-bad-relax","Hudik bad & relax","Kyrkogatan 9 B","Hudik-bad--relax.html"))];
const stamp="2027-01-02T14:31:00Z",today="2027-01-02";
const call=(fs,prev=new Map(),date=stamp,day=today,fetch=assert.fail,trySource=async()=>undefined)=>refreshHudikBaby161(fs,prev,fetch,trySource,date,day);
test("exact decision and current programme must agree, not a generic municipal referral",()=>{
 const pages=Array(15).fill("");pages[6]="Sammanträdesdatum 2025-09-17 § 45 Dnr KOF-2025-000049 - 035 Medborgarförslag - Babysim i Delsbo badhus Kultur- och fritidsnämnden beslutar att avslå medborgarförslaget. verksamheten är koncentrerad till Iggesundsbadet Det är det enda badhus i kommunen som både har en stor bassäng och en barnbassäng";
 assert.equal(verifyHudikDecision161(pages),true);
 assert.throws(()=>verifyHudikDecision161(pages.map(x=>x.replace("avslå","bifalla"))));
 const h=(title,url,text)=>`<html><head><title>${title}</title><link rel="canonical" href="${url}"></head><body><main><h1>${title}</h1><p>${text}</p></main></body></html>`;
 const a=h("Babysim och minisim",r.programme,"Lilla bassängen på Iggesunds badhus är för närvarande stängd på grund av en skada som behöver åtgärdas. Babysimmet är därför pausat.");
 const b=h("Information — Hudiksvalls Simsällskap",r.club,"Simskolan är för barn från 4 år fyllda. Yngre barn hänvisas till kommunens baby- och minisim.");
 assert.equal(verifyHudikCourse161(a,b),true);assert.throws(()=>verifyHudikCourse161(a.replace("Iggesunds","Delsbo"),b));
 assert.throws(()=>verifyHudikCourse161(a,b.replace(r.club,"https://example.invalid")));
});
test("only exact indoor venues, no independent courses overwritten and finite expiry",async()=>{
 const fs=fixtures(),s=fs[0].sections[0],v=fs[1].sections[0]; const outdoor={...structuredClone(s),id:"delsbo-utebad",environment:"outdoor"};fs[0].sections.push(outdoor);
 assert.equal(hudikBabyPages161(fs[0],s,today).length,1);assert.deepEqual(hudikBabyPages161(fs[0],outdoor,today),[]);
 await call(fs);for(const section of [s,v])assert.deepEqual(section.amenities.babysim,{available:false,source:{url:r.source,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
 assert.equal(outdoor.amenities.babysim,undefined);assert.deepEqual(s.amenities.gym,{available:true});
 v.amenities.babysim={available:true,source:{url:"https://example.invalid/course",checkedAt:stamp}};
 await call(fs);assert.equal(v.amenities.babysim.available,true);
 await call(fs,new Map(),"2027-04-01T10:00:00Z","2027-04-01");assert.deepEqual(s.amenities.babysim,{available:null});assert.equal(v.amenities.babysim.available,true);
});
test("temporary read failure keeps original observation, changed document withdraws exact owned fact",async()=>{
 const fs=fixtures();await call(fs);const before=structuredClone(fs);const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await call(fs,new Map(),"2027-01-12T10:00:00Z","2027-01-12",async()=>{throw Error("transport")},safe);assert.deepEqual(fs,before);
 await call(fs,new Map(),"2027-01-12T10:00:00Z","2027-01-12",async()=>new Uint8Array(),safe);for(const f of fs)assert.deepEqual(f.sections[0].amenities.babysim,{available:null});
});
