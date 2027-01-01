import assert from "node:assert/strict";
import {test} from "node:test";
import {importRegistered} from "../scripts/registered.mjs";
import catalog from "../public/data/catalog.v1.json" with {type:"json"};
import {collectHestravikenDoorAccess,verifyHestravikenBuilding,verifyHestravikenDaySpa} from "../scripts/swedish-hestraviken-door-access.mjs";
const id="hestraviken-riverside-spa",site="https://www.hestraviken.se/spa-isaberg-smaland/dagspa-pa-riverside-spa-hestraviken-smaland/",url="https://www.hestraviken.se/hotell-smaland-isaberg/hotellrum/",regional="https://www.hestraviken.se/om-hestraviken/praktisk-information-hestraviken-smaland/";
const now="2027-01-01T11:00:00Z",later="2027-01-03T11:00:00Z",doors="entrédörrarna till Spavillan, restaurangen, konferensvillan och receptionen är utrustade med dörrautomatik för enkel och smidig åtkomst.";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Hotellrum & sviter på Hestraviken hotell och spa – Isaberg, Småland","Hotellrum & sviter","<p>Riverside Spa bekvämt beläget på plan 1 i samma hus.</p><p>"+doors+"</p>"),
 [regional]:page(regional,"FAQ under din vistelse - Hestraviken hotell & spa vid Isaberg i Småland","FAQ under din vistelse","<p>Spavillan med Riverside spa och hotellrum 50-58</p><p>Frågor och svar – Riverside Spa</p><p>Behandling och dagspa kan du avboka</p><p>Dagspagäster:</p><p>"+doors+"</p>")
};
const create=()=>({id,name:"Hestraviken Riverside Spa",operator:"Hestraviken",municipalityCode:"0662",sections:[{id,name:"Hestraviken Riverside Spa",website:site,address:"Hestraviken",environment:"outdoor",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}},{id:"hestraviken-herrgardsvillan-relax",name:"Privat relax – Herrgårdsvillan",amenities:{}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("shared public spa villa exact automatic entrance, no hotel room-only or separate villa scope",()=>{
 assert.equal(verifyHestravikenBuilding(pages[url]),true);assert.equal(verifyHestravikenDaySpa(pages[regional]),true);
 assert.equal(verifyHestravikenBuilding(pages[url].replace("entrédörrarna till Spavillan","entrédörrarna till Herrgårdsvillan")),false);
 assert.equal(verifyHestravikenBuilding(pages[url].replace("<p>"+doors,"<p hidden>"+doors)),false);
 assert.equal(verifyHestravikenBuilding(pages[url].replace("</main>","<p>Dörrautomatik är ur funktion.</p></main>")),false);
 assert.equal(verifyHestravikenDaySpa(pages[regional].replace("Spavillan med Riverside spa","Spavillan med hotellrum")),false);
});
test("scoped automatic entrance only, preserve distinct relax section and prior geometry",async()=>{
 const f=create(),r=await collectHestravikenDoorAccess(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/byggnadens entrédörrar;.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
 assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.deepEqual(r.sections[1],f.sections[1]);
 assert.equal((await collectHestravikenDoorAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("owned scope invalidation, bounded transport retention and independent evidence",async()=>{
 const f=create(),r=await collectHestravikenDoorAccess(f,undefined,now,read,trySource);
 const changed=await collectHestravikenDoorAccess(r,r.sections[0],later,async u=>u===regional?pages[u].replace("Dagspagäster:","Hotellgäster:"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectHestravikenDoorAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
 const kept=await collectHestravikenDoorAccess(f,old.sections[0],later,read,trySource);
 assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});
test("the registered importer collects Riverside before internally aggregating its separate private villa",async()=>{
 const existing=catalog.facilities.find(f=>f.id===id);
 assert.ok(existing);
 const prior={...existing,sections:existing.sections.map(s=>s.id===id?{...s,amenities:{...s.amenities,accessible:{available:null}}}:s)};
 const only=await collectHestravikenDoorAccess({...prior,sections:[prior.sections.find(s=>s.id===id)]},undefined,now,read,trySource);
 assert.equal(only.sections[0].amenities.accessible.available,true);
 const wrong={...prior,sections:[{...prior.sections[0],id:"hestraviken-herrgardsvillan-relax"}]};
 assert.deepEqual(await collectHestravikenDoorAccess(wrong,undefined,now,read,trySource),wrong);
 const merged=await importRegistered(async u=>{if(u in pages)return pages[u];throw Error("Outside synthetic source scope");},trySource,{facilities:[prior]},now,"2027-01-01");
 const result=merged.find(f=>f.id===id);
 assert.ok(result);
 assert.equal(result.sections[0].id,id);
 assert.equal(result.sections[0].amenities.accessible.available,true);
 assert.equal(result.sections[0].amenities.accessible.source.url,url);
 assert.equal(result.sections[0].amenities.accessible.source.checkedAt,now);
 for(const other of result.sections.slice(1))assert.notEqual(other.amenities?.accessible?.source?.url,url);
});
