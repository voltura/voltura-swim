import test from "node:test";
import assert from "node:assert/strict";
import {verifyVasastanWater163,refreshVasastanWater163,vasastanWaterReceipt163 as r,vasastanWaterRoute163} from "../scripts/swedish-vasastan-water163.mjs";
const html=(u,t,h,p)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><h1>'+h+'</h1><p>'+p+'</p></body></html>';
const supplier=html(r.source,"Elite Palace Hotel - Poolwater","Elite Palace Hotel","På Vana Spa på Elite Palace Hotel i Stockholm har Poolwater levererat vattenrening till två fina pooler. En större lappool med både en grundare och en djupare del och 28 grader i vattnet. Samt en varmare hydromassagepool på 37 grader, med sköna sittplatser som masserar olika delar av kroppen.");
const owner=html(r.owner,"Vana Spa i Vasastan | Spahotell & Avkoppling | Elite Hotels","Vana Spa i Vasastan","Här kan du koppla av i en elegant miljö med tillgång till pool, jacuzzi, ång- och torrbastu, aromarum och ett 300 kvm stort gym.");
const hotel=html(r.hotel,"Elite Palace Hotel, Stockholm | Hotell i Vasastan","Elite Palace Hotel, Stockholm","Vana spa är en fridfull oas med pool, jacuzzi, ång- och torrbastu, aromarum, spa-lounge med öppen spis och hela 300 kvm gym.");
const id="vana-spa-vasastan", name="Vana Spa Vasastan";
const facility=()=>({id,name,operator:"Vana Spa by Elite Hotels",municipalityCode:"0180",sections:[{id,name,website:r.owner,address:"S:t Eriksgatan 115",environment:"indoor",location:[59.34682,18.03954],pools:[{name:"Inomhuspool",kind:"leisure"},{name:"Hydromassagebad",kind:"leisure"}],visit:{notes:[],links:[]}}]});
const fetcher=async u=>new Map([[r.source,supplier],[r.owner,owner],[r.hotel,hotel]]).get(u);
const guarded=async (_,fn)=>{try{return await fn()}catch{return undefined}};
const stamp="2027-01-02T15:22:00Z";
const refresh=(f,prev,fn=fetcher,at=stamp)=>refreshVasastanWater163([f],prev,fn,guarded,at,at.slice(0,10));
test("only exact named completed contractor and current pair strongly support temperatures",()=>{
 assert(verifyVasastanWater163(supplier,owner,hotel));
 for(const source of [supplier.replace("28 grader","29 grader"),supplier.replace("<p>","<p aria-hidden=true>"),supplier.replace("Elite Palace Hotel i Stockholm","Elite Palace Hotel i Göteborg")])assert.throws(()=>verifyVasastanWater163(source,owner,hotel));
 assert.throws(()=>verifyVasastanWater163(supplier,owner.replace("pool, jacuzzi","pool"),hotel));
 assert.throws(()=>verifyVasastanWater163(supplier,owner.replace("</body>","<p>Poolen 30 grader</p></body>"),hotel));
});
test("exact venue keeps independently verified observations and geometry untouched",async()=>{
 const f=facility(),s=f.sections[0];s.pools[0].length=12;assert.equal(vasastanWaterRoute163(f,s,"2027-01-02"),r.source);
 assert.equal(await refresh(f,new Map()),true);
 assert.deepEqual(s.pools.map(p=>p.temperature),[[28,28],[37,37]]);assert.equal(s.pools[0].length,12);
 const f2=facility();f2.sections[0].pools[0].temperature=[30,30];f2.sections[0].pools[0].temperatureSource={url:r.owner,checkedAt:stamp};
 assert.equal(await refresh(f2,new Map()),false);assert.deepEqual(f2.sections[0].pools[0].temperature,[30,30]);assert.equal(f2.sections[0].pools[1].temperature,undefined);
 const wrong=facility();wrong.sections[0].pools[1].name="Annat";assert.equal(await refresh(wrong,new Map()),false);
});
test("bounded original receipt retained on transport only, then removed; source mismatch withdraws",async()=>{
 const f=facility();await refresh(f,new Map());
 assert.equal(await refresh(f,new Map(),async()=>{throw Error("offline")},"2027-01-10T15:22:00Z"),true);
 assert.equal(f.sections[0].pools[0].temperatureSource.checkedAt,stamp);
 assert.equal(await refresh(f,new Map(),async()=>{throw Error("offline")},"2027-01-18T15:22:00Z"),true);assert.equal(f.sections[0].pools[0].temperature,undefined);
 const f2=facility();await refresh(f2,new Map());assert.equal(await refresh(f2,new Map(),async u=>u===r.source?supplier.replace("28 grader","30 grader"):fetcher(u),"2027-01-10T15:22:00Z"),true);assert.equal(f2.sections[0].pools[1].temperature,undefined);
});
