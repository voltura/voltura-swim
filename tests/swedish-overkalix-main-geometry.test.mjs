import assert from "node:assert/strict";
import {test} from "node:test";
import {collectOverkalixMainGeometry,verifyOverkalixGeometry} from "../scripts/swedish-overkalix-main-geometry.mjs";
const id="overkalix-camping-utebad",site="https://explorethenorth.se/lodges/grand-arctic-resort",project="https://www.arcticsweden.com/guides/overkalix/",regional="https://www.visitoverkalix.se/se-och-goera/sommaraktiviteter/sommarpool/";
const now="2027-01-01T11:00:00Z",later="2027-01-10T11:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [project]:page(project,"24 hours in Överkalix - Arctic Sweden","24 hours in Överkalix","<p>The dominant impression as you enter Överkalix is the Grand Arctic Resort.</p><p>You can choose between staying at the campsite, the hotel, or the hostel (for groups), and there’s also a pool here for your 25 metre laps.</p><p>Early bird as you are you make it to the pool – with its 27-degree water – to swim a couple of hundred metres.</p>"),
 [site]:page(site,"Grand Arctic Resort in Överkalix","Grand Arctic Resort","<p>Överkalix Camping</p><p>Our heated outdoor pool is open from mid-June to mid-August and is available for all resort guests to enjoy</p>"),
 [regional]:page(regional,"Sommarpool - Visit Överkalix","Sommarpool","<p>Den härliga poolen och barnpoolen på Överkalix Camping håller +27°</p><p>Adress Överkalix Camping Bulandsgatan 2, Överkalix</p><p>Dagskort finns att köpa för de som inte bor på campingen.</p>")
};
const create=()=>({id,name:"Överkalix Camping utebad",operator:"Explore the North",municipalityCode:"2513",sections:[{id,name:"Överkalix Camping utebad",website:site,address:"Bulandsgatan 2",environment:"outdoor",pools:[{name:"Uppvärmd utomhusbassäng",kind:"leisure",temperature:[27,27]},{name:"Barnbassängen",kind:"leisure",temperature:[27,27]}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact regional 25m swimming laps, current owner and municipal two-pool identity",()=>{
 assert.deepEqual(verifyOverkalixGeometry(pages[project],pages[site],pages[regional]),{length:25});
 assert.throws(()=>verifyOverkalixGeometry(pages[project].replace("25 metre laps","25 minutes of swimming"),pages[site],pages[regional]));
 assert.throws(()=>verifyOverkalixGeometry(pages[project].replace("<p>You can choose","<p hidden>You can choose"),pages[site],pages[regional]));
 assert.throws(()=>verifyOverkalixGeometry(pages[project],pages[site].replace("heated outdoor pool","indoor pool"),pages[regional]));
 assert.throws(()=>verifyOverkalixGeometry(pages[project],pages[site],pages[regional].replace("och barnpoolen","")));
});
test("main length only with two distinct physical pools, temperatures and hours preserved",async()=>{
 const f=create(),r=await collectOverkalixMainGeometry(f,undefined,now,read,trySource),s=r.sections[0];
 assert.deepEqual(s.pools[0],{...f.sections[0].pools[0],length:25});assert.deepEqual(s.pools[1],f.sections[0].pools[1]);
 assert.equal(s.sources.poolMeasurements.url,project);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectOverkalixMainGeometry({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].pools[0].length,undefined);
});
test("owned geometry only invalidates on changed exact source; independent prior and transport retained",async()=>{
 const f=create(),r=await collectOverkalixMainGeometry(f,undefined,now,read,trySource);
 const changed=await collectOverkalixMainGeometry(r,r.sections[0],later,async u=>u===regional?pages[u].replace("och barnpoolen",""):pages[u],trySource);
 assert.deepEqual(changed.sections[0].pools,f.sections[0].pools);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectOverkalixMainGeometry(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].pools,r.sections[0].pools);
 const old=create();old.sections[0].pools[0].length=20;old.sections[0].sources={poolMeasurements:{url:"https://example.org/",checkedAt:now}};
 assert.deepEqual(await collectOverkalixMainGeometry(old,old.sections[0],later,read,trySource),old);
});