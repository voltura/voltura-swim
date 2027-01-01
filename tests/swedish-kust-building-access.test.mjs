import assert from "node:assert/strict";
import {test} from "node:test";
import {collectKustBuildingAccess,verifyKustContract,verifyKustDeclaration,verifyKustBuilding,verifyKustSpa,verifyKustDay,kustAccessDay as day,kustAccessDeclaration as url,kustAccessContract as regional,kustAccessFacilities as facilities} from "../scripts/swedish-kust-building-access.mjs";
const id="kust-hotell-spa",name="KUST Hotell & Spa",site="https://www.hotellkust.se/spa/",stamp="2027-01-01T13:03:00Z",later="2027-01-09T13:03:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
const pages={
 [url]:"<html><body><h1>KUST Hotell &amp; Spa</h1><p>Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat</p>"+rows.map(r=>"<div><div>"+r+"</div><div>Ja</div></div>").join("")+"</body></html>",
 [regional]:page(regional,"Norrbottens län - Piteå - Avropa.se","Norrbottens län - Piteå Behovskategori 4",'<p>Avtalsperiod 2026-07-01 - 2030-06-30</p><p>KUST Hotell &amp; Spa Avtal: 23.3-15031-2024-154 Hamngatan 60 941 32 Piteå</p><section><p>Tillgänglighet KUST Hotell &amp; Spa</p><a href="/HotelConferenceAgreementPage/ShowAccessibility/1073898/false/">Skriv ut</a></section>'),
 [facilities]:page(facilities,"Faciliteter | KUST Hotell & Spa","Faciliteter",'<p>På åttonde våningen hittar du vårt 500 kvadratmeter stora spa.</p><p>Hamngatan, precis utanför hotellets huvudentré.</p>'),
 [site]:page(site,"Vårt spa | KUST Hotell & Spa","SPA",'<p>På åttonde våningen hittar du vårt spa.</p><p>relaxpooler ute på spaterrassen</p>'),
 [day]:page(day,"Öppettider &amp;amp; priser | Kust Hotell","Öppettider &amp; priser",'<p>Boka online under dagspa/kvällsspa</p><p>Vi tillämpar drop-in i mån av plats.</p>')
};
const create=()=>({id,name,operator:name,municipalityCode:"2581",sections:[{id,name,website:site,address:"Hamngatan 60",environment:"outdoor",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("active exact contract and supplier yes rows and same public spa building required",()=>{
 for(const [u,verify] of [[url,verifyKustDeclaration],[regional,verifyKustContract],[facilities,verifyKustBuilding],[site,verifyKustSpa],[day,verifyKustDay]])assert.equal(verify(pages[u]),true);
 assert.equal(verifyKustDeclaration(pages[url].replace("<div>Ja</div>","<div>Nej</div>")),false);
 assert.equal(verifyKustDeclaration(pages[url].replace("<div>Ja</div>","<div hidden>Ja</div>")),false);
 assert.equal(verifyKustDeclaration(pages[url].replace("<h1>KUST Hotell &amp; Spa","<h1>Another")),false);
 assert.equal(verifyKustContract(pages[regional].replace("1073898","1073899")),false);
 assert.equal(verifyKustContract(pages[regional].replace("Tillgänglighet KUST Hotell &amp; Spa","Tillgänglighet Pite Havsbad")),false);
 assert.equal(verifyKustContract(pages[regional].replace("2030-06-30","2026-12-31")),false);
 assert.equal(verifyKustBuilding(pages[facilities].replace("hotellets huvudentré","annat hus")),false);
 assert.equal(verifyKustDay(pages[day].replace("Vi tillämpar drop-in i mån av plats.","Nej endast hotellgäster.")),false);
});
test("scoped hotel building entrance and lift only, preserves separate amenity and pool",async()=>{
 const f=create(),r=await collectKustBuildingAccess(f,undefined,stamp,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/byggnad och entré; tillgänglig väg till spaet,.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectKustBuildingAccess({...f,municipalityCode:"0000"},undefined,stamp,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("bounded prior on transport only, independent evidence retained, contract expires",async()=>{
 const f=create(),r=await collectKustBuildingAccess(f,undefined,stamp,read,trySource);
 const changed=await collectKustBuildingAccess(r,r.sections[0],later,async u=>u===url?pages[url].replace("<div>Ja</div>","<div>Nej</div>"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectKustBuildingAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const expired=await collectKustBuildingAccess(f,r.sections[0],"2027-01-16T13:03:00Z",async()=>{throw Error("transport")},trySource);assert.equal(expired.sections[0].amenities.accessible,undefined);
 const contractExpired=await collectKustBuildingAccess(r,r.sections[0],"2030-07-01T00:00:00Z",read,trySource);assert.equal(contractExpired.sections[0].amenities.accessible.available,null);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:stamp}};
 const kept=await collectKustBuildingAccess(f,old.sections[0],later,read,trySource);assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});