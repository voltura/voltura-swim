import test from "node:test";
import assert from "node:assert/strict";
import {vittangiGeometryRoute161,vittangiGeometryReceipt161,verifyVittangiCurrent161,verifyVittangiPhoto161,refreshVittangiGeometry161} from "../scripts/swedish-vittangi-pool-geometry161.mjs";
const id="vittangi-simhall",name="Vittangi simhall",website="https://kiruna.se/uppleva--gora/idrott-motion-och-friluftsliv/simhallar/vittangi-simhall.html";
const archive=vittangiGeometryReceipt161.archive,stamp="2027-01-02T14:38:00.000Z",today="2027-01-02";
const page=(url,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const ownerHtml=page(website,"Vittangi simhall - Kiruna kommun","Vittangi simhall",'<p>Välkommen till simhallen i Vittangi</p><p>Öppettider Vittangi simhall</p><img alt="Vittangi simhall" src="/images/200.22bd3f5d17597b58e4e31c/1604827125119/Vittangi%20simhall%20.png">');
const articleHtml=page(archive,"Eleverna får ingen simundervisning | Sveriges Radio","Eleverna får ingen simundervisning",'<p>skolchefen i Kiruna, Peter Nordmark</p><p>Den tanke som finns är att Kirunas skolelever ska bussas till just Svappavaara och Vittangi. Där finns bassänger som är 12,5 meter.</p>');
const f=()=>({id,name,operator:"Kiruna kommun",municipalityCode:"2584",sections:[{id,name,website,address:"Kirunavägen 22",environment:"indoor",location:[67.677583,21.638706],pools:[{name:"Simbassängen",kind:"lap"}],sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[]}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
test("Vittangi exact nominal 12.5m requires current municipal image and exact historical named pool statement",()=>{
 assert.equal(verifyVittangiCurrent161(ownerHtml,articleHtml),true);
 assert.throws(()=>verifyVittangiCurrent161(ownerHtml.replace("<img ","<img hidden "),articleHtml));
 assert.throws(()=>verifyVittangiCurrent161(ownerHtml.replace("</main>","<p>Nybyggd pool.</p></main>"),articleHtml));
 assert.throws(()=>verifyVittangiCurrent161(ownerHtml,articleHtml.replace("12,5 meter","16,5 meter")));
 assert.throws(()=>verifyVittangiCurrent161(ownerHtml,articleHtml.replace("Svappavaara och Vittangi","Svappavaara")));
 assert.throws(()=>verifyVittangiPhoto161(new Uint8Array([0,1,2])));
});
test("Vittangi length source never overwrites newer independent measurement or applies to Svappavaara",async()=>{
 const x=f(),s=x.sections[0];assert.equal(vittangiGeometryRoute161(x,s,today),archive);
 assert.equal(vittangiGeometryRoute161(x,{...s,address:"Annan fastighet"},today),undefined);
 assert.equal(vittangiGeometryRoute161({...x,id:"svappavaara-simhall"},s,today),undefined);
 assert.equal(vittangiGeometryRoute161(x,s,"2028-01-01"),undefined);
 s.pools[0].length=13;s.pools[0].width=7;s.sources.poolMeasurements={url:"https://other.invalid/new",checkedAt:stamp};
 const b=structuredClone(x);
 assert.equal(await refreshVittangiGeometry161([x],new Map(),async()=>assert.fail("no source read"),safe,stamp,today),false);assert.deepEqual(x,b);
});
test("changed present pool photo retracts only own old fact, preserving independent water and visitor evidence",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=12.5;s.sources.poolMeasurements={url:archive,checkedAt:stamp};s.pools[0].temperature=24;s.amenities={hotTub:{available:false}};
 const fetcher=async u=>u===website?ownerHtml.replace("Vittangi%20simhall%20.png","Other.png"):u===archive?articleHtml:new Uint8Array([0]);
 assert.equal(await refreshVittangiGeometry161([x],new Map([[id,structuredClone(s)]]),fetcher,safe,"2027-01-10T14:30:00Z","2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);assert.equal(s.pools[0].temperature,24);assert.equal(s.amenities.hotTub.available,false);assert.deepEqual(s.visit.notes,["Annan uppgift"]);
});
