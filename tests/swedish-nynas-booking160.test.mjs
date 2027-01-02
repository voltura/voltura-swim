import test from "node:test";
import assert from "node:assert/strict";
import {nynasRule160,isNynasRule160,nynasQuoteDate160,verifyNynasOwner160,parseNynasDatedQuote160,cachedNynas160} from "../scripts/swedish-nynas-booking160.mjs";
const id="nynas-havsbad-spa",today="2027-01-02",date="2027-01-12";
const ownerHtml='<html><head><title>Spa &amp; Bad | Nynäs Havsbad</title></head><body><main><p>Här finns en varm inomhuspool, lugn relaxavdelning.</p><a href="'+nynasRule160.url+'">Boka dagspa</a></main></body></html>';
const api=(price=500,d=date)=>[{itemNumber:"178971",seats:[{itemNumber:"178971",date:d+"T13:00:00",price}]}];
const visible=(price=500)=>"12 januari 2027 Reservation totalt: 0,00 SEK Inget har lagts till i varukorgen ännu... Pris från "+price+",00 SEK SOPPLUNCH OCH DAGSPA - vardagar Njut av en härlig stund vid vårt spa. Inled med sopplunch vid havet och njut sedan av våra bad och bastumiljöer. Soppa 13,00 Bad 13,30-16,30 11 jan- 14 april VÄLJ";
test("Nynäs exact public owner route and current season date",()=>{
 assert.ok(isNynasRule160(id,id,nynasRule160));assert.equal(isNynasRule160(id,"wrong",nynasRule160),false);
 assert.equal(verifyNynasOwner160(ownerHtml),true);
 assert.throws(()=>verifyNynasOwner160(ownerHtml.replace("Boka dagspa","Boka hotell")));
 assert.throws(()=>verifyNynasOwner160(ownerHtml.replace("<a href=","<a hidden href=")));
 assert.equal(nynasQuoteDate160(today),date);
 assert.equal(nynasQuoteDate160("2027-01-30"),"2027-02-04");
 assert.throws(()=>nynasQuoteDate160("2027-04-08"));
});
test("Nynäs exact dated API seat and visible SEK quote must agree without cart or a general entrance price",()=>{
 for(const amount of [500,550]){
   const p=parseNynasDatedQuote160(api(amount),visible(amount),date);
   assert.equal(p.prices[0],"Sopplunch och dagspa, "+date+", soppa 13.00 / bad 13.30–16.30: från "+amount+" kr");
   assert.match(p.terms[1],/inte priset för separat spaentré/);
 }
 assert.throws(()=>parseNynasDatedQuote160(api(550),visible(500),date));
 assert.throws(()=>parseNynasDatedQuote160(api(500,"2027-01-13"),visible(),date));
 assert.throws(()=>parseNynasDatedQuote160(api(),visible().replace("12 januari 2027","13 januari 2027"),date));
 assert.throws(()=>parseNynasDatedQuote160(api(),visible().replace("Soppa 13,00","Soppa 12,00"),date));
 assert.throws(()=>parseNynasDatedQuote160(api(),visible().replace("0,00 SEK Inget har lagts till i varukorgen ännu...","500,00 SEK Varukorg"),date));
 assert.throws(()=>parseNynasDatedQuote160([{itemNumber:"wrong",seats:api()[0].seats}],visible(),date));
 assert.throws(()=>parseNynasDatedQuote160([{itemNumber:"178971",seats:[...api()[0].seats,...api()[0].seats]}],visible(),date));
});
test("Nynäs bounded same-date quote reuse keeps original timestamp and expires after two hours",()=>{
 const checkedAt="2027-01-02T13:55:00.000Z",quote=parseNynasDatedQuote160(api(),visible(),date),offer={title:nynasRule160.title,url:nynasRule160.url,scope:nynasRule160.heading,checkedAt,...quote};
 assert.deepEqual(cachedNynas160(nynasRule160,offer,"2027-01-02T14:00:00Z",today),offer);
 assert.equal(cachedNynas160(nynasRule160,offer,"2027-01-02T15:55:00Z",today),undefined);
 assert.equal(cachedNynas160(nynasRule160,offer,"2027-01-02T13:54:00Z",today),undefined);
 assert.equal(cachedNynas160(nynasRule160,{...offer,prices:["Unscoped generic fee 500 kr"]},"2027-01-02T14:00:00Z",today),undefined);
 assert.equal(cachedNynas160(nynasRule160,{...offer,checkedAt:"2027-01-09T14:00:00Z"},"2027-01-09T14:01:00Z","2027-01-09"),undefined);
});
