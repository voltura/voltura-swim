import test from "node:test";
import assert from "node:assert/strict";
import {parkenGeometryRoute161,parkenGeometryReceipt161,verifyParkenCurrent161,verifyParkenImages161,refreshParkenGeometry161} from "../scripts/swedish-parken-pool-geometry161.mjs";
const id="parkenbadet",name="Parkenbadet",website="https://parkenzoo.se/att-gora/parkenbadet/",map="https://parkenzoo.se/infor-besoket/karta/",listing="https://www.slimmekids.be/uitjes/parken-zoo-eskilstuna";
const archive=parkenGeometryReceipt161.archived,stamp="2027-01-02T14:29:00.000Z",today="2027-01-02";
const page=(url,title,h,body,more="")=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'">'+more+'</head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const ownerHtml=page(website,"Parkenbadet – Parken Zoo","Parkenbadet",'<p>Parkenbadet är stängt för säsongen.</p>','<style>.title-background { background-image: url( https://parkenzoo.se/app/uploads/parkenbadet.png ); }</style>');
const mapHtml=page(map,"Karta – Parken Zoo","KARTA",'<p>Här hittar du en karta över hela vår park!</p><img src="https://parkenzoo.se/app/uploads/parkkarta-306x121cm-uppdaterad-945x374.png">');
const listingHtml=page(listing,"Parken Zoo Eskilstuna: dierentuin en pretpark | Dagje uit","Parken Zoo Eskilstuna: dierentuin en pretpark",'<p>Ja, Parkenbadet: een bassin van 50 meter, een kleiner bad en een plonsbad voor kleuters.</p>');
const f=()=>({id,name,operator:"Parken Zoo",municipalityCode:"0484",sections:[{id,name,website,address:"Flackstavägen 13B",environment:"outdoor",location:[59.3728164,16.4800555],pools:[{name:"Tempererad simbassäng",kind:"lap"},{name:"Familje- och barnbassänger",kind:"leisure",quantity:2}],sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[]}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
test("Parkenbadet nominal 50m requires exact current footprint, corroborating pool list and reviewed imagery",()=>{
 assert.equal(verifyParkenCurrent161(ownerHtml,mapHtml,listingHtml),true);
 assert.equal(verifyParkenCurrent161(ownerHtml.replace("stängt för säsongen","öppet för säsongen"),mapHtml,listingHtml),true);
 assert.throws(()=>verifyParkenCurrent161(ownerHtml.replace("parkenbadet.png","other.png"),mapHtml,listingHtml));
 assert.throws(()=>verifyParkenCurrent161(ownerHtml.replace("</main>","<p>Nybyggd pool.</p></main>"),mapHtml,listingHtml));
 assert.throws(()=>verifyParkenCurrent161(ownerHtml,mapHtml.replace("<img ","<img hidden "),listingHtml));
 assert.throws(()=>verifyParkenCurrent161(ownerHtml,mapHtml,listingHtml.replace("50 meter","25 meter")));
 assert.throws(()=>verifyParkenImages161(new Uint8Array([0,1,2]),new Uint8Array([3,4,5])));
});
test("Parkenbadet documented nominal length never overwrites newer independent measurement or changes adjacent facility",async()=>{
 const x=f(),s=x.sections[0];assert.equal(parkenGeometryRoute161(x,s,today),archive);
 assert.equal(parkenGeometryRoute161(x,{...s,address:"Annan fastighet"},today),undefined);
 assert.equal(parkenGeometryRoute161(x,s,"2028-01-01"),undefined);
 s.pools[0].length=49;s.pools[0].width=20;s.sources.poolMeasurements={url:"https://other.invalid/new",checkedAt:stamp};
 const b=structuredClone(x);
 assert.equal(await refreshParkenGeometry161([x],new Map(),async()=>assert.fail("no source read"),safe,stamp,today),false);assert.deepEqual(x,b);
});
test("changed footprint retracts only own old fact, preserving other information",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=50;s.sources.poolMeasurements={url:archive,checkedAt:stamp};s.pools[1].temperature=24;
 const fetcher=async u=>u===website?ownerHtml.replace("parkenbadet.png","other.png"):u===map?mapHtml:u===listing?listingHtml:new Uint8Array([0]);
 assert.equal(await refreshParkenGeometry161([x],new Map([[id,structuredClone(s)]]),fetcher,safe,"2027-01-10T14:30:00Z","2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);assert.equal(s.pools[1].temperature,24);assert.deepEqual(s.visit.notes,["Annan uppgift"]);
});
