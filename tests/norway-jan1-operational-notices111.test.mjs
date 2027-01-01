import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOperationalNotices111} from "../scripts/norwegian-2027-operational-notices.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const before="2027-01-01T17:46:31.086Z",at="2027-01-01T17:47:53.180Z";
function target(c,r){return c.facilities.find(f=>f.id===r.sectionId).sections.find(s=>s.id===r.sectionId);}
function expected(s,r){
  const next=structuredClone(s);
  if(r.adoOperationalNotice){
    assert.deepEqual(next.visit.notes,["Sjekk banetider og avvik for det enkelte bassenget."]);
    assert.equal(next.sources.visit,undefined);next.visit.notes.push(r.note);
    next.visit.links.push({title:r.visitLinkTitle,url:r.url});
  }else{
    assert.equal(next.closure.from,"2026-12-07");assert.equal(next.closure.ongoing,true);
    assert.deepEqual(next.sources.status,{url:r.url,checkedAt:"2026-12-07T16:31:03.525Z"});
    next.closure.text=r.note;next.sources.status={url:r.url,checkedAt:r.checkedAt};
  }
  return next;
}
async function verify(c,seedFixture=false){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const r of norwegianOperationalNotices111){
    const s=target(c,r),source={url:r.url,checkedAt:r.checkedAt},f=c.facilities.find(f=>f.id===r.sectionId);
    assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
    assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
    assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
    for(const mutate of [s=>s.address="Other address",s=>s.website="https://invalid.example/",s=>s.environment="mixed",s=>s.reservationOnly=!s.reservationOnly,
      ...(r.adoOperationalNotice?[s=>s.visit.notes.push("Other newer advice"),s=>s.sources.visit={url:"https://example.com/",checkedAt:at},s=>s.pools[0].length=25]:[s=>s.closure.text="Other independent closure",s=>s.closure.ongoing=false,s=>s.sources.status.checkedAt=at])]){
      const x=structuredClone(s);mutate(x);const prior=structuredClone(x);
      assert.equal(recordNordicVisitorFacts(x,r,source),false);assert.deepEqual(x,prior);
    }
    const x=structuredClone(s);
    assert.equal(recordNordicVisitorFacts(x,r,{...source,checkedAt:before}),false);
    assert.equal(recordNordicVisitorFacts(x,r,{...source,checkedAt:r.until}),false);
    assert.equal(recordNordicVisitorFacts(x,{...r,digest:"wrong"},source),false);
    assert.deepEqual(x,s);
  }
  applyReviewedSections(c,catalogue,at);
  for(const r of norwegianOperationalNotices111){
    const s=target(c,r),prior=target(old,r),next=expected(prior,r);assert.deepEqual(s,next);
    Object.assign(prior,next);
  }
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,
    ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  // The archival seed's old status proof was stale. Updating its exact
  // verified ongoing closure removes that synthetic hours review only;
  // the real current public schedule is unchanged and actual has no delta.
  assert.deepEqual([...bk].filter(k=>!ak.has(k)),seedFixture?["no-frognerbadet|hours"]:[]);
  assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  const once=structuredClone(c);applyReviewedSections(c,catalogue,at);assert.deepEqual(c,once);
  validateMarketCatalogue("no",c,true);
}
test("Dated AdO temporary 3m constraint and Frogner existing ongoing closure refinement only",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact current operating notes, no queue or unrelated change",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
test("Live exact operator pages verify only temporary or existing closure scope",{skip:!process.env.VOLTURA_LIVE_NORDIC},async()=>{
  for(const r of norwegianOperationalNotices111){
    const f=structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId)),s=f.sections.find(s=>s.id===r.sectionId);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===r.url),prior=structuredClone(s);
    const {fetchNordicSource}=await import("../scripts/nordic-source-resilience.mjs");
    const html=await fetchNordicSource(r.url,{retries:0});
    assert.throws(()=>applyNordicReviewedArticle(page,s,"<html></html>",at));assert.deepEqual(s,prior);
    const wrong=structuredClone(s);wrong.address="Other address";const unchanged=structuredClone(wrong);
    applyNordicReviewedArticle(page,wrong,html,at);assert.deepEqual(wrong,unchanged);
    applyNordicReviewedArticle(page,s,html,at);assert.deepEqual(s,expected(prior,r));
    const once=structuredClone(s);applyNordicReviewedArticle(page,s,html,at);assert.deepEqual(s,once);
  }
});
