import test from "node:test";
import assert from "node:assert/strict";
import {ramseleGeometryRoute159,ramseleGeometryReceipt159,verifyRamseleCurrent159,verifyRamselePhoto159,refreshRamseleGeometry159} from "../scripts/swedish-ramsele-pool-geometry159.mjs";
const id="ramsele-tempererade-bad",name="Ramsele tempererade bad",website="https://www.ramselecamping.net/",listing="https://www.husbilhusvagn.se/camping/ramsele-camping";
const archive=ramseleGeometryReceipt159.archive,stamp="2027-01-02T13:45:00.000Z",today="2027-01-02";
const page=(url,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const ownerHtml=page(website,"Ramsele Camping | Stugor och camping vid Faxälven","Bo naturnära vid Faxälven",'<p>Kyrkvägen 24</p><p>2tempererade pooler</p><img alt="Poolområdet på Ramsele Camping" src="/images/gallery-pool.webp">');
const listingHtml=page(listing,"Ramsele Camping | Husbil &amp; Husvagn","Ramsele Camping",'<p>Poolen är 25 x 8m och har en separat barnpool. Badleksaker.</p>');
const f=()=>({id,name,operator:"Ramsele Camping",municipalityCode:"2283",sections:[{id,name,website,address:"Kyrkvägen 24",environment:"outdoor",location:[63.535789,16.458149],pools:[{name:"Utomhusbassäng",kind:"lap"},{name:"Barnbassäng",kind:"leisure"}],sources:{facts:{url:website,checkedAt:stamp}},visit:{notes:["Annan uppgift"],links:[]}}]});
const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
test("historical Ramsele nominal length requires exact present identity, two-pool copy and the reviewed primary photograph",()=>{
 assert.equal(verifyRamseleCurrent159(ownerHtml,listingHtml),true);
 assert.throws(()=>verifyRamseleCurrent159(ownerHtml.replace("Kyrkvägen 24","Another road"),listingHtml));
 assert.throws(()=>verifyRamseleCurrent159(ownerHtml.replace("2tempererade","3tempererade"),listingHtml));
 assert.throws(()=>verifyRamseleCurrent159(ownerHtml.replace("<img ","<img hidden "),listingHtml));
 assert.throws(()=>verifyRamseleCurrent159(ownerHtml.replace("</main>","<p>Nybyggd pool.</p></main>"),listingHtml));
 assert.throws(()=>verifyRamseleCurrent159(ownerHtml,listingHtml.replace("25 x 8m","20 x 8m")));
 assert.throws(()=>verifyRamselePhoto159(new Uint8Array([0,1,2])));
});
test("nominal archived geometry is scoped to Ramsele outdoor camp, never overwriting independent current measurements",async()=>{
 const x=f(),s=x.sections[0];assert.equal(ramseleGeometryRoute159(x,s,today),archive);
 assert.equal(ramseleGeometryRoute159(x,{...s,address:"Another road"},today),undefined);
 assert.equal(ramseleGeometryRoute159(x,s,"2028-01-01"),undefined);
 s.pools[0].length=26;s.pools[0].width=9;s.sources.poolMeasurements={url:"https://other.invalid/new",checkedAt:stamp};
 const b=structuredClone(x);const fetcher=async()=>{throw Error("unexpected network read");};
 assert.equal(await refreshRamseleGeometry159([x],new Map(),fetcher,safe,stamp,today),false);assert.deepEqual(x,b);
});
test("changing current physical proof removes only this historical source, preserving child temperature and visitor notes",async()=>{
 const x=f(),s=x.sections[0];s.pools[0].length=25;s.sources.poolMeasurements={url:archive,checkedAt:stamp};
 s.pools[1].temperature=24;s.pools[1].temperatureSource={url:website,checkedAt:stamp};
 const later="2027-01-10T13:45:00.000Z";
 const fetcher=async u=>u===website?ownerHtml.replace("Kyrkvägen 24","Wrong address"):u===listing?listingHtml:new Uint8Array([0]);
 assert.equal(await refreshRamseleGeometry159([x],new Map([[id,structuredClone(s)]]),fetcher,safe,later,"2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);
 assert.equal(s.pools[1].temperature,24);assert.deepEqual(s.visit.notes,["Annan uppgift"]);
});
