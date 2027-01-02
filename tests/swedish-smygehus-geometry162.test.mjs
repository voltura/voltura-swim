import {test} from "node:test";
import assert from "node:assert/strict";
import {refreshSmygehusGeometry162,verifySmygehusCurrent162,smygehusGeometryRoute162,smygehusGeometryReceipt162 as q} from "../scripts/swedish-smygehus-geometry162.mjs";
const html=(u,t,body)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body>'+body+'</body></html>';
const a=html(q.owner,"Spa & Relax vid havet hos Smygehus Havsbad i Skåne","<p>Inomhus väntar vår swimmingpool, perfekt för en stilla simtur eller ett rogivande dopp. Intill hittar du jacuzzin.</p>"+q.photos.map(([u])=>'<a class="e-gallery-item" href="'+u+'">Bild</a>').join(""));
const b=html(q.packagePage,"Bara spa | Smygehus Havsbad","<p>Vi har byggt ut vår relaxavdelning och bjuder nu in till en helt ny jacuzzi och en rofylld vilolounge.</p>");
const f=()=>({id:"smygehus-havsbad-spa",name:"Smygehus Havsbad – Spa & Relax",operator:"Smygehus Havsbad",municipalityCode:"1287",sections:[{id:"smygehus-havsbad-spa",name:"Smygehus Havsbad – Spa & Relax",website:q.packagePage,address:"Smyge Strandväg 136",environment:"mixed",location:[55.3481304,13.3837461],pools:["Inomhuspool","Utomhuspool","Inomhusjacuzzi","Separat utomhuspool sommartid"].map(name=>({name,kind:"leisure"})),sources:{facts:{url:q.owner,checkedAt:q.checkedAt}},visit:{notes:["keep"],links:[]}}]});
test("current exact swimming pool and separate expansion with exact linked visible photo evidence",()=>{
 assert.equal(verifySmygehusCurrent162(a,b),true);
 assert.throws(()=>verifySmygehusCurrent162(a.replace("<a class","<a hidden class"),b));
 assert.throws(()=>verifySmygehusCurrent162(a.replace("swimmingpool","bubbelpool"),b));
 assert.throws(()=>verifySmygehusCurrent162(a.replace("</body>","<p>Inomhuspoolen är ombyggd.</p></body>"),b));
 assert.throws(()=>verifySmygehusCurrent162(a,b.replace("jacuzzi","inomhuspool")));
});
test("only exact original pool, independent geometry cannot be overwritten",async()=>{
 const x=f(),s=x.sections[0];assert.equal(smygehusGeometryRoute162(x,s,"2027-01-02"),q.source);
 const bad=f();bad.sections[0].pools[0].name="Annan pool";assert.equal(smygehusGeometryRoute162(bad,bad.sections[0],"2027-01-02"),undefined);
 s.pools[1].length=12;s.sources.poolMeasurements={url:q.owner,checkedAt:q.checkedAt};let calls=0;
 const noFetch=async()=>{calls++;throw Error("unexpected fetch")};
 assert.equal(await refreshSmygehusGeometry162([x],new Map(),noFetch,async(_,fn)=>fn(),q.checkedAt,"2027-01-02"),false);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.pools[1].length,12);assert.equal(calls,0);
});
test("bounded previous exact receipt is not restamped, changed source retracts own geometry only",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=10;s.pools[0].width=4;s.sources.poolMeasurements={url:q.source,checkedAt:q.checkedAt};
 const previous=new Map([[s.id,structuredClone(s)]]);const error=async()=>{throw Error("network")},safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshSmygehusGeometry162([x],previous,error,safe,"2027-01-10T00:00:00Z","2027-01-10");
 assert.equal(s.sources.poolMeasurements.checkedAt,q.checkedAt);assert.equal(s.pools[1].length,undefined);
 const mismatched=async u=>u===q.owner?a:u===q.packagePage?b:new Uint8Array([0]);
 await refreshSmygehusGeometry162([x],previous,mismatched,safe,"2027-01-10T00:01:00Z","2027-01-10");
 assert.equal(s.pools[0].length,undefined);assert.equal(s.pools[0].width,undefined);assert.equal(s.sources.facts.url,q.owner);assert.deepEqual(s.visit.notes,["keep"]);
 await refreshSmygehusGeometry162([x],previous,error,safe,"2027-02-10T00:00:00Z","2027-02-10");
 assert.equal(s.pools[0].length,undefined);
});
