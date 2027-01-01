import test from "node:test";
import assert from "node:assert/strict";
import {humlehoejTowerUrl,humlehoejMunicipalUrl,humlehoejTowerPhoto,readHumlehoejTower,verifyHumlehoejTowerPages,
  fredericiaTowerArticle,fredericiaTowerPhoto,readFredericiaTower,verifyFredericiaTowerPage} from "../scripts/danish-diving-photo-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";

const at="2027-01-01T05:48:00Z";
const pick=(map,id,time)=>map.get(id).find(rule=>rule.checkedAt.startsWith("2027-01-01T"+time));
const source=rule=>({url:rule.url,checkedAt:rule.checkedAt});
function destination(rule) {
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website??rule.url,
    sources:{},amenities:{},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(f,r)=>nordicReviewedArticles("dk",f,at,true).find(p=>p.url===r.url&&p.sectionId===r.sectionId);
const html=(title,body)=>'<html><head><title>'+title+'</title></head><body><main>'+body+'</main></body></html>';
const tourism=html("Humlehøj Hallen",'<h1>Humlehøj Hallen</h1><p>Udspring 1,3 og 5 m.</p><img src="'+humlehoejTowerPhoto+'" alt="Humlehøj Hallen">');
const municipal=html("Humlehøj Svømmehal","<h1>Humlehøj Svømmehal</h1><p>Humlehøj Svømmehal er en offentlig svømmhal i Sønderborg</p><p>Bassin med baner og udspring på 1,3 og 5 m</p><p>Stråbjergvej 1 6400 Sønderborg</p>");
const fic=html("Fredericia Svømmehal",'<h1>Fredericia Svømmehal</h1><p>Springbassin med 1, 3 og 5 meter vipper – 4,1 meter dybt for sikker springtræning</p><img src="'+fredericiaTowerPhoto+'" alt="Fredericia Svømmehal">');
function response(url,body,type) {
  const r=new Response(body,{status:200,headers:{"content-type":type}});
  Object.defineProperty(r,"url",{value:String(url)});
  return r;
}

test("fixed tower evidence requires current named physical diving offer and exact visible operator photo",()=>{
  assert.doesNotThrow(()=>verifyHumlehoejTowerPages(tourism,municipal));
  assert.doesNotThrow(()=>verifyFredericiaTowerPage(fic));
  for(const changed of [
    tourism.replace(humlehoejTowerPhoto,"https://example.org/other.jpg"),
    tourism.replace("<img","<img hidden"),
    tourism.replace('alt="Humlehøj Hallen"','alt="Other pool"'),
    tourism.replace("Humlehøj Hallen</title>","Other venue</title>"),
    tourism.replace("Udspring 1,3 og 5 m.","Udspring 1 og 3 m."),
  ])assert.throws(()=>verifyHumlehoejTowerPages(changed,municipal));
  for(const changed of [municipal.replace("Stråbjergvej 1","Stråbjergvej 99"),municipal.replace("udspring på 1,3 og 5 m","udspring på 1 og 3 m")])
    assert.throws(()=>verifyHumlehoejTowerPages(tourism,changed));
  for(const changed of [fic.replace(fredericiaTowerPhoto,"https://example.org/other.png"),fic.replace("<img","<img hidden"),fic.replace("4,1 meter dybt","2 meter dybt")])
    assert.throws(()=>verifyFredericiaTowerPage(changed));
});
test("photo renewal verifies both venue pages, media type, exact bytes and destination route",async()=>{
  for(const [id,time,reader,url,bytes,type,pages] of [
    ["dk-humlehoej-svoemmehal","05:24",readHumlehoejTower,humlehoejTowerUrl,96885,"image/jpeg",
      new Map([[humlehoejTowerUrl,tourism],[humlehoejMunicipalUrl,municipal]])],
    ["dk-fredericia-idraetscenter","05:26",readFredericiaTower,fredericiaTowerPhoto,717048,"image/png",
      new Map([[fredericiaTowerArticle,fic]])],
  ]){
    const rule=pick(nordicVisitorReviews,id,time),[facility,section]=destination(rule);
    if(rule.unknownPrior)section.amenities.divingTower={available:null,source:rule.unknownPrior.divingTower};
    const page=route(facility,rule);
    assert.equal(page.readDocument,reader);
    const photo=id==="dk-humlehoej-svoemmehal"?humlehoejTowerPhoto:fredericiaTowerPhoto;
    const fetchImpl=async u=>pages.has(String(u))?response(u,pages.get(String(u)),"text/html"):response(u,new Uint8Array(bytes),type);
    // Synthetic images of the same size must not be rewarded as verified.
    const raw=await reader(url,fetchImpl);
    assert.throws(()=>applyNordicReviewedArticle(page,section,raw,at));
    assert.notEqual(section.amenities.divingTower?.available,true);
    await assert.rejects(reader(url,async u=>pages.has(String(u))?response(u,pages.get(String(u)),"text/html"):response(photo,new Uint8Array(bytes-1),type)));
    assert.equal(recordNordicVisitorFacts(section,rule,source(rule)),true);
    assert.equal(section.amenities.divingTower.available,true);
    section.amenities.divingTower={available:false,source:{url:"https://example.org/independent",checkedAt:at}};
    recordNordicVisitorFacts(section,rule,source(rule),true);
    assert.equal(section.amenities.divingTower.available,false);
    section.address="Wrong facility";
    assert.equal(route(facility,rule),undefined);
  }
});
test("online tickets and memberships are not reported as general 2027 entry tariffs",()=>{
  for(const [id,time] of [
    ["dk-holbaek-svoemmecenter","05:17"],["dk-ishoej-svoemmehal","05:22"],["dk-marienlyst","05:22"],
    ["dk-vestbad","05:22"],["dk-vestbad-friluftsbad","05:22"],["dk-amazing-space-angleterre","05:33"],["dk-skanderborg-svoemmehal","05:37"],
  ]){
    const rule=pick(nordicTicketReviews,id,time),[facility,section]=destination(rule);
    if(rule.previous)section.admission=[structuredClone(rule.previous)];
    assert.ok(route(facility,rule)?.rules.includes(rule));
    assert.equal(recordNordicTicket(section,rule,source(rule)),true);
    assert.deepEqual(section.admission[0],{...rule.offer,...source(rule)});
    assert.ok(rule.offer.terms.length);
    section.admission=[{title:"Independent",scope:"Different current offer",prices:["100 kr."],terms:[],url:"https://example.org/current",checkedAt:at}];
    assert.equal(recordNordicTicket(section,rule,source(rule),true),false);
  }
  assert.match(pick(nordicTicketReviews,"dk-marienlyst","05:22").offer.scope,/medlemskab, ikke dagspas/);
  assert.match(pick(nordicTicketReviews,"dk-holbaek-svoemmecenter","05:17").offer.scope,/ikke enkeltbillet/);
  assert.match(pick(nordicTicketReviews,"dk-ishoej-svoemmehal","05:22").offer.scope,/ikke kommunens eventuelle rabatpriser/);
  assert.match(pick(nordicTicketReviews,"dk-amazing-space-angleterre","05:33").offer.scope,/behandling inklusive spaadgang/);
  assert.match(pick(nordicTicketReviews,"dk-skanderborg-svoemmehal","05:37").offer.scope,/ikke 2027 enkeltbilletter/);
  for(const id of ["dk-vestbad","dk-vestbad-friluftsbad"]){
    const rule=pick(nordicTicketReviews,id,"05:22");
    assert.match(rule.offer.scope,/ikke almindelig enkeltbillet/);
    assert.match(rule.offer.terms.join(" "),/ikke adgang til friluftsbadet uden for den aktuelle åbningssæson/);
  }
});
test("named basin temperatures retain restricted club scope and independent lap provenance",()=>{
  for(const [id,time,existing] of [
    ["dk-glamsbjerg-svoemmehal","05:27",{name:"25 m bassin",kind:"lap",length:25,lanes:6}],
    ["dk-svoemmestadion-danmark","05:30",{name:"Konkurrencebassin",kind:"lap",length:50}],
  ]){
    const r=pick(nordicPoolReviews,id,time),[f,s]=destination(r);s.pools=[structuredClone(existing)];
    s.sources.poolMeasurements={url:"https://example.org/geometry",checkedAt:"2026-12-01T00:00:00Z"};
    assert.ok(route(f,r)?.rules.includes(r));
    assert.equal(recordNordicPoolReview(s,r,source(r)),true);
    assert.deepEqual(s.pools[0],existing);
    assert.deepEqual(s.sources.poolMeasurements,{url:"https://example.org/geometry",checkedAt:"2026-12-01T00:00:00Z"});
    assert.equal(s.pools.length,1+r.pools.length);
    if(id==="dk-glamsbjerg-svoemmehal"){
      assert.equal(s.pools[1].restricted,true);
      assert.match(s.pools[1].name,/babysvømning, klubhold/);
      assert.deepEqual(s.pools[1].temperatureRangeApproximate,[34,36]);
    }else assert.deepEqual(s.pools.slice(1).map(p=>p.temperature),[[34,34],[38,38],[38,38]]);
    recordNordicPoolReview(s,r,source(r),true);
    assert.equal(s.pools.length,1+r.pools.length);
  }
});
test("Kokkedal depth is a measurement, not invented length or temperature",()=>{
  const r=pick(nordicPoolReviews,"dk-kokkedal-slot-spa","05:27"),[f,s]=destination(r);
  s.pools=[{name:"Wellnessbassin",kind:"leisure"}];
  assert.ok(route(f,r)?.rules.includes(r));
  assert.equal(recordNordicPoolReview(s,r,source(r)),true);
  assert.deepEqual(s.pools,[{name:"Wellnessbassin",kind:"leisure",depth:[1.6,1.6]}]);
  assert.deepEqual(s.sources.poolMeasurements,source(r));
});
