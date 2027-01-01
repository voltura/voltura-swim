import test from "node:test";
import assert from "node:assert/strict";
import { nordicTicketReviews,recordNordicTicket,isSupersededNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { readVejleTariffDocument,vejleTariffUrl } from "../scripts/danish-vejle-tariff-source.mjs";

const at = "2027-01-01T04:48:00Z";
const vejleIds=["dk-boerkop-svoemmehal","dk-give-friluftsbad","dk-jelling-friluftsbad"];
test("three adopted Vejle tariffs freshly rechecked after rollover use the official linked PDF",()=>{
  for (const id of vejleIds) {
    const rule=nordicTicketReviews.get(id).findLast(r=>r.url===vejleTariffUrl);
    const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
    const section={id,name:sectionName,address,environment,reservationOnly,website:rule.website};
    const facility={id,name,operator,municipalityCode,sections:[section]};
    assert.ok(Date.parse(rule.checkedAt)>Date.parse("2026-12-31T23:00:00Z"));
    assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:"2026-12-31T22:59:59Z"}),false);
    assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
    assert.match(section.admission[0].scope,/2027/);
    const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===vejleTariffUrl);
    assert.equal(page.readDocument,readVejleTariffDocument);
    assert.ok(page.rules.includes(rule));
    assert.equal(recordNordicTicket({id},rule,{url:rule.url,checkedAt:rule.until},true),false);
  }
});
test("Grindsted replaces only its exact duplicated historic ticket receipts",()=>{
  const id="dk-grindsted-svoemmehal";
  const rule=nordicTicketReviews.get(id).find(r=>r.exactPreviousSet);
  const old=structuredClone([rule.previous,...rule.previousAlternatives]);
  const source={url:rule.url,checkedAt:rule.checkedAt};
  for(const order of [old,[...old].reverse()]) {
    const section={id,admission:structuredClone(order)};
    assert.equal(recordNordicTicket(section,rule,source),true);
    assert.deepEqual(section.admission,[{...source,...rule.offer}]);
    for(const entry of old)assert.equal(isSupersededNordicTicket(section,entry),true);
    assert.equal(recordNordicTicket(section,rule,{...source,checkedAt:at},true),true);
  }
  for(const admission of [
    [old[0],{...old[1],scope:"Independent family offer"}],
    [old[0],{...old[1],checkedAt:"2027-01-01T04:21:00Z"}],
    [...old,{url:"https://example.org/",checkedAt:at,title:"Independent",prices:["100 kr."],terms:[]}],
    [old[0],old[0]],
  ]){
    const section={id,admission:structuredClone(admission)};
    assert.equal(recordNordicTicket(section,rule,{...source,checkedAt:at},true),false);
    assert.deepEqual(section.admission,admission);
  }
  assert.equal(recordNordicTicket({id,admission:old},{...rule,exactPreviousSet:false},source),false);
});

import {verifyBskSeasonLink,bskSeasonPoster,bskSeasonUrl,readBskSeason} from "../scripts/danish-bsk-baby-source.mjs";
import {verifyHvidovreTariffLink,hvidovreTariffUrl,readHvidovreTariff} from "../scripts/danish-hvidovre-tariff-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";

function destination(rule) {
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
test("BSK spring 2027 poster is visibly linked, exact, bounded and cannot replace independent facts",()=>{
  const html='<head><title>Blåvandshuk Svømme Klub</title></head><body><a href="https://www.bskswim.dk/holdinformation/">Sæsonplan</a><li id="block-18" class="widget_media_image"><a href="'+bskSeasonPoster+'"><img width="2317" height="1603" src="'+bskSeasonPoster+'"></a></li></body>';
  verifyBskSeasonLink(html);
  assert.throws(()=>verifyBskSeasonLink(html.replace('id="block-18"','hidden id="block-18"')));
  assert.throws(()=>verifyBskSeasonLink(html.replace('width="2317"','width="2000"')));
  assert.throws(()=>verifyBskSeasonLink(html.replace('saeson-foraar-2027.png','saeson-foraar-2026.png')));
  const rule=nordicVisitorReviews.get("dk-sportspark-blaavandshuk").find(r=>r.bskSeasonPoster);
  const [facility,section]=destination(rule);
  const source={url:bskSeasonUrl,checkedAt:rule.checkedAt};
  assert.equal(recordNordicVisitorFacts(section,rule,source),true);
  assert.equal(section.amenities.babysim.available,true);
  assert.equal(section.amenities.babysim.validTo,"2027-03-31");
  assert.match(section.amenities.babysim.guidance,/særskilt tilmelding/);
  const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===bskSeasonUrl);
  assert.equal(page.readDocument,readBskSeason);
  assert.ok(page.rules.includes(rule));
  assert.equal(nordicReviewedArticles("dk",facility,rule.until,true).some(p=>p.url===bskSeasonUrl),false);
  const [,independent]=destination(rule);
  independent.amenities.babysim={available:false,source:{url:"https://example.org/",checkedAt:at}};
  const prior=structuredClone(independent.amenities);
  recordNordicVisitorFacts(independent,rule,source,true);
  assert.deepEqual(independent.amenities,prior);
  const [,expired]=destination(rule);
  recordNordicVisitorFacts(expired,rule,{...source,checkedAt:"2027-04-02T00:00:00Z"},true);
  assert.equal(expired.amenities.babysim,undefined);
});
test("Hvidovre council's visibly adopted 2027 tariff provides both precise offers",()=>{
  const html='<head><title>Budget | Hvidovre Kommune</title><link rel="canonical" href="https://www.hvidovre.dk/om-kommunen/noegletal-og-oekonomi/budget"></head><main><div class="section"><h2>Budget 2027-2030</h2><a href="/Media/639322455994024591/alle-takster_2027_tilg.pdf">Budget 2027 - Takster</a><a href="/approval">Budgetvedtagelse - opdateret finansieringsoversigt, drift og anlæg</a></div></main>';
  verifyHvidovreTariffLink(html);
  assert.throws(()=>verifyHvidovreTariffLink(html.replace('class="section"','hidden class="section"')));
  assert.throws(()=>verifyHvidovreTariffLink(html.replace('alle-takster_2027','alle-takster_2026')));
  assert.throws(()=>verifyHvidovreTariffLink(html.replace('Budgetvedtagelse','Forslag')));
  assert.throws(()=>verifyHvidovreTariffLink(html.replace('href="/approval"','hidden href="/approval"')));
  for(const id of ["dk-hvidovre-friluftsbad","dk-avedoere-svoemmehal"]){
    const rule=nordicTicketReviews.get(id).find(r=>r.url===hvidovreTariffUrl);
    const [facility,section]=destination(rule);
    if(rule.previous) section.admission=[structuredClone(rule.previous)];
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.equal(recordNordicTicket(section,rule,source),true);
    assert.ok(section.admission[0].prices.some(p=>/46 kr/.test(p)));
    assert.ok(section.admission[0].prices.some(p=>/22 kr/.test(p)));
    const page=nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===hvidovreTariffUrl);
    assert.equal(page.readDocument,readHvidovreTariff);
    assert.ok(page.rules.includes(rule));
    assert.equal(rule.pdfPage,9);
    const [,independent]=destination(rule);
    independent.admission=[{url:"https://example.org/",checkedAt:at,title:"Independent",prices:["100 kr."],terms:[]}];
    assert.equal(recordNordicTicket(independent,rule,source,true),false);
  }
  const outdoor=nordicTicketReviews.get("dk-hvidovre-friluftsbad").find(r=>r.url===hvidovreTariffUrl).offer;
  assert.ok(!outdoor.prices.some(p=>/pension.*gratis/iu.test(p)));
});
test("the two renewed thermal observations keep measured geometry and lane sources separate",()=>{
  for(const [id,temperature] of [["dk-erritsoe-idraetscenter",26.5],["dk-fredericia-idraetscenter",35]]){
    const rule=nordicPoolReviews.get(id).findLast(r=>r.checkedAt.startsWith("2027-01-01T04:2"));
    const [,section]=destination(rule);
    const geometry={url:"https://example.org/",checkedAt:"2027-01-01T04:15:00Z"};
    section.sources.poolMeasurements=geometry;
    section.pools=[{name:"25 m bassin",kind:"lap",length:25,lanes:5,lanesSource:geometry}];
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.equal(recordNordicPoolReview(section,rule,source,true),true);
    assert.deepEqual(section.sources.poolMeasurements,geometry);
    assert.deepEqual(section.pools[0].lanesSource,geometry);
    const basin=section.pools.find(p=>p.name===rule.pools[0].name);
    assert.deepEqual(basin.temperature,[temperature,temperature]);
    assert.deepEqual(basin.temperatureSource,source);
    basin.temperature=[30,30];basin.temperatureSource=geometry;
    recordNordicPoolReview(section,rule,source,true);
    assert.deepEqual(basin.temperature,[30,30]);
  }
});
test("restaurant and sun terrace visitor facts represent their precise scoped amenities",()=>{
  for(const [id,key] of [["dk-viking","cafe"],["dk-bavnehoej","relaxArea"]]){
    const rule=nordicVisitorReviews.get(id).findLast(r=>r.checkedAt.startsWith("2027-01-01T04:2"));
    const [,section]=destination(rule);
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.equal(recordNordicVisitorFacts(section,rule,source),true);
    assert.equal(section.amenities[key].available,true);
    assert.deepEqual(section.amenities[key].source,source);
    assert.ok(section.amenities[key].guidance);
  }
});
