import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {romskogCafeScope121 as r,recordRomskogCafeScope121 as record} from "../scripts/norwegian-romskog-cafe-scope121.mjs";
import {applyNordicVisitorReview,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const now="2027-01-01T22:30:00Z",get=()=>structuredClone(seed.facilities.find(f=>f.id===r.sectionId));
const source={url:r.url,checkedAt:now},prior={url:r.url,checkedAt:r.checkedAt};
test("Rømskog restaurant evidence is not a café; initial and late exact reviewed routes cannot reassert",()=>{
 const f=get(),s=f.sections[0],entry={facility:structuredClone(f),section:structuredClone(s)};
 s.amenities.cafe={available:true,source:prior};const old=structuredClone(s);
 applyNordicVisitorReview("no",f,s,entry,now);
 assert.deepEqual(s.amenities.cafe,{available:null});
 assert.ok(s.visit.notes.includes(r.note));
 assert.ok(s.visit.links.some(l=>l.url===r.url&&l.title===r.visitLinkTitle));
 assert.deepEqual(s.sources.visit,old.sources.visit);
 const page=nordicReviewedArticles("no",f,now,true).find(p=>p.url===r.url);
 assert.deepEqual(page.rules,[r]);assert.ok(page.keys.includes("cafe"));
 assert.equal(recordNordicVisitorFacts(s,r,source,true),false);
 assert.deepEqual(s.amenities.cafe,{available:null});
 assert.throws(()=>applyNordicReviewedArticle(page,s,"<title>Different restaurant</title><p>Café</p>",now));
 const late=structuredClone(old);late.amenities.cafe.source.checkedAt="2027-01-01T20:30:00Z";
 assert.equal(record(late,r,source),true);assert.deepEqual(late.amenities.cafe,{available:null});
 assert.deepEqual(late.sources.visit,old.sources.visit);
 validateMarketCatalogue("no",{...seed,facilities:[f],cardThumbnails:undefined});
});
test("Rømskog correction leaves independent, contradictory, future-source and wrong property evidence untouched",()=>{
 for(const evidence of [
  {available:true,source:{url:"https://example.test/actual-cafe",checkedAt:now}},
  {available:false,source:prior},
  {available:true,source:{url:r.url,checkedAt:"2027-01-02T00:00:00Z"}},
  {available:true,source:{url:r.url,checkedAt:"2026-12-29T00:00:00Z"}}
 ]){
  const s=get().sections[0];s.amenities.cafe=structuredClone(evidence);
  record(s,r,source);assert.deepEqual(s.amenities.cafe,evidence);
  if(evidence.available===true)assert.ok(!s.visit.notes.includes(r.note));
 }
 const f=get(),s=f.sections[0];s.address="Other address";s.amenities.cafe={available:true,source:prior};
 const old=structuredClone(s);assert.equal(record(s,r,source),false);assert.deepEqual(s,old);
 assert.ok(!nordicReviewedArticles("no",f,now,true).some(p=>p.rules.includes(r)));
});
