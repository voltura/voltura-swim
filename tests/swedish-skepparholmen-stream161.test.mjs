import test from "node:test";
import assert from "node:assert/strict";
import {collectSkepparholmenBreakfastOffer,skepparholmenBreakfastOffer as url} from "../scripts/jan1-seasonal-admission.mjs";
import rules from "../data/admission-sources.json" with {type:"json"};
const r=rules["skepparholmen-nacka-spa"].find(x=>x.format==="jan1SkepparholmenBreakfast");
const card='<a href="'+url+'"><h2>Breakfast &amp; spa</h2></a>';
const page=body=>'<html><head><title>Dag- &amp; Kvällsspa – Skepparholmen Nacka</title></head><body><main>'+body+'</main></body></html>';
const streamed='<template id="B:3"></template><div hidden id="S:3">'+card+'</div><script>$RC("B:3","S:3")</script>';
const product='<title>Breakfast &amp; spa – Skepparholmen Nacka</title><link rel="canonical" href="'+url+'"><p>januari 2027</p><div><h1>Breakfast &amp; spa</h1><p>tre timmars ljuvlig avkoppling i vårt spa mellan kl. 09:00 och 12:00. Generös frukostbuffé. Vardagar kl. 07:00-10:00. Helger eller röda dagar kl. 08:00-11:00. Badrock, tofflor och handduk? Självklart ingår det. Pris: från 430kr per person.</p></div><p>Välj datum</p>';
const collect=(listing,html=product)=>collectSkepparholmenBreakfastOffer(r,async u=>u===url?html:page(listing),"2027-01-02");
test("Skepparholmen exact product listing can be in genuinely revealed Next.js stream, not hidden or orphaned content",async()=>{
 const expected=await collect(card);assert.match(expected.prices[0],/430 kr/);
 assert.deepEqual(await collect(streamed),expected);
 for(const bad of [streamed.replace('<script>$RC("B:3","S:3")</script>',''),streamed.replace('B:3","S:3','B:3","S:4'),streamed.replace('id="B:3"','id="B:4"'),streamed.replace('<a ','<a hidden '),streamed.replace('<h2>','<h2 hidden>'),streamed.replace('<a ','<a aria-hidden="true" '),streamed+card])await assert.rejects(collect(bad),/currently listed/);
 await assert.rejects(collect(streamed,product.replace('<h1>','<h1 hidden>')),/currently listed/);
 await assert.rejects(collect(streamed,product.replace("09:00 och 12:00","10:00 och 13:00")),/price scope/);
});
