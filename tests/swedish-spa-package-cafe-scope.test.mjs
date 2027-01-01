import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {collectVerifiedSwedishFilters} from "../scripts/swedish-verified-visitor-filters.mjs";
import {collectSpaPackageCafeScope,spaPackageCafeRules,verifyPackageCafePage} from "../scripts/swedish-spa-package-cafe-scope.mjs";
import {refreshSpaAmenities} from "../scripts/visitor-amenities.mjs";
const at="2027-01-01T18:46:00Z";
const oldRules={
 "hotel-strana-ocean-spa":{title:"Upplev Strana Ocean Spa – på ditt sätt",heading:"The Nordic Morning",proof:["I vårt morgonpaket ingår tillgång till Strana Ocean Spa och en generös frukostbuffé i restaurangen."],note:"Dagspapaketet The Nordic Morning inkluderar frukostbuffé i restaurangen."},
 "hotell-hogland-wellness":{title:"SPA PAKET",heading:"Vardagsmys med lunch",proof:["Entré till Wellnessavdelningen","Lunch i Vitan"],note:"Paketet Vardagsmys med lunch inkluderar lunch i Vitan."},
 "kusthotellet-styrso-havskuren":{title:"Vanliga frågor",heading:"Kan man besöka hotellet även utan att övernatta?",proof:["Självklart! Du är varmt välkommen till oss oavsett om du önskar övernatta eller inte. Du är välkommen till vår restaurang men du kan också boka något av våra dagspaket och erbjudanden som inkluderar entré till Havskuren Spa."],note:"Restaurangen tar också emot gäster som inte bor på hotellet."}
};
const html=p=>'<html><head><title>'+p.title+'</title><link rel="canonical" href="'+p.url+'"></head><body><main>'+p.headings.map(h=>'<h1>'+h+'</h1>').join("")+p.evidence.map(v=>'<p>'+v+'</p>').join("")+'</main></body></html>';
const pages=new Map(spaPackageCafeRules.flatMap(r=>[...r.pages.map(p=>[p.url,html(p)]),[r.legacy,'<html><head><title>'+oldRules[r.id].title+'</title><link rel="canonical" href="'+r.legacy+'"></head><body><main><h1>'+oldRules[r.id].title+'</h1><h2>'+oldRules[r.id].heading+'</h2>'+oldRules[r.id].proof.map(v=>'<p>'+v+'</p>').join("")+'</main></body></html>']]));
const safe=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
const read=async u=>{if(!pages.has(u))throw Error("transport");return pages.get(u);};
const make=(r,cafe)=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.code,sections:[{id:r.id,name:r.name,address:r.address,website:r.site,environment:r.environment,amenities:{cafe,sauna:{available:true},gym:{available:true}},pools:[{name:"Pool",kind:"leisure"}],sources:{facts:{url:r.site,checkedAt:at}},visit:{notes:["Annan uppgift",oldRules[r.id].note],links:[{title:"Övrig uppgift",url:r.site}]}}]});
test("three exact package-owned café positives retire; original package/public restaurant notes survive all final collector stages",async()=>{
 const venues=JSON.parse(readFileSync(new URL("../data/registered-venues.json",import.meta.url)));
 for(const r of spaPackageCafeRules){
  const old={available:true,source:{url:r.legacy,checkedAt:at}},f=make(r,old),s=f.sections[0];
  for(const p of r.pages){assert.equal(verifyPackageCafePage(html(p),p),true);assert.equal(verifyPackageCafePage(html({...p,evidence:["Annan anläggning"]}),p),false);}
  const next=await collectVerifiedSwedishFilters(f,s,at,read,safe,at.slice(0,10));
  const n=next.sections[0];
  assert.deepEqual(n.amenities.cafe,{available:null},r.id);
  assert.deepEqual(n.pools,s.pools);
  assert.deepEqual(n.amenities.gym,s.amenities.gym);
  assert.deepEqual(n.amenities.sauna,s.amenities.sauna);
  assert.ok(n.visit.notes.includes("Annan uppgift"));
  assert.ok(n.visit.notes.includes(oldRules[r.id].note));
  assert.ok(n.visit.notes.includes(r.note));
  const v=venues.find(x=>x.id===r.id);
  if(v.spaAmenityPages?.length){
   const late=await refreshSpaAmenities(n,s,v,read,safe,at);
   assert.deepEqual(late.cafe,{available:null});
  }
  const offline=(await collectVerifiedSwedishFilters(next,n,at,async()=>{throw Error("transport");},safe,at.slice(0,10))).sections[0];
  assert.deepEqual(offline.amenities.cafe,{available:null});
  assert.ok(offline.visit.notes.includes(oldRules[r.id].note));
 }
});
test("only exact source-owned prior positive is retired, independent true/false and wrong destination preserved",async()=>{
 for(const r of spaPackageCafeRules){
  const old={available:true,source:{url:r.legacy,checkedAt:at}};
  const f=make(r,old);
  for(const available of [true,false]){
   const g={available,source:{url:"https://example.test/other-cafe",checkedAt:at}},other=make(r,g);
   const result=(await collectVerifiedSwedishFilters(other,other.sections[0],at,read,safe,at.slice(0,10))).sections[0];
   assert.deepEqual(result.amenities.cafe,g);
   assert.deepEqual((await collectSpaPackageCafeScope(f,other.sections[0],at,read,safe)).sections[0].amenities.cafe,g);
  }
  assert.deepEqual((await collectSpaPackageCafeScope(f,make(r,{available:true}).sections[0],at,read,safe)).sections[0].amenities.cafe,{available:null});
  const f2=structuredClone(f);f2.sections[0].address="Fel adress";
  assert.deepEqual(await collectSpaPackageCafeScope(f2,f2.sections[0],at,read,safe),f2);
  const unknown=make(r,{available:null});
  const result=(await collectVerifiedSwedishFilters(unknown,unknown.sections[0],at,read,safe,at.slice(0,10))).sections[0];
  assert.deepEqual(result.amenities.cafe,{available:null});
  assert.ok(result.visit.notes.includes(r.note));
 }
});
