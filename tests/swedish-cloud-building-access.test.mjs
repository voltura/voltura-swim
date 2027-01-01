import assert from "node:assert/strict";
import {test} from "node:test";
import {collectCloudBuildingAccess,verifyCloudBuildingDeclaration,verifyCloudBuildingPool} from "../scripts/swedish-cloud-building-access.mjs";
const id="hotell-ostersund-cloud-spa",name="Cloud Spa – Hotell Östersund",site="https://www.hotellostersund.se/spa",url="https://visitostersund.se/hotell-ostersund/";
const now="2027-01-01T13:05:00Z",later="2027-01-03T13:05:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Hotell Östersund | Visit Östersund","Hotell Östersund","<p>Vårt nytillskott Cloud spa är något du inte får missa vid ett besök hos oss.</p><h2>Tillgänglighet:</h2><ul><li>Tillgängligt med rullstol</li><li>Framkomligt för synskadade</li><li>Hörselslinga</li><li>Finns några större rum</li><li>Inga trösklar på hela hotellet</li><li>Anpassad parkeringsplats</li><li>Restaurangen har ramp</li><li>Restaurang har anpassad toalett</li><li>Hiss</li></ul><p>Kontakt: Kyrkgatan 70, Östersund</p>"),
 [site]:page(site,"Spa i Östersund – Cloud Spa på taket | Hotell Östersund","Cloud Spa","<p>På toppen av taket med vyerna av Östersund och vackra Storsjön ligger Cloud Spa.</p><h2>Dagspa &amp; öppettider</h2><p>Boka dagspa</p>")
};
const create=()=>({id,name,operator:"Hotell Östersund",municipalityCode:"2380",sections:[{id,name,website:site,address:"Kyrkgatan 70",environment:"mixed",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("shared hotel building and identifiable public rooftop spa only",()=>{
 assert.equal(verifyCloudBuildingDeclaration(pages[url]),true);assert.equal(verifyCloudBuildingPool(pages[site]),true);
 assert.equal(verifyCloudBuildingDeclaration(pages[url].replace("<li>Hiss","<li hidden>Hiss")),false);
 assert.equal(verifyCloudBuildingDeclaration(pages[url].replace("Kyrkgatan 70","Kyrkgatan 71")),false);
 assert.equal(verifyCloudBuildingDeclaration(pages[url].replace("Inga trösklar på hela hotellet","Vissa höga trösklar")),false);
 assert.equal(verifyCloudBuildingDeclaration(pages[url].replace("</main>","<p>Hissen är ur funktion.</p></main>")),false);
 assert.equal(verifyCloudBuildingPool(pages[site].replace("På toppen av taket","I annan byggnad")),false);
 assert.equal(verifyCloudBuildingPool(pages[site].replace("Boka dagspa","Endast boendegäster")),false);
});
test("same site public day access and limited guidance preserve amenities and geometry",async()=>{
 const f=create(),r=await collectCloudBuildingAccess(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/Uppgifterna avser hotellets byggnad och restaurang;.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
 assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectCloudBuildingAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("owned change invalidation and bounded transport retain independently sourced evidence",async()=>{
 const f=create(),r=await collectCloudBuildingAccess(f,undefined,now,read,trySource);
 const changed=await collectCloudBuildingAccess(r,r.sections[0],later,async u=>u===site?pages[u].replace("På toppen av taket","I en annan byggnad"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectCloudBuildingAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const expired=await collectCloudBuildingAccess(f,r.sections[0],"2027-01-09T12:50:00Z",async()=>{throw Error("transport")},trySource);
 assert.equal(expired.sections[0].amenities.accessible,undefined);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
 const kept=await collectCloudBuildingAccess(f,old.sections[0],later,read,trySource);
 assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});
