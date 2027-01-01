import assert from "node:assert/strict";
import {test} from "node:test";
import {collectViitalizeBuildingAccess,viitalizeBuildingRule as r} from "../scripts/swedish-viitalize-building-access.mjs";
const now="2027-01-01T13:20:00Z",later="2027-01-09T13:20:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+h.map(x=>"<h1>"+x+"</h1>").join("")+body+'</main></body></html>';
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
const p={
 [r.url]:"<html><body><h1>"+r.hotel+"</h1><p>Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat</p>"+rows.map(row=>"<div><div>"+row+"</div><div>Ja</div></div>").join("")+"</body></html>",
 [r.regional]:page(r.regional,r.contractHeading+" - Avropa.se",[r.contractHeading+" Behovskategori "+r.category],'<p>Avtalsperiod 2026-07-01 - 2030-06-30</p><p>'+r.hotel+' Avtal: '+r.contractId+' '+r.contractAddress+'</p><section><p>Tillgänglighet '+r.hotel+'</p> <a href="/HotelConferenceAgreementPage/ShowAccessibility/'+r.printId+'/false/">Visa utskriftsvänlig version</a></section>'),
 [r.site]:page(r.site,r.spaTitle,[r.spaHeading.primary,"Schedule for grouptraining 1/1-30/6"],r.spaEvidence.map(x=>"<p>"+x+"</p>").join("")),
 [r.hotelUrl]:page(r.hotelUrl,r.hotelTitle,r.hotelHeading,r.hotelEvidence.map(x=>"<p>"+x+"</p>").join("")+"<p>Expired old membership 2026 1234 kr</p>"),
 [r.extraPages[0].url]:page(r.extraPages[0].url,r.extraPages[0].title,[r.extraPages[0].heading],r.extraPages[0].evidence.map(x=>"<p>"+x+"</p>").join(""))
};
const create=()=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[{id:r.id,name:r.name,website:r.site,address:r.address,environment:r.environment,amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}},read=async u=>p[u];
test("exact government hotel and current own property/contact/day route required; ignore old promo and schedule heading dates",async()=>{
 const f=create(),out=await collectViitalizeBuildingAccess(f,undefined,now,read,trySource),s=out.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,r.url);
 assert.match(s.amenities.accessible.guidance,/byggnad och entré; tillgänglig väg till spaet,.*inte verifierade/);
 assert.doesNotMatch(JSON.stringify(s),/1234 kr|Expired old membership|grouptraining|poollift/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);assert.deepEqual(s.pools,f.sections[0].pools);
 for(const [u,old,newText] of [[r.url,"<div>Ja</div>","<div>Nej</div>"],[r.regional,String(r.printId),"9999999"],[r.hotelUrl,r.hotelEvidence[0],"Separat fastighet"],[r.site,r.spaEvidence[0],"Endast boendegäster"],[r.extraPages[0].url,"KOLONNVÄGEN 41","KOLONNVÄGEN 42"]]){
  const rejected=await collectViitalizeBuildingAccess(f,undefined,now,async k=>k===u?p[k].replace(old,newText):p[k],trySource);assert.equal(rejected.sections[0].amenities.accessible,undefined,u);
 }
 const rejected=await collectViitalizeBuildingAccess({...f,operator:"Marriott"},undefined,now,read,trySource);assert.equal(rejected.sections[0].amenities.accessible,undefined);
});
test("prior owned proof invalidated on changed exact contact but bounded transport retained",async()=>{
 const f=create(),out=await collectViitalizeBuildingAccess(f,undefined,now,read,trySource);
 const changed=await collectViitalizeBuildingAccess(out,out.sections[0],later,async u=>u===r.extraPages[0].url?p[u].replace("KOLONNVÄGEN 41","KOLONNVÄGEN 42"):p[u],trySource);assert.equal(changed.sections[0].amenities.accessible.available,null);
 const retry=await collectViitalizeBuildingAccess(f,out.sections[0],later,async()=>{throw Error("transport")},trySource);assert.deepEqual(retry.sections[0].amenities.accessible,out.sections[0].amenities.accessible);
 const expired=await collectViitalizeBuildingAccess(f,out.sections[0],"2027-01-16T13:20:00Z",async()=>{throw Error("transport")},trySource);assert.equal(expired.sections[0].amenities.accessible,undefined);
});