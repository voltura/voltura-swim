import test from "node:test";
import assert from "node:assert/strict";
import {herningMapArticle,herningMapUrl,herningMapImage,readHerningMap} from "../scripts/danish-herning-map-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const html='<head><title>Kort over svømmehallen | Herning Bad og Svømmehal - Vand i lange baner</title><link rel="canonical" href="'+herningMapUrl+'"></head><body><main><article><p>Tryk på billedet for at se stort kort</p><a href="/sites/default/files/inline-files/Kort_over_Herning_Sv%C3%B8mmehal_0.pdf"><img src="'+new URL(herningMapImage).pathname+'"></a></article></main></body>';
test("Herning map must be the exact visible linked visitor image",()=>{
  assert.match(herningMapArticle(html),/^[a-f0-9]{64}$/u);
  for(const changed of [html.replace("Tryk på billedet","Et andet kort"),html.replace("UDK%C3%98RSEL2","UDK%C3%98RSEL3"),html.replace("img src","img hidden src"),html.replace("img src","img srcset='alternate.jpg 1x' src"),html.replace("Sv%C3%B8mmehal_0.pdf","Sv%C3%B8mmehal_1.pdf")])
    assert.throws(()=>herningMapArticle(changed),/map article or linked image changed/);
});
test("Herning reviewed map hashes only confirm the specifically labelled 25m lift",()=>{
  const at="2027-01-01T10:18:00Z",id="dk-herning-svoemmehal",rule=nordicVisitorReviews.get(id).find(r=>r.herningMap);
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{accessible:{available:null},divingTower:{available:null}},hours:null,pools:[],admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===herningMapUrl);
  assert.equal(page.readDocument,readHerningMap);
  const before=structuredClone(s);
  const hashes=["187a7ed559e3a053c9afc83c48893085d91ad8e9203d3beb3dca04a7d2d07325","1e24cfb6287214cdd45bfad76ae0fce3d69d475766fc97a5afc1c4edc5524291"];
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from(JSON.stringify([hashes[0],"0".repeat(64)])),at),/article changed/);
  assert.deepEqual(s,before);
  applyNordicReviewedArticle(page,s,Buffer.from(JSON.stringify(hashes)),at);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/lift ved kanten af 25 m bassinet.*Spørg hallen.*bekræfter ikke trinløs adgang.*multisal på 1. sal ikke har elevator/u);
  assert.equal(s.amenities.divingTower.available,null);
  assert.deepEqual(s.visit.notes,before.visit.notes);
  assert.equal(s.visit.links[0].url,herningMapUrl);
  for(const k of ["hours","pools","admission","sources"])assert.deepEqual(s[k],before[k]);
  s.address="Wrong facility";assert.equal(nordicReviewedArticles("dk",f,at,true).find(p=>p.url===herningMapUrl),undefined);
});

test("Skive completed architect’s adaptation is limited to the reported 50m stairs",()=>{
  const at="2027-01-01T10:18:00Z",id="dk-skive-badeland",rule=nordicVisitorReviews.get(id).find(r=>r.url.includes("/skive-badeland.htm"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{accessible:{available:null},relaxArea:{available:null}},hours:null,pools:[],admission:[]};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/handicaptrappe ved 50 m bassinet.*behov for ledsager.*ikke en kørestolslift.*selvstændig forflytning/u);
  assert.deepEqual(s.amenities.relaxArea,before.amenities.relaxArea);
  for(const k of ["hours","pools","admission","sources"])assert.deepEqual(s[k],before[k]);
});

test("Vejlefjord FAQ accessibility remains limited to assisted elevator and pool stairs",()=>{
  const at="2027-01-01T10:18:00Z",id="dk-vejlefjord",rule=nordicVisitorReviews.get(id).find(r=>r.amenityGuidance?.accessible?.includes("elevatoradgang til De Termiske Bade"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{accessible:{available:null},gym:{available:true}},hours:null,pools:[],admission:[]};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/elevatoradgang.*hjælp fra personalet.*trapper.*de fleste med gelænder.*ikke dokumenteret adgang direkte i vandet med kørestol/u);
  assert.deepEqual(s.amenities.gym,before.amenities.gym);
  for(const k of ["hours","pools","admission","sources","visit"])assert.deepEqual(s[k],before[k]);
});
