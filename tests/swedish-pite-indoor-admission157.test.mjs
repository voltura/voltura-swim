import test from "node:test";
import assert from "node:assert/strict";
import {refreshAdmission} from "../scripts/admission.mjs";
import {isPiteIndoorRule157,piteIndoorRule157,verifyPiteIndoorChild157,verifyPiteBadaBo157,collectPiteIndoor157} from "../scripts/swedish-pite-indoor-admission157.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const id="pite-havsbad",pool=piteIndoorRule157.url,offers="https://pitehavsbad.se/erbjudanden/";
const packageLink="https://bokning.pitehavsbad.se/v2/widget/WidgetNewWindowStart?channelId=e4fce333-fc88-4dee-a99e-eed09dd7a45f&culture=sv-SE&packageId=a15a4b0c-2de9-4d2a-a119-5162704ec1a4";
const html=(u,t,body)=>'<html><head><title>'+t+'</title><link rel="canonical" href="'+u+'"></head><body><main>'+body+'</main></body></html>';
const row='<li><span class="elementor-price-list-title">Barn (0-3 år)</span><span class="elementor-price-list-price">Gratis</span></li>';
const bath=html(pool,"Äventyrsbadet på Pite Havsbad – Lek & bad för hela familjen",'<h1>Äventyrsbadet för hela familjen</h1><section class="elementor-hidden-desktop elementor-hidden-tablet elementor-hidden-mobile"><ul class="elementor-price-list">'+row+'</ul></section><section data-id="a5709dc"><div class="elementor-widget-price-list" data-id="65447eb"><ul class="elementor-price-list">'+row+'</ul></div></section>');
const offer=html(offers,"Erbjudanden - Pite Havsbad",'<div class="elementor-widget-wrap"><h2>Bada &amp; Bo</h2><p>I boendepaketet ingår hotell en natt inkl. frukost och entré till Äventyrsbadet.</p><a href="'+packageLink+'">Boka nu</a></div>');
test("Pite indoor waiver reads the exact current visible child row and ignores hidden variants",()=>{
 assert.ok(isPiteIndoorRule157(id,id,piteIndoorRule157));assert.deepEqual(rules[id].at(-1),piteIndoorRule157);
 verifyPiteIndoorChild157(bath);
 for(const changed of [bath.replace('data-id="a5709dc"','data-id="a5709dc" hidden'),bath.replace('data-id="65447eb"','data-id="65447eb" aria-hidden="true"'),bath.replace(row+'</ul></div>',row.replace("Gratis","50 kr")+'</ul></div>'),bath.replace("elementor-hidden-desktop elementor-hidden-tablet elementor-hidden-mobile",""),bath.replace('data-id="a5709dc"','data-id="different"')]){
  assert.throws(()=>verifyPiteIndoorChild157(changed),/Changed/);
 }
 assert.throws(()=>verifyPiteIndoorChild157(bath.replace('href="'+pool+'"','href="https://other.invalid"')),/Changed/);
});
test("Pite Bada & Bo must be the exact visible named package and direct operator booking link",()=>{
 verifyPiteBadaBo157(offer);
 for(const changed of [offer.replace("Bada &amp; Bo","Different"),offer.replace('href="'+packageLink+'"','href="https://other.invalid"'),offer.replace("<p>","<p hidden>"),offer.replace("entré till Äventyrsbadet","entré till spa"),offer.replace("<a href=","<a aria-hidden=true href=")]){
  assert.throws(()=>verifyPiteBadaBo157(changed),/Changed/);
 }
});
test("Pite indoor admission never transfers to adjacent outdoor pool, other venue, or expired period",async()=>{
 const reads=[];const read=async u=>{reads.push(u);if(u===pool)return bath;if(u===offers)return offer;assert.fail("Unexpected source");};
 const today="2027-01-02",stamp=today+"T13:30:00Z";const out=await collectPiteIndoor157(piteIndoorRule157,read,today);
 assert.deepEqual(reads,[pool,offers]);assert.deepEqual(out.prices,["Barn 0–3 år: fri entré","Boendepaket Bada & Bo: entré till Äventyrsbadet ingår"]);
 assert.ok(out.terms[2].includes("inte den separata utomhuspoolen"));
 const safe=async(_,fn)=>{try{return await fn()}catch{return undefined;}};
 for(const [fId,sId,date] of [[id,"pite-havsbad-utomhuspool",today],["wrong",id,today],[id,id,"2026-12-31"],[id,id,"2027-03-01"]]){
  const s={id:sId};await refreshAdmission([{id:fId,name:fId,sections:[s]}],{[sId]:[piteIndoorRule157]},new Map(),assert.fail,safe,date+"T12:00:00Z",date);assert.equal(s.admission,undefined);
 }
 const s={id};await refreshAdmission([{id,name:id,sections:[s]}],{[id]:[piteIndoorRule157]},new Map(),read,safe,stamp,today);
 assert.deepEqual(s.admission[0].prices,out.prices);
});
