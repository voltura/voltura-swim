import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {senjahopenRepair122 as pin} from "../scripts/norwegian-2027-operational-notices.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
// Historical regression: isolate the precise article receipt before later independently reviewed tariff/visitor rules.
const before="2027-01-01T21:14:27.698Z",at="2027-01-01T21:14:27.700Z",source={url:pin.url,checkedAt:pin.checkedAt};
const find=c=>c.facilities.find(f=>f.id===pin.sectionId);
async function verify(c){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),f=find(c),s=f.sections[0],prior=find(old).sections[0],b=await collectionHealth(c,new Date(at));
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(pin)));
  assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(pin)));
  assert.ok(!nordicReviewedArticles("no",f,pin.until,true).some(p=>p.rules.includes(pin)));
  for(const mutate of [s=>s.address="Other address",s=>s.website="https://invalid.example/",s=>s.environment="mixed",s=>s.reservationOnly=true,s=>s.pools[0].length=25,s=>s.closure={text:"Other current independent closure"}]){
    const x=structuredClone(s);mutate(x);const unchanged=structuredClone(x);
    assert.equal(recordNordicVisitorFacts(x,pin,source),false);assert.deepEqual(x,unchanged);
  }
  assert.equal(recordNordicVisitorFacts(s,pin,{...source,checkedAt:before}),false);
  assert.equal(recordNordicVisitorFacts(s,pin,{...source,checkedAt:pin.until}),false);
  assert.equal(recordNordicVisitorFacts(s,{...pin,digest:"wrong"},source),false);
  assert.deepEqual(s,prior);
  // Scoped notice only; the independently dated article cannot establish
  // a definite current closure or change fee/operator/pool facts.
  applyReviewedSections(c,catalogue,at);
  prior.visit.notes.push(pin.note);
  prior.visit.links.push({title:pin.visitLinkTitle,url:pin.url});
  assert.deepEqual(s,prior);
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at));
  assert.deepEqual(a.queue,b.queue);
  const once=structuredClone(c);applyReviewedSections(c,catalogue,at);assert.deepEqual(c,once);
  validateMarketCatalogue("no",c);
}
test("Dated Senjahopen repair plan leaves ordinary pool status and unrelated facts unchanged",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact repair guidance only and zero queue change",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
