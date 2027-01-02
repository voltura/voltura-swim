import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectJan1ApprovedMunicipalAdmission,cachedJan1ApprovedMunicipalAdmission,isJan1ApprovedMunicipalOwner} from "../scripts/jan1-approved-municipal-admission.mjs";
const id="moga-fritid-simhall",rs=rules[id].slice(1),portal="https://www.svenljunga.se/uppleva--gora/idrott-motion-och-friluftsliv/friskvardsanlaggning-moga-fritid";
const pd="0e27da306049cbe81d0f96d57d0522c5cd3e662765184be942a626ccbe83cb5a",decision="6a6113decd5100d233ca31c58f62ba24f55c457039e8fcdfe0f0e3c0103b99d7";
const page={canonical:portal,title:"Friskvårdsanläggning Moga Fritid - Svenljunga.se",digest:"a78ce050f99d0b5741d0f14f1faba42fc043211cc16bdee0f6e9e2a3a35a27b7",text:"OBS! Simhallen Moga Fritid har stängt på grund av omfattande renovering från sommaren 2026 och cirka ett och ett halvt år framåt."};
const read=async(url,format)=>{if(format==="bytes"){return url.includes("Kommunfullm")?decision:pd;}assert.equal(url,portal);return page;};
test("Moga statutory 2027 rates only with exact current closed renovation scope, no present purchase or reopening promise",async()=>{
 assert.equal(rules[id][0].title,"Information om renovering och entré");
 assert.equal(rs.length,2);
 const a=await Promise.all(rs.map(r=>collectJan1ApprovedMunicipalAdmission(r,read,"2027-01-02",x=>x,x=>x)));
 assert.deepEqual(a[0].prices,["Barn och unga 2–19 år – 40 kr","Vuxen – 65 kr","Pensionär – 55 kr","Familj (2 vuxna och 2 barn) – 170 kr"]);
 assert.deepEqual(a[1].prices,["Rabattkort 10 bad, barn och unga 2–19 år – 350 kr","Rabattkort 10 bad, vuxen – 580 kr","Rabattkort 10 bad, pensionär – 495 kr","Årskort, barn och unga 2–19 år – 800 kr","Årskort, vuxen – 1 600 kr","Årskort, pensionär – 1 300 kr","Passerbricka vid rabatt- eller årskort, engångskostnad – 55 kr"]);
 for(let i=0;i<rs.length;i++){let r=rs[i],prior={title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-02T04:02:42.136Z",...a[i]};
 assert.match(r.heading,/ej köpbar/);assert.match(a[i].terms[0],/stängd.*2026/);assert.match(a[i].terms[1],/Inget exakt återöppningsdatum/);
 assert.ok(isJan1ApprovedMunicipalOwner(id,id,r));assert.ok(!isJan1ApprovedMunicipalOwner("other",id,r));
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,prior,"2027-01-03T03:02:42.135Z","2027-01-03"),prior);
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,prior,"2027-01-03T03:02:42.136Z","2027-01-03"),undefined);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,read,"2027-01-02",x=>x,()=>({...page,digest:"changed"})),/context changed/);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async(url,format)=>format==="bytes"?"changed":page,"2027-01-02",x=>x,x=>x),/document changed/);
 assert.deepEqual(await collectJan1ApprovedMunicipalAdmission(r,async()=>assert.fail("out-of-period fetch"),"2028-01-01",x=>x,x=>x),{prices:[],terms:[]});
 }
});
