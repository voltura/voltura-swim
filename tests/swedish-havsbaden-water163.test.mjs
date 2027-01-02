import test from "node:test";
import assert from "node:assert/strict";
import {verifyHavsbadenWater163,refreshHavsbadenWater163,havsbadenWaterReceipt163 as r,havsbadenWaterRoute163} from "../scripts/swedish-havsbaden-water163.mjs";
const html=(u,t,h,p)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1><p>'+p+'</p></main></body></html>';
const a=html(r.source,"Koppla av på Havsbaden Spa & Resort - Eckerö Linjen","Koppla av på Havsbaden Spa & Resort","Njut året om i vår uppvärmda utomhuspool som håller 38 grader oavsett säsong – perfekt för ett dopp under stjärnorna.");
const b=html(r.owner,"Spa i Grisslehamn | Hotell Havsbaden Spa","Spa &amp; Relaxvid havet i Grisslehamn","Pausa dagen i vår oas vid havet. Tillgång till hela vårt spa: pooler, spabad, Saunaworld, kallbad och utomhuspool.");
const c=html(r.interview,"Unna dig vardagslyx med spa – på Hotell Havsbaden i Grisslehamn - StoryNews","Unna dig vardagslyx med spa – på Hotell Havsbaden i Grisslehamn","en uppskattad utomhuspool som är 38 grader varm året runt, säger Anton Lukeniuk, marknadsansvarig på Hotell Havsbaden.");
const d=html(r.guide,"Guiden till utomhuspooler i Stockholm – Thatsup","Guiden till utomhuspooler i Stockholm","I Grisslehamn, norr om Norrtälje, ligger det stora spakomplexet Hotell Havsbaden. Här finns två utomhuspooler, varav den ena är igång året runt och håller en konstant temperatur på 38 grader.");
const id="hotell-havsbaden-grisslehamn",name="Hotell Havsbaden i Grisslehamn";
const facility=()=>({id,name,operator:"Hotell Havsbaden",municipalityCode:"0188",sections:[{id,name,website:r.owner,address:"Skatuddsvägen 18",environment:"mixed",reservationOnly:true,location:[60.0996595,18.8143669],pools:[{name:"Inomhuspool",kind:"leisure"},{name:"Utomhuspool",kind:"leisure"},{name:"Lågvattenbassäng",kind:"leisure"}],visit:{notes:[],links:[]}}]});
const fetcher=async u=>new Map([[r.source,a],[r.owner,b],[r.interview,c],[r.guide,d]]).get(u);
const guarded=async (_,fn)=>{try{return await fn()}catch{return undefined}};
const stamp="2027-01-02T15:24:00Z";
const refresh=(f,prev,fn=fetcher,at=stamp)=>refreshHavsbadenWater163([f],prev,fn,guarded,at,at.slice(0,10));
test("exact public four-source pool identity excludes seasonal or hidden assertions and conflicting operator temperatures",()=>{
 assert(verifyHavsbadenWater163(a,b,c,d));
 assert.throws(()=>verifyHavsbadenWater163(a.replace("38 grader","37 grader"),b,c,d));
 assert.throws(()=>verifyHavsbadenWater163(a.replace("<p>","<p aria-hidden=true>"),b,c,d));
 assert.throws(()=>verifyHavsbadenWater163(a,b,c.replace("Anton Lukeniuk","Anonym"),d));
 assert.throws(()=>verifyHavsbadenWater163(a,b,c,d.replace("året runt","på sommaren")));
 assert.throws(()=>verifyHavsbadenWater163(a,b.replace("</main>","<p>Utomhuspool 36 grader</p></main>"),c,d));
});
test("only year-round outdoor target is measured; other basins and independent values stay unchanged",async()=>{
 const f=facility(),s=f.sections[0];s.pools[0].temperature=[32,32];s.pools[2].length=3;
 assert.equal(havsbadenWaterRoute163(f,s,"2027-01-02"),r.source);assert(await refresh(f,new Map()));
 assert.deepEqual(s.pools[0].temperature,[32,32]);assert.deepEqual(s.pools[1].temperature,[38,38]);assert.equal(s.pools[2].temperature,undefined);assert.equal(s.pools[2].length,3);
 const f2=facility();f2.sections[0].pools[1].temperature=[36,36];assert.equal(await refresh(f2,new Map()),false);
 const wrong=facility();wrong.sections[0].pools.push({name:"Andra utomhuspoolen",kind:"leisure"});assert.equal(await refresh(wrong,new Map()),false);
});
test("transport fallback preserves original timestamp, expired and changed claims withdraw owned value",async()=>{
 const f=facility();await refresh(f,new Map());assert(await refresh(f,new Map(),async()=>{throw Error("offline")},"2027-01-10T15:24:00Z"));
 assert.equal(f.sections[0].pools[1].temperatureSource.checkedAt,stamp);
 assert(await refresh(f,new Map(),async()=>{throw Error("offline")},"2027-01-18T15:24:00Z"));assert.equal(f.sections[0].pools[1].temperature,undefined);
 const f2=facility();await refresh(f2,new Map());assert(await refresh(f2,new Map(),async u=>u===r.guide?d.replace("38 grader","37 grader"):fetcher(u),"2027-01-10T15:24:00Z"));assert.equal(f2.sections[0].pools[1].temperature,undefined);
});
