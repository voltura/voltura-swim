import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { bookedSpaVenuesForRefresh,parseBookedSpaHours } from "../scripts/iceland-booked-spa-hours.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { hoursFor,publicHoursFor,plannedSwimWindows } from "../src/availability.ts";
const catalogue=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const [mei,laugar]=bookedSpaVenuesForRefresh();
const now=new Date("2026-12-31T16:07:00Z");
const fixture=r=>structuredClone(catalogue.facilities.find(f=>f.id==="is-"+r.slug));
const source=r=>({url:r.url,checkedAt:now.toISOString()});
const shell=(url,title,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+url+'"></head><body>'+body+'</body></html>';
// Authored minimal markup rather than downloading a raw source artifact.
const meiHtml=shell(mei.url,"Booksauna Iceland – MEISAUNA AKUREYRI",'<main><p>Slaka á í fljótandi saunum okkar við hliðuna á Menningarhúsinu Hofi á Akureyri</p><h2>BÓKAÐU GUFUBAÐ HÉR</h2><p>Við mælum með að mæta nokkrum mínútum áður en bókaður tími hefst til að hafa nægan tíma til að leggja, skrá sig inn og undirbúa heimsóknina.</p></main><footer><div><p>Opnunartími</p><p>Alla daga 06:45-22:00</p></div></footer>');
const english=shell(mei.extraUrl,"Staðsetning – Booksauna Iceland",'<main><p>Nestled beside Hof Cultural Center, MeiSauna offers a unique waterfront setting in the heart of Akureyri. The location provides stunning views across the fjord while remaining easily accessible from the city\'s main attractions, restaurants, and cultural landmarks.</p></main><footer><div><p>Opening Hours</p><p>Everyday 06:45-22:00</p></div></footer>');
const laugarHtml=shell(laugar.url,"The spa | Laugar Spa",'<main><section id="hagnytt"><dl><div><dt>Age</dt><dd>The spa is for guests 18 and over.</dd></div><div><dt>Booking</dt><dd>Book online in advance, up to 90 days ahead.</dd></div><div><dt>Opening hours</dt><dd><span>Mon–Fri 06:00–22:30</span><span>Sat–Sun 08:00–22:00</span></dd></div></dl></section></main><footer><address><span>Sundlaugavegur 30a</span><span>105 Reykjavík</span></address></footer>');
function verify(r,s,date="2027-01-05"){
  assert.equal(s.reservationOnly,true);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.deepEqual(hoursFor(s,s.hours[0],date,"is"),r===mei?[{start:405,end:1320}]:[{start:360,end:1350}]);
  assert.equal(hoursFor(s,s.hours[1],date,"is"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-01","is"),null);
  assert.ok([null,0].includes(publicHoursFor(s,s.hours[0],date)?.length??null));
  assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date,minute:800,duration:20}),[]);
}
test("booked Iceland spas expose operating hours but not guessed entry slots",()=>{
  for(const [r,html,extra] of [[mei,meiHtml,english],[laugar,laugarHtml,undefined]]){
    const f=fixture(r),s=f.sections[0];
    assert.ok(r.destination(f,s));assert.ok(r.owns(s,source(r)));
    const parsed=parseBookedSpaHours(html,source(r),r.slug,extra);
    const fresh={...s,...parsed,sources:{...s.sources,hours:source(r)}};
    verify(r,fresh);assert.ok(r.owns(fresh,source(r)));
    assert.equal(icelandPools.find(x=>x.id===f.id).url,r.url);
    const next={url:r.url,checkedAt:"2027-01-02T10:00:00Z"};
    assert.ok(r.owns(fresh,next));assert.equal(r.parse(html,next,r.slug,extra).hours[0].validTo,"2027-02-02");
  }
});
test("reject altered hours, hidden evidence or access terms, and independent closures",()=>{
  for(const changed of [meiHtml.replace("06:45","06:30"),meiHtml.replace("<p>Opnunartími","<p hidden>Opnunartími"),meiHtml.replace("á Akureyri","í Reykjavík")])
    assert.throws(()=>mei.parse(changed,source(mei),mei.slug,english));
  assert.throws(()=>mei.parse(meiHtml,source(mei),mei.slug,english.replace("22:00","21:00")));
  for(const changed of [laugarHtml.replace("22:30","22:00"),laugarHtml.replace("18 and over","16 and over"),laugarHtml.replace("Book online in advance","Walk in"),laugarHtml.replace("<address>","<address hidden>"),laugarHtml.replace("Sundlaugavegur 30a","Sundlaugavegur 31")])
    assert.throws(()=>laugar.parse(changed,source(laugar),laugar.slug));
  for(const r of [mei,laugar]){
    const f=fixture(r),s=f.sections[0];s.reservationOnly=false;assert.equal(r.destination(f,s),false);assert.equal(r.owns(s,source(r)),false);
    const actual=fixture(r).sections[0];actual.exceptions.push({from:"2027-01-01",to:"2027-01-01",kind:"entry",intervals:[]});assert.equal(r.owns(actual,source(r)),false);
  }
});
test("live official sources and registered collector", {skip:process.env.IS_BOOKED_SPA_LIVE!=="1"},async()=>{
  const snapshot={...catalogue,facilities:[fixture(mei),fixture(laugar)]};
  const realNow=new Date();const result=await refreshNordicCatalogue(snapshot,{now:realNow,report:()=>{},canStartSource:()=>true});
  for(const f of result.facilities){const r=f.id==="is-"+mei.slug?mei:laugar,s=f.sections[0];assert.equal(s.sources.hours.checkedAt,realNow.toISOString());verify(r,s);assert.ok(r.owns(s,{url:r.url,checkedAt:realNow.toISOString()}));}
  const health=await collectionHealth(result,realNow);
  assert.equal(health.queue.filter(x=>x.field==="hours"&&x.action==="missing-programme").length,0);
  assert.equal(health.queue.filter(x=>x.field==="hours"&&x.action==="verify-public-booking"&&x.mode==="scheduled").length,2);
});
