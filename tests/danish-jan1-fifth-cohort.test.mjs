import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";
import {danishTicketReviews} from "../scripts/danish-ticket-reviews.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {retireExpiredDanishYearTickets} from "../scripts/danish-year-tariff-expiry.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {aeroeHolidayAdmissionFingerprint,aeroeHolidayAdmissionUrl} from "../scripts/danish-aeroe-holiday-admission.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const before="2027-01-01T01:27:00Z",at="2027-01-01T01:56:00Z",fresh=r=>r.checkedAt>before&&r.checkedAt<at;
const visits=danishVisitorReviews.filter(fresh),pools=danishPoolReviews.filter(fresh),orgs=swimOrganiserReviews.filter(r=>r.market==="dk"&&fresh(r)),ticket=danishTicketReviews.filter(fresh);
const facility=(c,id)=>c.facilities.find(f=>f.id===id);
const section=(c,id)=>facility(c,id).sections[0];
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function owner(c,r){const f=facility(c,r.facilityId??r.sectionId),s=f.sections.find(s=>s.id===r.sectionId);return {facility:f,section:s};}
function pin(c,r){const a=owner(c,r);assert.equal(isNordicReviewDestination("dk",a.facility,a.section,a,r,before),false);assert.ok(isNordicReviewDestination("dk",a.facility,a.section,a,r,at),r.sectionId);const copy=structuredClone(a.section);copy.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",a.facility,copy,a,r,at),false);}

test("nine new public facility facts are scope-qualified and never replace independent evidence",()=>{
  assert.equal(visits.length,9);const c=structuredClone(seed),prior=structuredClone(c);
  for(const r of visits){const {section:s}=owner(c,r),{section:p}=owner(prior,r);pin(c,r);for(const key of Object.keys(r.amenities))s.amenities[key]={available:null};assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    for(const key of Object.keys(r.amenities)){assert.deepEqual(s.amenities[key],{available:true,source:source(r),guidance:r.amenityGuidance[key]});s.amenities[key]={available:false,source:{url:"https://example.invalid/independent",checkedAt:at}};}
    const known=structuredClone(s.amenities);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities,known);assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);assert.deepEqual(s.pools,p.pools);
  }assert.ok(isCatalogue(c));
});

test("new basin measurements attach only to exact inventories and preserve all previous temperature witnesses",()=>{
  assert.equal(pools.length,10); const c=structuredClone(seed);
  for(const r of pools){const {section:s}=owner(c,r);pin(c,r);delete s.poolCount;
    if(r.kellersExpansion){const previousUrl="https://www.comwell.com/hoteller/comwell-hotel-kellers-park/spa",previous={url:previousUrl,checkedAt:"2026-12-30T04:23:15.253Z"};s.pools=[{name:"Varmvandspool",kind:"leisure",temperature:[32,32],temperatureSource:previous},{name:"Udendørs boblebad",kind:"leisure",temperature:[38,38],temperatureSource:previous}];s.sources.poolMeasurements=previous;}
    else if(r.geometryPrior){s.pools=structuredClone(r.geometryPrior);if(r.geometryPriorSource){s.sources.poolMeasurements=structuredClone(r.geometryPriorSource);s.pools[0].temperatureMinimum=28;s.pools[0].temperatureMinimumSource=structuredClone(r.geometryPriorSource);}else delete s.sources.poolMeasurements;}
    else if(r.unmeasuredPrior){s.pools=structuredClone(r.unmeasuredPrior);delete s.sources.poolMeasurements;}
    else {s.pools=(r.inventory??[]).map(name=>name==="25 m bassin"?{name,kind:"lap",length:25,lanes:6,lanesSource:{url:"https://example.invalid/previous",checkedAt:"2026-12-31T00:00:00Z"}}:{name});if(r.inventory?.length===0)delete s.sources.poolMeasurements;}
    const old=structuredClone(s);const unrelated=structuredClone(s);unrelated.pools.push({name:"Unrelated new pool"});assert.equal(recordNordicPoolReview(unrelated,r,source(r)),false,r.sectionId);assert.ok(recordNordicPoolReview(s,r,source(r)),r.sectionId);
    for(const [i,p] of old.pools.entries())for(const k of ["temperatureSource","temperatureMinimumSource","lanesSource"])if(p[k])assert.deepEqual(s.pools[i][k],p[k]);
    const known=structuredClone(s);recordNordicPoolReview(s,r,source(r));assert.deepEqual(s,known,r.sectionId);
    assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.amenities,old.amenities);
  }
  const b=section(c,"dk-friluftsbadet-badesoeen");assert.equal(b.pools[0].swimLength,50);assert.equal(b.pools[0].temperatureMinimum,24);assert.equal(b.pools[0].lanes,undefined);assert.equal(b.pools[1].temperature,undefined);
  const k=section(c,"dk-kellers-park");assert.equal(k.pools.length,4);assert.equal(k.pools[2].length,12.5);assert.equal(k.pools[2].width,5);assert.deepEqual(k.pools[2].temperature,[34,34]);assert.deepEqual(k.pools[3].temperature,[8,8]);
  assert.ok(isCatalogue(c));
});

test("new operator courses expire at term end, preserving the standing member aqua offer",async()=>{
  assert.equal(orgs.length,3);const c=structuredClone(seed);for(const r of orgs){pin(c,r);owner(c,r).section.amenities[r.key]={available:null};}
  const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(orgs),noFetch=()=>assert.fail("Reviewed seed should not download");const run=checkedAt=>refresh({candidate:c,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
  const old=structuredClone(c);assert.equal(await run(before),false);assert.deepEqual(c,old);assert.equal(await run(at),true);for(const r of orgs)assert.deepEqual(owner(c,r).section.amenities[r.key],{available:true,source:source(r),...(r.validTo?{validTo:r.validTo}:{}),guidance:r.guidance});assert.ok(isCatalogue(c));await run("2027-07-01T00:00:00Z");for(const r of orgs.filter(r=>r.validTo))assert.deepEqual(owner(c,r).section.amenities[r.key],{available:null});assert.equal(section(c,"dk-skodsborg").amenities.classes.available,true);
});

const days=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
// Synthetic only, public button/drawer structure; no captured external HTML.
const fake=()=>`<html><head><title>Ferieåbent i Ærø Svømmehal</title><link rel="canonical" href="${aeroeHolidayAdmissionUrl}"></head><body><main><h1>Ferieåbent i Ærø Svømmehal</h1><p>Markgade 1 5960 Marstal</p><p>Børn under 12 år har kun adgang i følge med voksen.</p><p>Indgang koster 36 kr. pr. person, og du betaler via Mobile Pay inde i svømmehallen.</p><div><button type="button">Datoer og tider</button><div role="dialog" aria-hidden="true" inert="" class="fixed translate-y-[110%]"><h2>Datoer og tider</h2><div class="divide-y divide-grey-2">${days.map((d,i)=>`<div><div><span>${15+i} Februar 2027</span><span>${d}</span></div><div>10:00 AM–02:00 PM</div></div>`).join("")}</div></div></div></main></body></html>`;
test("public holiday drawer binds exact seven event dates, venue and price; rejects hidden/changed/ambiguous days",()=>{
  const html=fake(),a=aeroeHolidayAdmissionFingerprint(html,aeroeHolidayAdmissionUrl);assert.ok(a.text.includes("21 Februar 2027 Søndag 10:00 AM–02:00 PM"));
  for(const altered of [html.replace("36 kr.","37 kr."),html.replace("15 Februar","14 Februar"),html.replace("21 Februar 2027","21 Februar 2028"),html.replace("<button type=", "<button hidden type="),html.replace("<span>15 Februar", "<span hidden>15 Februar"),html.replace("class=\"divide-y divide-grey-2\"", "hidden class=\"divide-y divide-grey-2\""),html.replace("</button>","</button><button type=\"button\">Datoer og tider</button>"),html.replace("10:00 AM–02:00 PM","09:00 AM–02:00 PM")])assert.throws(()=>aeroeHolidayAdmissionFingerprint(altered,aeroeHolidayAdmissionUrl));
});
test("holiday-only ticket is distinct from general admission and removed after the event, not before",()=>{
  assert.equal(ticket.length,1);const [r]=ticket,c=structuredClone(seed),s=section(c,r.sectionId);const f=facility(c,r.sectionId);pin(c,r);const eligible=t=>nordicReviewedArticles("dk",f,t,true).some(p=>p.rules.includes(r));assert.equal(eligible(at),false);assert.equal(eligible("2027-02-15T08:59:59Z"),false);assert.equal(eligible("2027-02-15T09:00:00Z"),true);s.admission=[];const old=structuredClone(s);assert.equal(recordNordicTicket(s,r,source(r)),false);assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:"2027-02-15T08:59:59Z"},true),false);assert.deepEqual(s,old);assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:"2027-02-15T09:00:00Z"},true));assert.match(s.admission[0].scope,/Kun.*15.–21. februar/);assert.equal(retireExpiredDanishYearTickets(c,"2027-02-21T22:59:59Z"),false);const independent=structuredClone(c);section(independent,r.sectionId).admission[0].prices=["Independent price"];assert.equal(retireExpiredDanishYearTickets(independent,"2027-02-21T23:00:00Z"),false);assert.equal(retireExpiredDanishYearTickets(c,"2027-02-21T23:00:00Z"),true);assert.deepEqual(s,old);assert.ok(isCatalogue(c));
});
