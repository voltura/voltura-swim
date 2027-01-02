import {test} from "node:test";
import assert from "node:assert/strict";
import {refreshUpperHouseDepth163,verifyUpperHouseDepth163,upperHouseDepthRoute163,upperHouseDepthReceipt163 as q} from "../scripts/swedish-upperhouse-depth163.mjs";
const html=(u,t,body)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body>'+body+'</body></html>';
const a=html(q.source,"Bring the kids to the spa | Gothia Towers Gothenburg",'<h1>New: Bring the whole family to the spa</h1><div class="brix-expandable-list"><div class="item"><div class="inner"><div class="title"><h3>Which pools are available?</h3><button type="button" aria-expanded="false" aria-controls="panel">Expand</button></div><div class="content" id="panel" aria-hidden="true">We offer three unique pools, one of which is a spectacular outdoor pool with a glass floor on the 19th floor and views of Liseberg amusement park. Each pool has a depth of 1.2 metres.</div></div></div></div>');
const b=html(q.owner,"Spa i Göteborg med fantastisk utsikt | Upper House","<h1>Göteborgs högst belägna spa</h1><p>tre olika pooler, varav en frihängande utomhuspool med glasgolv på våning 19.</p>");
const c=html(q.relax,"Relaxavdelning i Göteborg hos Upper House Spa","<h1>Relaxavdelning i Göteborg</h1><p>tre olika pooler – en utomhuspool, en lugn softpool och en jetstreampool</p>");
const f=()=>({id:"upper-house-spa",name:"Upper House Spa",operator:"Upper House",municipalityCode:"1480",sections:[{id:"upper-house-spa",name:"Upper House Spa",website:"https://upperhouse.se/spa/spaentre/",address:"Mässans gata 24",environment:"mixed",location:[57.6974794,11.9890508],pools:["Soffpool","Inomhuspool med motström","Utomhuspool"].map(name=>({name,kind:"leisure"})),sources:{facts:{url:q.owner,checkedAt:q.checkedAt}},visit:{notes:["keep"],links:[]}}]});
test("public exact linked FAQ confirms all three pool depths, not unlinked hidden text",()=>{
 assert.equal(verifyUpperHouseDepth163(a,b,c),true);
 assert.throws(()=>verifyUpperHouseDepth163(a.replace('aria-controls="panel"','aria-controls="other"'),b,c));
 assert.throws(()=>verifyUpperHouseDepth163(a.replace("<button","<button hidden"),b,c));
 assert.throws(()=>verifyUpperHouseDepth163(a.replace("1.2 metres","1.5 metres"),b,c));
 assert.throws(()=>verifyUpperHouseDepth163(a.replace("Each pool has a depth","One pool has a depth"),b,c));
 assert.throws(()=>verifyUpperHouseDepth163(a,b,c.replace("jetstreampool","kallpool")));
});
test("only exact three names and independent measurement preserved",async()=>{
 const x=f(),s=x.sections[0];assert.equal(upperHouseDepthRoute163(x,s,"2027-01-02"),q.source);
 const bad=f();bad.sections[0].pools[0].name="Annan pool";assert.equal(upperHouseDepthRoute163(bad,bad.sections[0],"2027-01-02"),undefined);
 s.pools[1].length=12;s.sources.poolMeasurements={url:q.owner,checkedAt:q.checkedAt};let calls=0;
 const noFetch=async()=>{calls++;throw Error("unexpected fetch")};
 assert.equal(await refreshUpperHouseDepth163([x],new Map(),noFetch,async(_,fn)=>fn(),q.checkedAt,"2027-01-02"),false);
 assert.equal(s.pools[0].depth,undefined);assert.equal(s.pools[1].length,12);assert.equal(calls,0);
});
test("publishes exact depth only and keeps previous receipt bounded on transport failures",async()=>{
 const x=f(),s=x.sections[0],pages=new Map([[q.source,a],[q.owner,b],[q.relax,c]]);const safe=async(_,fn)=>{try{return await fn()}catch{return undefined}};
 await refreshUpperHouseDepth163([x],new Map(),async u=>pages.get(u),safe,q.checkedAt,"2027-01-02");
 assert.deepEqual(s.pools.map(p=>p.depth),[[1.2,1.2],[1.2,1.2],[1.2,1.2]]);
 assert.ok(s.pools.every(p=>p.length===undefined&&p.width===undefined&&p.temperature===undefined));
 const previous=new Map([[s.id,structuredClone(s)]]);const error=async()=>{throw Error("network")};
 await refreshUpperHouseDepth163([x],previous,error,safe,"2027-01-10T00:00:00Z","2027-01-10");
 assert.equal(s.sources.poolMeasurements.checkedAt,q.checkedAt);
 const mismatched=async u=>u===q.source?a.replace("1.2 metres","1.5 metres"):pages.get(u);
 await refreshUpperHouseDepth163([x],previous,mismatched,safe,"2027-01-10T00:01:00Z","2027-01-10");
 assert.ok(s.pools.every(p=>p.depth===undefined));assert.equal(s.sources.facts.url,q.owner);assert.deepEqual(s.visit.notes,["keep"]);
 await refreshUpperHouseDepth163([x],previous,error,safe,"2027-02-10T00:00:00Z","2027-02-10");
 assert.ok(s.pools.every(p=>p.depth===undefined));
});
