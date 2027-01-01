import assert from "node:assert/strict";
import {test} from "node:test";
import {collectLundsbrunnBuildingAccess,verifyLundsbrunnBuilding,verifyLundsbrunnBuildingIdentity,verifyLundsbrunnPool} from "../scripts/swedish-lundsbrunn-building-access.mjs";
const id="lundsbrunn-nova-spa",name="Nova Spa – Lundsbrunn Resort & Spa",site="https://www.lundsbrunn.se/spa",url="https://www.lundsbrunn.se/hotell",regional="https://www.lundsbrunn.se/aktiviteter/traning",day="https://www.lundsbrunn.se/paket/spaentre";
const now="2027-01-01T12:50:00Z",later="2027-01-03T12:50:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Hotell i Lundsbrunn | Bo bekvämt i hjärtat av Västergötland","Om hotellet",'<div><div><h2>Spahotell Hedvigsdal</h2><p>I samma byggnad som vårt spa finns det 25 dubbelrum och två familjerum.</p></div><div><span>Hiss</span></div></div><h2>Hotell Rosendal</h2>'),
 [regional]:page(regional,"Träna vårt gym och på Gymanstalten | Lundsbrunn Resort & Spa","Träning på gym","<h2>Hedvigsdals gym &amp; spa</h2><p>I vår spa-byggnad Hedvigsdal finns ett välutrustat gym för kondition och styrka.</p>"),
 [day]:page(day,"Spaentré på Lundsbrunn Resort & Spa – Lyxigt Dagspa","Spaentré","<p>Unna dig en stunds total avkoppling i vår harmoniska spaavdelning – utan krav på övernattning.</p><p>varm pool, kallvattenbassäng och relaxavdelning.</p>")
};
const create=()=>({id,name,operator:"Lundsbrunn Resort & Spa",municipalityCode:"1471",sections:[{id,name,website:site,address:"Brunnsvägen 32",environment:"indoor",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("visible elevator explicitly within same Hedvigsdal building only",()=>{
 assert.equal(verifyLundsbrunnBuilding(pages[url]),true);assert.equal(verifyLundsbrunnBuildingIdentity(pages[regional]),true);assert.equal(verifyLundsbrunnPool(pages[day]),true);
 assert.equal(verifyLundsbrunnBuilding(pages[url].replace("<span>Hiss</span>","<span hidden>Hiss</span>")),false);
 assert.equal(verifyLundsbrunnBuilding(pages[url].replace("<span>Hiss</span>","").replace("<h2>Hotell Rosendal</h2>","<h2>Hotell Rosendal</h2><span>Hiss</span>")),false);
 assert.equal(verifyLundsbrunnBuilding(pages[url].replace("</main>","<p>Hissen är ur funktion.</p></main>")),false);
 assert.equal(verifyLundsbrunnBuildingIdentity(pages[regional].replace("spa-byggnad Hedvigsdal","huvudbyggnad")),false);
 assert.equal(verifyLundsbrunnPool(pages[day].replace("utan krav på övernattning","enbart med övernattning")),false);
});
test("same site public day access and limited guidance preserve amenities and geometry",async()=>{
 const f=create(),r=await collectLundsbrunnBuildingAccess(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/Uppgiften avser byggnaden;.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
 assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectLundsbrunnBuildingAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("owned change invalidation and bounded transport retain independently sourced evidence",async()=>{
 const f=create(),r=await collectLundsbrunnBuildingAccess(f,undefined,now,read,trySource);
 const changed=await collectLundsbrunnBuildingAccess(r,r.sections[0],later,async u=>u===regional?pages[u].replace("spa-byggnad Hedvigsdal","huvudbyggnad"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectLundsbrunnBuildingAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const expired=await collectLundsbrunnBuildingAccess(f,r.sections[0],"2027-01-09T12:50:00Z",async()=>{throw Error("transport")},trySource);
 assert.equal(expired.sections[0].amenities.accessible,undefined);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
 const kept=await collectLundsbrunnBuildingAccess(f,old.sections[0],later,read,trySource);
 assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});
