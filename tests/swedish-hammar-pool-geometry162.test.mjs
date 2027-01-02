import test from "node:test";
import assert from "node:assert/strict";
import {hammarGeometryRoute162,hammarGeometryReceipt162,verifyHammarCurrent162,refreshHammarGeometry162} from "../scripts/swedish-hammar-pool-geometry162.mjs";
const id="hammarhallens-simhall",name="Hammarhallens simhall",website="https://webb.nordmaling.se/aktiv/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/hammarhallen-sim--och-sporthall";
const catalogue="https://tam-arkiv.se/kunskap/facklig-historia/organisation-fsuh/";
const listing=hammarGeometryReceipt162.listing,stamp="2027-01-02T14:43:00.000Z",today="2027-01-02";
const page=(url,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const ownerHtml=page(website.replace("webb.","www."),"Hammarhallen, sim- och sporthall | Nordmalings kommun","Hammarhallen, sim- och sporthall",'<p>Hammarhallen är en idrotts- och simanläggning belägen i centrala Nordmaling - nära Artediskolan, Kyrkovallens skola, Levarskolan samt Nordmalings bibliotek.</p><p>För dig med funktionshinder finns en lyftstol som hjälper dig ner i bassängen på den grunda delen.</p>');
const listingHtml=page(listing,"Hammarhallen på Allabadplatser.se","Hammarhallen",'<p>Badplats Hammarhallen ligger i Nordmaling i Västerbottens län. Hammarhallen är ett kommunalt badhus med 25 meters motionsbassäng.</p>');
const catalogueHtml=page(catalogue,"FSUH - TAM-Arkiv","FSUH — Föreningen för svensk undervisningshistoria",'<a href="https://tam-arkiv.se/document/asu-144-en-skolkavalkad-1979/">ÅSU 144. En skolkavalkad (1979)</a>');
const f=()=>({id,name,operator:"Nordmalings kommun",municipalityCode:"2401",sections:[{id,name,website,address:"Kungsvägen 29",environment:"indoor",location:[63.568166,19.504591],pools:[{name:"Simbassäng",kind:"lap"}],sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[]}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
test("Hammarhallen named current 25m corroboration requires exact municipal school campus and original publication catalogue",()=>{
 assert.equal(verifyHammarCurrent162(ownerHtml,listingHtml,catalogueHtml),true);
 assert.throws(()=>verifyHammarCurrent162(ownerHtml.replace("Artediskolan","Annan skola"),listingHtml,catalogueHtml));
 assert.throws(()=>verifyHammarCurrent162(ownerHtml.replace("</main>","<p>Nybyggd pool.</p></main>"),listingHtml,catalogueHtml));
 assert.throws(()=>verifyHammarCurrent162(ownerHtml,listingHtml.replace("25 meters","16 meters"),catalogueHtml));
 assert.throws(()=>verifyHammarCurrent162(ownerHtml,listingHtml.replace("<p>","<p hidden>"),catalogueHtml));
 assert.throws(()=>verifyHammarCurrent162(ownerHtml,listingHtml,catalogueHtml.replace("1979","1980")));
});
test("nominal 25m is attached only to Hammarhallen Nordmaling, never overwriting independent measurements",async()=>{
 const x=f(),s=x.sections[0];assert.equal(hammarGeometryRoute162(x,s,today),listing);
 assert.equal(hammarGeometryRoute162(x,{...s,address:"Annan fastighet"},today),undefined);
 assert.equal(hammarGeometryRoute162(x,s,"2028-01-01"),undefined);
 s.pools[0].length=24;s.pools[0].width=13;s.sources.poolMeasurements={url:"https://other.invalid/new",checkedAt:stamp};
 const b=structuredClone(x);
 assert.equal(await refreshHammarGeometry162([x],new Map(),async()=>assert.fail("no source read"),safe,stamp,today),false);assert.deepEqual(x,b);
});
test("changed current named length retracts only own old fact, preserving independent water and visitor evidence",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=25;s.sources.poolMeasurements={url:listing,checkedAt:stamp};s.pools[0].temperature=24;s.amenities={hotTub:{available:false}};
 const fetcher=async u=>u===website?ownerHtml:u===listing?listingHtml.replace("25 meters","20 meters"):catalogueHtml;
 assert.equal(await refreshHammarGeometry162([x],new Map([[id,structuredClone(s)]]),fetcher,safe,"2027-01-10T14:30:00Z","2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);assert.equal(s.pools[0].temperature,24);assert.equal(s.amenities.hotTub.available,false);assert.deepEqual(s.visit.notes,["Annan uppgift"]);
});
