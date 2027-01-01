import assert from "node:assert/strict";
import {test} from "node:test";
import {verifyVanaBuildingContract,verifyVanaBuildingDeclaration,verifyVanaBuildingHotel,verifyVanaBuildingSpa} from "../scripts/swedish-vana-building-access.mjs";
import {collectOtherHotelBuildingAccess,otherHotelBuildingRules} from "../scripts/swedish-other-hotel-building-access.mjs";
const now="2027-01-01T13:16:00Z",later="2027-01-09T13:16:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+(Array.isArray(h)?h:[h]).map(x=>'<h1>'+x+'</h1>').join('')+''+body+'</main></body></html>';
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
const pages=r=>({
 [r.url]:"<html><body><h1>"+r.hotel+"</h1><p>Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat</p>"+rows.map(row=>"<div><div>"+row+"</div><div>Ja</div></div>").join("")+"</body></html>",
 [r.regional]:page(r.regional,r.contractHeading+" - Avropa.se",r.contractHeading+" Behovskategori "+r.category,'<p>Avtalsperiod 2026-07-01 - 2030-06-30</p><p>'+(r.contractHotel??r.hotel)+' Avtal: '+r.contractId+' '+r.contractAddress+'</p><section><p>Tillgänglighet '+r.hotel+'</p> <a href="/HotelConferenceAgreementPage/ShowAccessibility/'+r.printId+'/false/">Visa utskriftsvänlig version</a></section>'),
 [r.site]:page(r.site,r.spaTitle,r.spaHeading,r.spaEvidence.map(x=>"<p>"+x+"</p>").join("")),
 [r.hotelUrl]:page(r.hotelUrl,r.hotelTitle,r.hotelHeading,r.hotelEvidence.map(x=>"<p>"+x+"</p>").join("")),
 ...Object.fromEntries((r.extraPages??[]).map(p=>[p.url,page(p.url,p.title,p.heading,p.evidence.map(x=>"<p>"+x+"</p>").join("")).replace(p.allowAbsentCanonical?'<link rel="canonical" href="'+p.url+'">':"", "")]))
});
const create=r=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[{id:r.id,name:r.name,website:r.site,address:r.address,environment:r.environment,amenities:{gym:{available:true}},pools:[{length:16}],hours:[],closure:{from:"2027-02-01",to:"2027-05-15",text:"Stängt för renovering."},visit:{notes:["Annan uppgift"],links:[]}}]});
const trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("three exact independent declared contracts and owner building/day routes",()=>{
 assert.deepEqual(otherHotelBuildingRules.map(r=>r.id),["hotell-hogland-wellness","varbergs-stadshotell-asia-spa","the-wellbox-linkoping"]);
 for(const r of otherHotelBuildingRules){
   const p=pages(r);
   for(const [u,verify] of [[r.url,verifyVanaBuildingDeclaration],[r.regional,verifyVanaBuildingContract],[r.site,verifyVanaBuildingSpa],[r.hotelUrl,verifyVanaBuildingHotel]])assert.equal(verify(p[u],r),true,r.id);
   assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace("<div>Ja</div>","<div>Nej</div>"),r),false);
   assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace("<div>Ja</div>","<div hidden>Ja</div>"),r),false);
   assert.equal(verifyVanaBuildingContract(p[r.regional].replace(String(r.printId),"9999999"),r),false);
   assert.equal(verifyVanaBuildingContract(p[r.regional].replace("2030-06-30","2026-12-31"),r),false);
   assert.equal(verifyVanaBuildingHotel(p[r.hotelUrl].replace(r.hotelEvidence[0],"Separat byggnad"),r),false);
   assert.equal(verifyVanaBuildingSpa(p[r.site].replace(r.spaEvidence[0],"Endast boendegäster"),r),false);
   const other=otherHotelBuildingRules.find(x=>x.id!==r.id);
   assert.equal(verifyVanaBuildingDeclaration(p[r.url],other),false);
   assert.equal(verifyVanaBuildingContract(p[r.regional],other),false);
   assert.equal(verifyVanaBuildingHotel(p[r.hotelUrl],other),false);
   assert.equal(verifyVanaBuildingSpa(p[r.site],other),false);
 }
});
test("each scoped main hotel/building amenity preserves section facts, not other branches",async()=>{
 for(const r of otherHotelBuildingRules){
   const f=create(r),p=pages(r),read=async u=>p[u],out=await collectOtherHotelBuildingAccess(f,undefined,now,read,trySource),s=out.sections[0];
   assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,r.url);
   assert.match(s.amenities.accessible.guidance,/byggnad och entré; tillgänglig väg till spaet,.*inte verifierade/);
   assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.deepEqual(s.closure,f.sections[0].closure);assert.equal(s.visit.links.length,2);
   assert.equal((await collectOtherHotelBuildingAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
   for(const extra of r.extraPages??[]){
     const changed=await collectOtherHotelBuildingAccess(f,undefined,now,async u=>u===extra.url?p[u].replace(extra.evidence[0],"Separat entré utan koppling"):p[u],trySource);assert.equal(changed.sections[0].amenities.accessible,undefined,extra.url);
     if(extra.allowAbsentCanonical){
       const wrongCanonical=await collectOtherHotelBuildingAccess(f,undefined,now,async u=>u===extra.url?p[u].replace("</head>",'<link rel="canonical" href="https://example.org/"></head>'):p[u],trySource);assert.equal(wrongCanonical.sections[0].amenities.accessible,undefined);
     }
   }
 }
});
test("per-site transport retention bounded, changed owner invalidates only owned, independent source retained",async()=>{
 for(const r of otherHotelBuildingRules){
   const f=create(r),p=pages(r),read=async u=>p[u],out=await collectOtherHotelBuildingAccess(f,undefined,now,read,trySource);
   const changed=await collectOtherHotelBuildingAccess(out,out.sections[0],later,async u=>u===r.hotelUrl?p[u].replace(r.hotelEvidence[0],"Separat byggnad"):p[u],trySource);assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
   const retry=await collectOtherHotelBuildingAccess(f,out.sections[0],later,async()=>{throw Error("transport")},trySource);assert.deepEqual(retry.sections[0].amenities.accessible,out.sections[0].amenities.accessible);
   const expired=await collectOtherHotelBuildingAccess(f,out.sections[0],"2027-01-16T13:16:00Z",async()=>{throw Error("transport")},trySource);assert.equal(expired.sections[0].amenities.accessible,undefined);
   const contractExpired=await collectOtherHotelBuildingAccess(out,out.sections[0],"2030-07-01T00:00:00Z",read,trySource);assert.equal(contractExpired.sections[0].amenities.accessible.available,null);
   const old=create(r);old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
   const kept=await collectOtherHotelBuildingAccess(f,old.sections[0],later,read,trySource);assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
 }
});