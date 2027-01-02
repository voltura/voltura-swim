import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyTromsoObservedTariff143,tromsoObservedTariff143 as t,tromsoObservedOffers143} from "../scripts/norwegian-tromso-observed-tariff143.mjs";
import {daleCurrentTariff143 as d,daleTariffObserved143} from "../scripts/norwegian-dale-current-tariff143.mjs";
import {applyNordicTicketReview,nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {admissionVisible} from "../src/model.ts";
const at="2027-01-02T10:00:00Z";
const get=id=>seed.facilities.find(f=>f.id===id);
const entry=f=>({facility:f,section:f.sections[0]});
test("Tromsøbadet exact Norwegian rendered price panels replace only the obsolete English edition with separately sourced products",()=>{
 const f=get(t.sectionId),v=structuredClone(f),s=v.sections[0];s.admission=[structuredClone(t.previous)];
 const before=structuredClone(s);
 assert.equal(applyTromsoObservedTariff143("no",v,s,entry(f),at),true);
 assert.deepEqual(s.admission,tromsoObservedOffers143);
 assert.match(s.admission[0].prices[0],/221 kr/);assert.match(s.admission[0].prices[1],/260 kr/);
 assert.match(s.admission[1].prices[0],/2 004 kr/);
 assert.ok(s.visit.links.some(x=>x.url===t.announcement.url));
 before.admission=s.admission;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyTromsoObservedTariff143("no",v,s,entry(f),at),false);
 const old=nordicTicketReviews.get(t.sectionId)[0];
 assert.equal(old.until,"2026-12-31T23:00:00Z");
 assert.ok(!nordicReviewedArticles("no",v,at,true).some(p=>p.rules.includes(old)));
 assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:at},true),false);
 assert.equal(applyNordicTicketReview("no",v,s,entry(f),at),false);
 assert.deepEqual(s,before);
});
test("Tromsø attestation rejects wrong identity, unknown or independent receipts, and expired observation without restamp",()=>{
 const f=get(t.sectionId);
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>{s.admission[0].prices=["Independent correction"];},at],[(v,s)=>{s.admission.push({...t.previous,url:"https://other.example/"});},at],[(v,s)=>s.admission[0].checkedAt="2027-01-02T06:00:00Z",at],[()=>{},"2027-01-02T05:30:00Z"],[()=>{},t.until]]){
  const v=structuredClone(f),s=v.sections[0];s.admission=[structuredClone(t.previous)];mut(v,s);const before=structuredClone(s);
  assert.equal(applyTromsoObservedTariff143("no",v,s,entry(f),time),false);assert.deepEqual(s,before);
 }
 assert.equal(admissionVisible(tromsoObservedOffers143[0],new Date(at)),true);
 assert.equal(admissionVisible(tromsoObservedOffers143[0],new Date("2027-01-03T07:00:00Z")),false);
});
test("Dale current municipality adult and concession rates plus passes; exact old successor only",()=>{
 const f=get(d.sectionId),v=structuredClone(f),s=v.sections[0];s.admission=[structuredClone(d.previous)];
 const before=structuredClone(s);
 assert.equal(applyNordicTicketReview("no",v,s,entry(f),at),true);
 assert.deepEqual(s.admission,[{url:d.url,checkedAt:d.checkedAt,...d.offer}]);before.admission=s.admission;assert.deepEqual(s,before);
 const old=nordicTicketReviews.get(d.sectionId).find(x=>x!==d);
 assert.equal(old.until,daleTariffObserved143);assert.ok(!nordicReviewedArticles("no",v,at,true).some(p=>p.rules.includes(old)));
 assert.equal(recordNordicTicket(s,old,{url:old.url,checkedAt:at},true),false);
 assert.equal(recordNordicTicket(s,d,{url:d.url,checkedAt:"2027-01-02T11:00:00Z"},true),true);
 assert.equal(s.admission[0].checkedAt,"2027-01-02T11:00:00Z");s.admission[0].prices=["Independent correction"];const independent=structuredClone(s);
 assert.equal(recordNordicTicket(s,d,{url:d.url,checkedAt:"2027-01-02T12:00:00Z"},true),false);assert.deepEqual(s,independent);
});
test("whole static review applies both exact current rates without a network request",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 assert.deepEqual(actual.facilities.find(f=>f.id===t.sectionId).sections[0].admission,tromsoObservedOffers143);
 assert.deepEqual(actual.facilities.find(f=>f.id===d.sectionId).sections[0].admission,[{url:d.url,checkedAt:d.checkedAt,...d.offer}]);
});
