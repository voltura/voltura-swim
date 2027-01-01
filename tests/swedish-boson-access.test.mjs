import assert from "node:assert/strict";
import {test} from "node:test";
import {collectBosonAccess,verifyBosonBuilding,verifyBosonPool} from "../scripts/swedish-boson-access.mjs";
const id="bosons-simbassang",site="https://www.boson.se/traning-och-tester/idrottsytor/pool/",url="https://www.boson.se/traning-och-tester/idrottsytor/framgangshallen/",regional="https://www.boson.se/traning-och-tester/traning/gym/";
const now="2027-01-01T11:00:00Z",later="2027-01-03T11:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Framgångshallen - Bosön","Framgångshallen","<p>Pool &amp; Bastu</p><p>Ja, Framgångshallen är öppen för allmänheten och erbjuder både dagsentré och träningskort.</p><p>Jag är rullstolsburen, finns det hiss?</p><p>Ja hiss finns och Framgångshallen är anpassad för rullstolsburna och större grupper.</p>"),
 [regional]:page(regional,"Gym på Bosön - Bosön","Gym på Bosön","<p>Pool &amp; bastu</p><p>Om du är gymmedlem eller betalat dagsentré kan du nyttja poolen under ditt besök om den inte är bokad.</p><p>Betalar du för en yta i Framgångshallen så ingår inte entré till poolen.</p>")
};
const create=()=>({id,name:"Bosöns simbassäng",operator:"Bosön",municipalityCode:"0186",sections:[{id,name:"Bosöns simbassäng",website:site,address:"Bosövägen 1–5",environment:"indoor",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact public wheelchair accessible building contains same pool, no water-entry inference",()=>{
 assert.equal(verifyBosonBuilding(pages[url]),true);assert.equal(verifyBosonPool(pages[regional]),true);
 assert.equal(verifyBosonBuilding(pages[url].replace("Pool &amp; Bastu","Gym")),false);
 assert.equal(verifyBosonBuilding(pages[url].replace("<p>Ja hiss finns","<p hidden>Ja hiss finns")),false);
 assert.equal(verifyBosonBuilding(pages[url].replace("</main>","<p>Hissen är ur funktion.</p></main>")),false);
 assert.equal(verifyBosonPool(pages[regional].replace("om den inte är bokad.","om du bor på hotellet.")),false);
});
test("scoped building accessibility preserves existing geometry, hours, gym and price",async()=>{
 const f=create(),r=await collectBosonAccess(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/Uppgiften avser byggnaden;.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
 assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectBosonAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("owned scope invalidation, bounded transport retention and independent evidence",async()=>{
 const f=create(),r=await collectBosonAccess(f,undefined,now,read,trySource);
 const changed=await collectBosonAccess(r,r.sections[0],later,async u=>u===regional?pages[u].replace("nyttja poolen","nyttja gymmet"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectBosonAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
 const kept=await collectBosonAccess(f,old.sections[0],later,read,trySource);
 assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});