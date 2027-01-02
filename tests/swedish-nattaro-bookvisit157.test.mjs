import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {nattaroRule157,isNattaroRule157,verifyNattaroLinks157,nattaroPrices157,cachedNattaro157} from "../scripts/swedish-nattaro-bookvisit157.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const venue="nattaro-stugby-bastu",prod="de8a4c1c-db6a-4515-965c-01bdc24d98a0",id="cdce2684-4f72-46e3-b2b8-e50b7a3d45cf";
const title=nattaroRule157.heading+" – Nåttarö Gård & Resort AB",day="2027-05-01",today="2027-01-02",heading=nattaroRule157.heading;
const owner="https://nattaro.se/aktiviteter/basta-pa-var-o/";
const html=(title,body,canonical="")=>'<html><head><title>'+title+'</title>'+canonical+'</head><body><main>'+body+'</main></body></html>';
const source=html("Basta på Nåttarö - Nåttarö - Det enkla livet",'<h1>Basta på Nåttarö</h1><p>Vår andra bastu ligger avskilt vid stugbyn med anslutning till havet och möjlighet att bada.</p><p>Bastun i stugbyn kan bokas direkt via hemsidan.</p><a href="https://online.bookvisit.com/our-extras/list?channelId='+id+'">Boka här</a>','<link rel="canonical" href="'+owner+'">');
const description="Nyckeln hämtar ni på expeditionen i god tid innan er bastutid. Från 2027 väljer ni om ni är 1-5 personer eller 6-10 personer.";
const catalogue=html("Bastu – Nåttarö Gård & Resort AB",'<a href="/extras/'+prod+'?channelid='+id+'"><h2>'+heading+'</h2><p>'+description+'</p></a>');
const product=html(title,'<div><h1>'+heading+'</h1><p>'+description+'</p></div>');
const alternative=(name,price)=>({ageGroupInfo:{name,type:"OwnDefined",minAge:null,maxAge:null},price,originalPrice:price,isDiscounted:false,maxUnits:1});
const api={currency:"SEK",extraPriceSearchResults:[{addOnId:prod,standaloneAddOnBookableAlternatives:{addOnId:prod,available:true,hasTimeSlots:false,priceWillBeOverwrittenByExternalSystem:false,isUnitPrice:false,priceFrom:500,dayAlternatives:[{date:day+"T00:00:00Z",alternatives:[alternative("1-5 personer",500),alternative("6-10 personer",800)]}]}}]};
const data={title,heading,date:day,selected:true,rows:["6-10 personer 800 SEK styck Välj antal","1-5 personer 500 SEK styck Välj antal"]};
test("exact owner-linked stugby product only, no adjacent servicehouse or hidden cards",()=>{
 verifyNattaroLinks157(source,catalogue,product);
 assert.deepEqual(rules[venue],[nattaroRule157]);assert.ok(isNattaroRule157(venue,venue,nattaroRule157));
 for(const [a,b,c] of [
  [source.replace("Bastun i stugbyn","Bastun i servicehuset"),catalogue,product],
  [source,catalogue.replace("<a href=","<a hidden href="),product],
  [source,catalogue.replace(heading,"Servicehus-bastu"),product],
  [source,catalogue.replace(prod,"not-same"),product],
  [source,catalogue,product.replace("<h1>","<h1 aria-hidden=true>")],
  [source,catalogue,product.replace("Från 2027","Från 2026")]
 ])assert.throws(()=>verifyNattaroLinks157(a,b,c),/Changed/);
});
test("date-specific price requires both public DOM and exact inventory class",()=>{
 const valid=nattaroPrices157(api,data);
 assert.deepEqual(valid.prices,[day+" kl. 13.00–14.30, 1-5 personer: 500 kr",day+" kl. 13.00–14.30, 6-10 personer: 800 kr"]);
 assert.ok(valid.terms[1].includes("inte priset för den separata bastun"));
 for(const mut of [x=>x.currency="EUR",x=>x.extraPriceSearchResults[0].addOnId="different",x=>x.extraPriceSearchResults.push(x.extraPriceSearchResults[0]),x=>x.extraPriceSearchResults[0].standaloneAddOnBookableAlternatives.available=false,x=>x.extraPriceSearchResults[0].standaloneAddOnBookableAlternatives.dayAlternatives[0].date="2027-05-02T00:00:00Z",x=>x.extraPriceSearchResults[0].standaloneAddOnBookableAlternatives.dayAlternatives[0].alternatives[0].maxUnits=5,x=>x.extraPriceSearchResults[0].standaloneAddOnBookableAlternatives.dayAlternatives[0].alternatives[0].ageGroupInfo.name="Barn",x=>x.extraPriceSearchResults[0].standaloneAddOnBookableAlternatives.dayAlternatives[0].alternatives[0].isDiscounted=true]){
  const n=structuredClone(api);mut(n);assert.throws(()=>nattaroPrices157(n,data));
 }
 for(const changed of [{...data,date:"2027-06-01"},{...data,selected:false},{...data,heading:"Servicehus-bastu"},{...data,rows:["1-5 personer 600 SEK styck Välj antal",data.rows[0]]},{...data,rows:[data.rows[0],data.rows[0]]}])assert.throws(()=>nattaroPrices157(api,changed));
});
test("bounded reuse keeps original timestamp and fails closed on wrong venue or period",async()=>{
 const p={...nattaroPrices157(api,data),scope:heading,url:nattaroRule157.url,title:nattaroRule157.title,checkedAt:today+"T13:00:00Z"};
 assert.deepEqual(cachedNattaro157(nattaroRule157,p,today+"T14:00:00Z",today),p);
 assert.equal(cachedNattaro157(nattaroRule157,p,today+"T15:00:01Z",today),undefined);
 assert.equal(cachedNattaro157(nattaroRule157,{...p,prices:["1-5 personer: 500 kr",p.prices[1]]},today+"T14:00:00Z",today),undefined);
 assert.equal(cachedNattaro157(nattaroRule157,p,"2027-02-01T14:00:00Z","2027-02-01"),undefined);
 const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 for(const [fId,sId,date] of [[venue,"nattaro-servicehus-bastu",today],["wrong",venue,today],[venue,venue,"2026-12-31"],[venue,venue,"2027-02-01"]]){
  const s={id:sId};await refreshAdmission([{id:fId,name:fId,sections:[s]}],{[sId]:[nattaroRule157]},new Map(),assert.fail,safe,date+"T12:00:00Z",date);assert.equal(s.admission,undefined);
 }
 const s={id:venue};await refreshAdmission([{id:venue,name:venue,sections:[s]}],{[venue]:[nattaroRule157]},new Map([[venue,{admission:[p]}]]),assert.fail,safe,today+"T14:00:00Z",today);
 assert.deepEqual(s.admission,[p]);
});
