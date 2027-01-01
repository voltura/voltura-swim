import test from "node:test";
import assert from "node:assert/strict";
import ax from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import is from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { adlonId,adlonUrl,adlonTicket,adlonGuestRoute,ownsAdlonGuestHours,parseAdlonGuestHours } from "../scripts/aland-adlon-guest-hours.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import {migrateHiltonSpaOperator,hiltonCurrentUrl,hiltonTransitionAt} from "../scripts/iceland-hilton-transition.mjs";
import { hoursFor,publicHoursFor,plannedSwimWindows } from "../src/availability.ts";
const now=new Date("2026-12-31T16:29:00Z");
const getAdlon=()=>structuredClone(ax.facilities.find(f=>f.id===adlonId));
const hiltonId="is-hilton-reykjavik-spa";
const getHilton=()=>structuredClone(is.facilities.find(f=>f.id===hiltonId));
const source={url:adlonUrl,checkedAt:now.toISOString()};
test("Adlon guest programme is an independently scoped route; its expanded tariff is exact and guarded",()=>{
 const f=getAdlon(),[s]=f.sections,r=nordicRoute("ax",f,now);
 assert.ok(r.adlon);assert.equal(r.url,adlonUrl);assert.ok(ownsAdlonGuestHours(s,source));
 assert.throws(()=>parseAdlonGuestHours("<main>Open</main>","<main>Hotel</main>",source));
 assert.ok(!adlonGuestRoute({...f,name:"Other"},now).adlon);
 const c=structuredClone(s);assert.equal(recordNordicTicket(c,adlonTicket,source,true),true);
 assert.equal(c.admission[0].prices[2],"Grupper från 10 personer: 100 € per grupp, 1,5 timmes bastutid");
 c.admission[0].prices=["Independent offer"];assert.equal(recordNordicTicket(c,adlonTicket,source,true),false);
 s.exceptions.push({from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[]});assert.equal(ownsAdlonGuestHours(s,source),false);
});
test("Hilton reviewed admission preserves distinct public, hotel and member categories; refreshment fact is separate",()=>{
 const f=getHilton(),[s]=f.sections,plans=nordicReviewedArticles("is",f,now.toISOString(),true);
 const ticket=plans.find(p=>p.url.endsWith("/heilsulind")).rules.find(r=>r.offer);
 const visitor=plans.find(p=>p.url.endsWith("/en/spa")).rules.find(r=>r.amenities?.cafe);
 assert.ok(ticket.previous);assert.ok(visitor);
 const c=structuredClone(s);c.admission=[structuredClone(ticket.previous)];
 assert.equal(recordNordicTicket(c,ticket,{url:ticket.url,checkedAt:now.toISOString()},true),true);
 assert.deepEqual(c.admission[0].prices,["Stakur aðgangur 6.900 kr.","Hótelgestir 4.590 kr.","Executive herbergi og svítur: innifalið","Hilton Honors Gull og Demantar: innifalið"]);
 c.admission[0].prices=["Independent offer"];assert.equal(recordNordicTicket(c,ticket,{url:ticket.url,checkedAt:now.toISOString()},true),false);
});
test("live official hotel sources protect day guests and verify the admission and drinks evidence",{skip:process.env.IS_AX_HOTEL_ACCESS_LIVE!=="1"},async()=>{
 const realNow=new Date();const result=await refreshNordicCatalogue({...ax,facilities:[getAdlon()]},{now:realNow,report:()=>{},canStartSource:()=>true});
 const [s]=result.facilities[0].sections;assert.equal(s.sources.hours.checkedAt,realNow.toISOString());
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03","ax"),[
   {start:510,end:630,restricted:true,note:"Boendegäster · bastu och pool"},
   {start:840,end:960,restricted:true,note:"Boendegäster · endast pool"},
   {start:960,end:1080,restricted:true,note:"Boendegäster · bastu och pool"},
 ]);
 assert.equal(publicHoursFor(s,s.hours[0],"2027-01-03"),null);assert.deepEqual(plannedSwimWindows(s,s.hours[0],realNow,{date:"2027-01-03",minute:800,duration:20}),[]);
 assert.equal(hoursFor(s,s.hours[1],"2027-01-03","ax"),null);
 assert.equal(s.admission[0].prices[2],adlonTicket.offer.prices[2]);
 const health=await collectionHealth(result,realNow);assert.ok(health.queue.some(x=>x.facility===adlonId&&x.field==="hours"&&x.action==="verify-public-booking"));
 const f=getHilton();
 const transitioned=realNow.toISOString()>=hiltonTransitionAt;
 if(transitioned)assert.equal(migrateHiltonSpaOperator({market:"is",facilities:[f]},realNow.toISOString()),true);
 const [h]=f.sections;
 for(const p of nordicReviewedArticles("is",f,realNow.toISOString(),true).filter(p=>transitioned?p.url===hiltonCurrentUrl:p.url.includes("hiltonreykjavikspa"))){
  const response=await fetch(p.url,{signal:AbortSignal.timeout(15000)});assert.equal(response.url,p.url);assert.equal(response.status,200);
  const html=await response.text(),a=reviewedArticleFingerprint(html,p.url);for(const r of p.rules){assert.equal(a.digest,r.digest);for(const proof of r.proofs??Object.values(r.amenities??{}))assert.ok(a.text.includes(proof),proof);}
  applyNordicReviewedArticle(p,h,html,realNow.toISOString());
 }
 assert.equal(h.amenities.cafe.available,transitioned?null:true);assert.equal(h.admission[0].prices.length,transitioned?2:4);
 const hiltonHealth=await collectionHealth({...is,facilities:[f]},realNow);assert.equal(hiltonHealth.queue.some(x=>x.facility===hiltonId&&x.field==="cafe"),transitioned);
});
