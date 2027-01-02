import test from "node:test";
import assert from "node:assert/strict";
import {strandangsGeometryRoute161,strandangsGeometryReceipt161,verifyStrandangsCurrent161,verifyStrandangsPhoto161,refreshStrandangsGeometry161} from "../scripts/swedish-strandangs-pool-geometry161.mjs";
const id="strandangsbadet",name="Strandängsbadet",website="https://www.kalix.se/Uppleva/Strandangsbadet/Strandangsbadet/",architect="https://nordmarknordmark.se/projekt/10001_strandangsbadet/";
const archive=strandangsGeometryReceipt161.archive,stamp="2027-01-02T14:37:00.000Z",today="2027-01-02";
const page=(url,title,h,body,tag="h1")=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><'+tag+'>'+h+'</'+tag+'>'+body+'</main></body></html>';
const ownerHtml=page(website,"Strandängsbadet | Kalix Kommun","Strandängsbadet",'<p>Badet ligger utmed älvstranden, intill Kalix centrum.</p><p>På Strandängsbadet finns två tempererade pooler, varav en är grundare och anpassad för mindre barn.</p><p>Drivs av Hotell Valhall Kalix</p><img src="/globalassets/uppleva/strandangarna/5-strandangarna-strandangsbadet.jpg?width=840&amp;mode=crop&amp;format=webp">');
const architectHtml=page(architect,"Strandängsbadet - Nordmark &amp; Nordmark","Strandängsbadet",'<p>Vid Kalixälvens strandkant, i direkt anslutning till Kalix centrum, ligger Strandängsbadet.</p><p>In mot poolområdet är planken klädda med lärkträ</p>',"h2");
const f=()=>({id,name,operator:"Hotell Valhall Kalix",municipalityCode:"2514",sections:[{id,name,website,address:"Älvängsvägen",environment:"outdoor",location:[65.852555,23.142664],pools:[{name:"Stora bassängen",kind:"lap"},{name:"Barnbassängen",kind:"leisure"}],sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[]}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
test("Strandängsbadet nominal 25m requires exact current municipal two-pool footprint and original project",()=>{
 assert.equal(verifyStrandangsCurrent161(ownerHtml,architectHtml),true);
 assert.throws(()=>verifyStrandangsCurrent161(ownerHtml.replace("två tempererade","tre tempererade"),architectHtml));
 assert.throws(()=>verifyStrandangsCurrent161(ownerHtml.replace("<img ","<img hidden "),architectHtml));
 assert.throws(()=>verifyStrandangsCurrent161(ownerHtml.replace("</main>","<p>Nybyggd pool.</p></main>"),architectHtml));
 assert.throws(()=>verifyStrandangsCurrent161(ownerHtml,architectHtml.replace("Kalixälvens strandkant","Annan fastighet")));
 assert.throws(()=>verifyStrandangsPhoto161(new Uint8Array([0,1,2])));
});
test("nominal 25m only, no historical temperature or hot tub inferred, independent measurements preserved",async()=>{
 const x=f(),s=x.sections[0];assert.equal(strandangsGeometryRoute161(x,s,today),archive);
 assert.equal(strandangsGeometryRoute161(x,{...s,address:"Annan fastighet"},today),undefined);
 assert.equal(strandangsGeometryRoute161(x,s,"2028-01-01"),undefined);
 s.pools[0].length=24;s.pools[0].width=13;s.sources.poolMeasurements={url:"https://other.invalid/new",checkedAt:stamp};
 const b=structuredClone(x);
 assert.equal(await refreshStrandangsGeometry161([x],new Map(),async()=>assert.fail("no source read"),safe,stamp,today),false);assert.deepEqual(x,b);
});
test("changed present footprint retracts only own old fact, preserving independent water and visitor evidence",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=25;s.sources.poolMeasurements={url:archive,checkedAt:stamp};s.pools[1].temperature=24;s.amenities={hotTub:{available:false}};
 const fetcher=async u=>u===website?ownerHtml.replace("två tempererade","tre tempererade"):u===architect?architectHtml:new Uint8Array([0]);
 assert.equal(await refreshStrandangsGeometry161([x],new Map([[id,structuredClone(s)]]),fetcher,safe,"2027-01-10T14:30:00Z","2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);assert.equal(s.pools[1].temperature,24);assert.equal(s.amenities.hotTub.available,false);assert.deepEqual(s.visit.notes,["Annan uppgift"]);
});
