import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {arabadetRule155,isArabadetRule155,verifyArabadetOwner155,verifyArabadetMunicipal155,parseArabadetLocation155,collectArabadetAdmission155} from "../scripts/swedish-arabadet-admission155.mjs";
import {refreshAdmission} from "../scripts/admission.mjs";
const id="arabadet-lima",today="2027-01-02",stamp=today+"T12:30:00Z";
const owner="https://www.limaskog.com/arabadet-2/",municipal="https://malung-salen.se/kultur-och-fritid/badplatser",endpoint="https://www.tallyweb.dk/api/v1/locations/arobadet";
const html=(u,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+body+'</main></body></html>';
const own=html(owner,"Äråbadet – Lima Besparingsskog",'<h1>Äråbadet, Bad & Ställplatser</h1><p>Badet stänger 1 september, men våra ställplatser är självklart öppna året runt.</p><a href="https://www.tallyweb.dk/arobadet/home">Bokning och incheckning</a>');
const town=html(municipal,"Badplatser | Malung-Sälen","<h3>Äråbadet i Limedsforsen</h3><p>Öppet: Alla dagar 10-20</p><p>Utomhusbassäng + barnpool, å med sandbotten</p><p>Kontakt: Lima Besparingsskog, 0280-550 80.</p>");
function location(){return {id:131,url:"arobadet",name:"Äråbadet/Jernbergsmuseum",city:"Lima",country:"Sweden",currency:"SEK",address:"Kyrkbyn 106",vat_number:"884400-1910",texts:{"5":{terms:"Här betalar du din avgift för din husbilsvistelse eller laddning av el.\n\nFör Äråbadet: Duschning sker i huvudbyggnaden vid badet.\nBadet är öppet kl.10-20 alla dagar och är kostnadsfritt.\n\nFör Sixten Jernbergsmuseum: Använd din kod."}}};}
test("Äråbadet exact operator links and municipality scope",()=>{
 assert.deepEqual(rules[id],[arabadetRule155]);assert.ok(isArabadetRule155(id,id,arabadetRule155));assert.equal(isArabadetRule155("other",id,arabadetRule155),false);
 verifyArabadetOwner155(own);verifyArabadetMunicipal155(town);
 assert.throws(()=>verifyArabadetOwner155(own.replace("<a ","<a hidden ")),/Changed/);
 assert.throws(()=>verifyArabadetOwner155(own.replace("/arobadet/home","/wrong/home")),/Changed/);
 assert.throws(()=>verifyArabadetMunicipal155(town.replace("Utomhusbassäng + barnpool","Naturbad")),/Changed/);
});
test("official free admission is restricted to the bath rather than motorhome pitch or other property",()=>{
 const a=location(),v=parseArabadetLocation155(a);assert.deepEqual(v.prices,["Fri entré till Äråbadet"]);assert.equal(v.terms.length,3);assert.ok(v.terms[0].includes("inte avgiften för husbilsplats"));
 assert.throws(()=>parseArabadetLocation155({...a,id:132}),/Wrong/);
 assert.throws(()=>parseArabadetLocation155({...a,texts:{"3":a.texts["5"]}}),/Unexpected/);
 for(const replacement of ["kostar 50 kr.","är inte kostnadsfritt.","<s>är kostnadsfritt.</s>"]){const changed=location();changed.texts["5"].terms=changed.texts["5"].terms.replace("är kostnadsfritt.",replacement);assert.throws(()=>parseArabadetLocation155(changed),/Changed|Unexpected/);}
 const moved=location();moved.texts["5"].terms=moved.texts["5"].terms.replace("För Äråbadet:","För annan anläggning:");assert.throws(()=>parseArabadetLocation155(moved),/Changed/);
});
test("native public endpoint only, current scope and period",async()=>{
 const reads=[];const read=async(u,format)=>{reads.push([u,format]);if(u===owner)return own;if(u===municipal)return town;if(u===endpoint&&format==="json")return location();assert.fail("Unexpected source");};
 const res=await collectArabadetAdmission155(arabadetRule155,read,today);assert.equal(res.prices.length,1);assert.deepEqual(reads,[[owner,undefined],[municipal,undefined],[endpoint,"json"]]);
 const trySource=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 for(const [fId,date] of [[id,"2026-12-31"],[id,"2027-06-01"],["wrong",today]]){const s={id};await refreshAdmission([{id:fId,name:fId,sections:[s]}],rules,new Map(),assert.fail,trySource,date+"T12:00:00Z",date);assert.equal(s.admission,undefined);}
 const current={id};await refreshAdmission([{id,name:id,sections:[current]}],rules,new Map(),read,trySource,stamp,today);assert.deepEqual(current.admission[0].prices,res.prices);
 const s={id},prior={id,admission:[{url:arabadetRule155.url,title:arabadetRule155.title,checkedAt:stamp,prices:res.prices,terms:res.terms}]};
 await refreshAdmission([{id,name:id,sections:[s]}],rules,new Map([[id,prior]]),async()=>{throw Error("unavailable");},trySource,stamp,today);assert.equal(s.admission,undefined);
});
