import {test} from "node:test";
import assert from "node:assert/strict";
import {refreshTanumAccess162,verifyTanumAccessDocument162,verifyTanumAccessOwner162,tanumAccessRoute162,tanumAccessReceipt162 as q} from "../scripts/swedish-tanumstrand-access162.mjs";
const proof="Tanumstrand SPA och Resort ligger precis vid vattnet. Arbetsgruppen som tagit fram denna resa har varit på en guidning av anläggningen. anpassad för rörelsehindrade med hiss, ramper mm. samma byggnad som SPA- avdelning och gym. Varmbassägen med temperatur på 34 grader har en ramp ner i bassängen.";
const html=(u,t,body)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body>'+body+'</body></html>';
const a=html(q.owner,"TanumStrand SPA & Resort - DagSPA","<li>Lagunen, vår egen lugna oas en trappa ner med 34 gradig varm pool.</li>");
const b=html(q.spa,"TanumStrand SPA & Resort - Unna dig lyx och avkoppling","<p>varm pool, och en SPAshop.</p>");
const c=html(q.works,"Hurra vi bygger ut! - TanumStrand SPA & Resort","<li>En ny pool med champagnebubblor på SPA Horisonts uteterrass är installerad.</li>");
const f=()=>({id:"stora-bla-tanumstrand",name:"Stora Blå",operator:"TanumStrand SPA & Resort",municipalityCode:"1435",sections:[{id:"stora-bla-tanumstrand",amenities:{}},{id:"tanumstrand-spa-horisont",name:"Spa Horisont",website:q.owner,address:"TanumStrand hotellet",environment:"mixed",location:[58.673003,11.263228],pools:[{name:"Infinitypool"},{name:"Lagunen",kind:"leisure",temperature:[34,34]}],amenities:{},visit:{notes:["keep"],links:[]}}]});
test("exact review confirms ramp into the named 34-degree pool, not another pool",()=>{
 assert.equal(verifyTanumAccessDocument162([proof,""]),true);
 assert.throws(()=>verifyTanumAccessDocument162([proof.replace("34 grader","32 grader"),""]));
 assert.throws(()=>verifyTanumAccessDocument162([proof.replace("ramp ner i bassängen","ramp utomhus"),""]));
 assert.equal(verifyTanumAccessOwner162(a,b,c),true);
 assert.throws(()=>verifyTanumAccessOwner162(a.replace("<li>","<li hidden>"),b,c));
 assert.throws(()=>verifyTanumAccessOwner162(a.replace("Lagunen","Annan pool"),b,c));
 assert.throws(()=>verifyTanumAccessOwner162(a.replace("</body>","<p>Lagunen är ombyggd.</p></body>"),b,c));
});
test("native route is exact and never rewrites another existing access result",async()=>{
 const x=f(),s=x.sections[1];assert.equal(tanumAccessRoute162(x,s,"2027-01-02"),q.source);
 assert.equal(tanumAccessRoute162(x,x.sections[0],"2027-01-02"),undefined);
 const bad=f();bad.sections[1].pools[1].temperature=[33,33];
 assert.equal(tanumAccessRoute162(bad,bad.sections[1],"2027-01-02"),undefined);
 s.amenities.accessible={available:false,source:{url:q.owner,checkedAt:q.checkedAt}};
 let calls=0;const noFetch=async()=>{calls++;throw Error("unexpected fetch")};
 assert.equal(await refreshTanumAccess162([x],new Map(),noFetch,async(_,fn)=>fn(),q.checkedAt,"2027-01-02"),false);
 assert.equal(s.amenities.accessible.available,false);assert.equal(calls,0);
});
test("retains original receipt during bounded transport failures, rejects changed source and expires independently",async()=>{
 const x=f(),s=x.sections[1];s.amenities.accessible={available:true,source:{url:q.source,checkedAt:q.checkedAt},validTo:q.validTo,guidance:q.guidance};
 const previous=new Map([[s.id,structuredClone(s)]]);const error=async()=>{throw Error("network")},safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshTanumAccess162([x],previous,error,safe,"2027-01-10T00:00:00Z","2027-01-10");
 assert.equal(s.amenities.accessible.source.checkedAt,q.checkedAt);assert.equal(x.sections[0].amenities.accessible,undefined);
 const mismatched=async u=>u===q.source?new Uint8Array([0]):"changed";
 await refreshTanumAccess162([x],previous,mismatched,safe,"2027-01-10T00:01:00Z","2027-01-10");
 assert.equal(s.amenities.accessible.available,null);assert.deepEqual(s.visit.notes,["keep"]);
 await refreshTanumAccess162([x],previous,error,safe,"2027-02-10T00:00:00Z","2027-02-10");
 assert.equal(s.amenities.accessible.available,null);
});
