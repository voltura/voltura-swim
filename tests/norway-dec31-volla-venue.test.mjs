import { withoutUllensvangAdditions, ullensvangAdditionIds, postUllensvangAdditionIds } from "./helpers/norwegian-replay.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {marketInventoryDigest,validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {addReviewedVenues} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="no-volla-svommehall",at="2026-12-31T16:22:00Z";
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Volla is not Skjetten; new municipal listing preserves conditional public access",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!==id);
  old.facilities=withoutUllensvangAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"263b0c8fd069efadaac9043ce87df2c3f25c27a4d209190e672ce1edf25f8452");
  const prior=structuredClone(old.facilities);assert.equal(addReviewedVenues(old,seed),true);assert.deepEqual(old.facilities.slice(0,prior.length),prior);assert.equal(old.facilities.length,prior.length+1+ullensvangAdditionIds.length+postUllensvangAdditionIds.length);assert.equal(addReviewedVenues(old,seed),false);
  const f=get(id),s=f.sections[0];assert.equal(f.municipalityCode,"3205");assert.equal(s.address,"Nittedalsgata 59, 2000 Lillestrøm");assert.deepEqual(s.location,[59.95850299497062,11.040807075798213]);
  assert.equal(s.pools[0].length,25);assert.deepEqual(s.pools[0].depth,[1,2]);assert.equal(s.pools[0].temperatureApproximate,28);assert.deepEqual(s.hours,[]);assert.equal(s.sources.hours.checkedAt,"");assert.equal(s.reservationOnly,undefined);
  assert.ok(Object.values(s.amenities).every(v=>v.available===null));
  const p=nordicReviewedArticles("no",f,at,true).find(p=>p.keys.includes("admission"));assert.ok(p);
  assert.equal(recordNordicTicket(s,p.rules.find(rule=>rule.offer),{url:p.url,checkedAt:at},true),true);
  assert.deepEqual(s.admission[0].prices,["Gratis voksensvømming tirsdag","Gratis kvinnesvømming søndag"]);assert.match(s.admission[0].terms[0],/Andre|andre/u);
  const wrong=get(id);wrong.sections[0].address="Skjettenveien 78, 2013 Skjetten";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.keys.includes("admission")));
});

test("Skjetten's redesigned operator page adds warning without retiming independent prior details",()=>{
  const f=get("no-skjetten-svommehall"),s=f.sections[0];
  const p=nordicReviewedArticles("no",f,at,true).find(p=>p.url.endsWith("/folkebad/")); assert.equal(p.rules.length,2);
  for(const old of [undefined,{url:s.website,checkedAt:"2026-12-11T15:46:36.177Z"}]){
    const target=structuredClone(s);if(old){target.sources.visit=old;target.visit.notes=["Independent prior detail."];}
    const source={url:p.url,checkedAt:at}; const previous=structuredClone(target.sources);
    for(const rule of p.rules) recordNordicVisitorFacts(target,rule,source,true);
    assert.deepEqual(target.sources,previous);assert.equal(target.visit.notes.length,old?2:1);assert.match(target.visit.notes.at(-1),/ikke bekreftet på nytt/u);
    assert.equal(p.rules.some(rule=>recordNordicVisitorFacts(target,rule,source,true)),false);
  }
});

test("Volla and Skjetten public pages match reviewed proof",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const [venue,key] of [[id,"admission"],["no-skjetten-svommehall","visitor"]]){
    const f=get(venue),p=nordicReviewedArticles("no",f,at,true).find(p=>p.url.endsWith(venue===id?"/volla-folkebad/":"/folkebad/")&&p.keys.includes(key));
    assert.ok(p);const response=await fetch(p.url);assert.ok(response.ok);const data=await response.text();
    const fingerprint=reviewedArticleFingerprint(data,p.url);assert.equal(fingerprint.digest,p.rules[0].digest);
    for(const rule of p.rules) for(const proof of rule.proofs??rule.pools?.map(pool=>pool.proof)??[rule.visitProof]) assert.ok(fingerprint.text.includes(proof),proof);
    applyNordicReviewedArticle(p,f.sections[0],data,at);
  }
});
