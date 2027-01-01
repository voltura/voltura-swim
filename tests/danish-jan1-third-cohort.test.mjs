import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danishPoolReviews } from "../scripts/danish-pool-reviews.mjs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { videbaekOrganiserUrl as profile } from "../scripts/danish-videbaek-organiser-source.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T00:55:00Z",before="2027-01-01T00:27:00Z";
const facility=(c,id)=>c.facilities.find(f=>f.id===id);
const section=(c,id)=>facility(c,id).sections[0];
const entry=id=>({facility:facility(seed,id),section:section(seed,id)});
const source=r=>({url:r.url,checkedAt:r.checkedAt});
const fresh=r=>r.checkedAt>before&&r.checkedAt<at;
const pools=danishPoolReviews.filter(fresh),visitors=danishVisitorReviews.filter(fresh),organisers=swimOrganiserReviews.filter(r=>r.market==="dk"&&fresh(r));
function candidate(){
  const c=structuredClone(seed),s=section(c,"dk-tropeland-ved-sandersvig-camping");
  s.pools=[{ name:"Stort bassin",kind:"leisure" },{ name:"Boblebad",kind:"leisure" }];
  section(c,"dk-snejbjerg-svoemmehal").address="Skolesvinget 1, 7400 Herning";
  section(c,"dk-aire").reservationOnly=true;
  for(const r of visitors)section(c,r.sectionId).amenities[Object.keys(r.amenities)[0]]={available:null};
  for(const r of organisers)section(c,r.sectionId).amenities[r.key]={available:null};
  return c;
}
function assertPin(c,r){
  const f=facility(c,r.sectionId),s=f.sections[0];
  assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,before),false);
  assert.ok(isNordicReviewDestination("dk",f,s,entry(f.id),r,at),r.sectionId);
}
test("four exact reviewed basin sources gain temperature, without retiming other measurements",()=>{
  assert.equal(pools.length,4); const c=candidate(),prior=structuredClone(c);
  for(const r of pools){
    assertPin(c,r);const s=section(c,r.sectionId),p=section(prior,r.sectionId);
    assert.ok(recordNordicPoolReview(s,r,source(r)),r.sectionId);
    const rule=r.pools[0],basin=s.pools.find(x=>x.name===rule.name);
    assert.deepEqual(basin.temperature,rule.temperature);assert.deepEqual(basin.temperatureSource,source(r));
    assert.deepEqual(s.sources.poolMeasurements,r.inventory?.length===0?source(r):p.sources.poolMeasurements);
    assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);
    const independent={url:"https://example.invalid/independent",checkedAt:at};
    basin.temperature=[24,24];basin.temperatureSource=independent;
    assert.equal(recordNordicPoolReview(s,r,source(r)),false);
    assert.deepEqual(basin.temperature,[24,24]);assert.deepEqual(basin.temperatureSource,independent);
  }
  const s=section(c,"dk-skive-badeland");assert.deepEqual(s.pools[0],section(prior,"dk-skive-badeland").pools[0]);
  const t=section(c,"dk-tropeland-ved-sandersvig-camping");assert.deepEqual(t.pools[1],section(prior,"dk-tropeland-ved-sandersvig-camping").pools[1]);
  const changed=section(prior,"dk-skive-badeland");changed.pools.push({name:"Other existing therapy pool",kind:"leisure"});
  const r=pools.find(r=>r.sectionId===changed.id);assert.equal(recordNordicPoolReview(changed,r,source(r)),false);
});
test("sixteen separately scoped accessibility, fitness and cafe/kiosk observations retain source and guidance",()=>{
  assert.equal(visitors.length,16);const c=candidate(),prior=structuredClone(c);
  for(const r of visitors){
    assertPin(c,r);const f=facility(c,r.sectionId),s=f.sections[0],p=section(prior,r.sectionId);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    const key=Object.keys(r.amenities)[0];assert.deepEqual(s.amenities[key],{available:true,source:source(r),guidance:r.amenityGuidance[key]});
    assert.ok(s.visit?.links?.some(link=>link.url===r.url));assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);
    s.amenities[key]={available:false,source:{url:"https://example.invalid/independent",checkedAt:at}};
    const known=structuredClone(s.amenities[key]);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities[key],known);
    const old=s.address;s.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,at),false);s.address=old;
  }
});
const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(organisers);
const noFetch=()=>assert.fail("Reviewed seeding must not download");
const run=(candidate,checkedAt=at)=>refresh({candidate,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
test("one dated infant course and one standing club profile are not public hours",async()=>{
  assert.equal(organisers.length,2);const c=candidate(),prior=structuredClone(c);
  assert.equal(await run(c,before),false);assert.deepEqual(c,prior);assert.equal(await run(c),true);
  for(const r of organisers){const s=section(c,r.sectionId);assert.deepEqual(s.amenities[r.key],{available:true,source:source(r),...(r.validTo&&{validTo:r.validTo}),guidance:r.guidance});assert.deepEqual(s.hours,section(prior,r.sectionId).hours);}
  assert.ok(isCatalogue(c));
  await run(c,"2027-03-10T00:00:00Z");
  assert.deepEqual(section(c,"dk-skive-badeland").amenities.babysim,{available:null});
  assert.equal(section(c,"dk-kraftvaerket-videbaek-svoemmehal").amenities.classes.available,true);
});
const article="<p>Videbæk Svømme Club tilbyder svømmeundervisning og træning i svømmehallen i Kraftværket Videbæk.</p><p>Undervisningen foregår i svømmehallen på Vestervang 28, 6920 Videbæk, som i dag er en del af Kraftværket Videbæk.</p><a href=\"https://vsc.dk/tilmelding\">Tilmelding</a>";
const page=(body=article,side="09–16")=>`<!doctype html><html><head><title>Videbæk Svømme Club – Svømning i Kraftværket Videbæk</title><link rel="canonical" href="${profile}"></head><body class="postid-785"><header>Åbning ${side}</header><h1>Videbæk Svømme Club</h1><article class="post-785 forening"><div class="elementor-widget-theme-post-content">${body}</div></article></body></html>`;
test("Videbæk projection excludes changing hours but fails closed on hidden or mismatched course evidence",()=>{
  const a=swimOrganiserArticle(page(),profile);assert.equal(a.digest,swimOrganiserArticle(page(article,"08–18"),profile).digest);
  assert.notEqual(a.digest,swimOrganiserArticle(page(article+"<p>Nyt hold</p>"),profile).digest);
  for(const body of [article.replace("Vestervang 28","Vestervang 29"),article.replace("vsc.dk/tilmelding","example.invalid/tilmelding"),`<div hidden>${article}</div>`,`<div style="opacity:0">${article}</div>`,`<div style="opacity:0 !important">${article}</div>`,article.replace("<p>Undervisningen","<p style=\"visibility: hidden\">Undervisningen")])assert.throws(()=>swimOrganiserArticle(page(body),profile));
  assert.throws(()=>swimOrganiserArticle(page().replace("postid-785","postid-786"),profile));
});
