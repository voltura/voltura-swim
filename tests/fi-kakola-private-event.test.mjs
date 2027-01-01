import test from "node:test";
import assert from "node:assert/strict";
import {kakolaEventPool,winterAccessEditions,winterDocument} from "../scripts/finnish-winter-access-hours.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";

const eventUrl="https://kakolaspa.fi/en/special-opening-hours/";
const eventHtml="<title>Special opening hours - Kakola Spa</title><article>January 13, 2027, 14:00–16:00; private event in the Spa from 16:00 onwards.</article>";
const main="<title>Kakola public hours</title><main>Ordinary public hours</main>";
const conditions="<title>Visitor conditions</title><main>Pool area closes 15 minutes before closing.</main>";
const original=winterAccessEditions.find(s=>s.id==="fi-kakola-spa");
const route=kakolaEventPool({...original,proof:winterDocument(main).digest,extraProof:winterDocument(conditions).digest},nordicPageFingerprint(eventHtml,eventUrl).digest);
const source={url:original.url,checkedAt:"2027-01-01T02:45:00Z"};
const prevSource={...source,checkedAt:"2026-12-31T12:00:00Z"};
const previous=route.parse(main,prevSource,route.id,{conditions});
const section={id:route.id,name:original.name,address:"Graniittilinnankatu 2 F, 20100 Turku",environment:"indoor",website:original.url,
  sources:{hours:prevSource,hoursSupplement:previous.hoursSupplement},hours:previous.hours,exceptions:previous.exceptions,
  visit:{links:[{title:"Regular",url:original.url}],notes:["Independent note"]}};
const facility={id:route.id,municipalityCode:original.code,sections:[section]};

test("Kakola private booking changes only January 13 and keeps last exit distinct from venue close",()=>{
  assert(route.matches(facility,section));
  assert(!route.matches(facility,{...section,address:"Different spa"}));
  assert(!route.matches(facility,{...section,sources:{...section.sources,hoursExceptions:{url:"https://another.example/notice"}}}));
  assert.throws(()=>route.parse(main,source,route.id,{conditions}));
  assert.throws(()=>route.parse(main,source,route.id,{conditions,event:eventHtml.replace("16:00","17:00")}));
  assert.throws(()=>route.parse(main,source,route.id,{conditions,event:eventHtml.replace("<article>","<article hidden>")}));
  assert.throws(()=>route.parse(main,source,route.id,{conditions:"Different rules",event:eventHtml}));
  const next=route.parse(main,source,route.id,{conditions,event:eventHtml});
  const special={from:"2027-01-13",to:"2027-01-13",intervals:[{start:840,end:945}]};
  assert.deepEqual(next.exceptions.filter(e=>e.from==="2027-01-13"),[special]);
  assert.deepEqual(next.exceptions.filter(e=>e.from!=="2027-01-13"),previous.exceptions);
  assert.deepEqual(next.hours[0].week,previous.hours[0].week);
  assert.deepEqual(next.hoursSupplement,{url:original.extraUrl,checkedAt:source.checkedAt});
  assert(route.ownsPrevious(section,next,source.checkedAt));
  assert(!route.ownsPrevious({...section,exceptions:[...section.exceptions,{...special,intervals:[]}]},next,source.checkedAt));
  assert(!route.ownsPrevious({...section,exceptions:[...section.exceptions,special]},next,source.checkedAt));
  const mutated={...structuredClone(section),hours:next.hours,exceptions:next.exceptions,sources:{...section.sources,hours:source}};
  route.applyDetails(facility,mutated,next);
  assert.deepEqual(mutated.sources.hoursExceptions,{url:eventUrl,checkedAt:source.checkedAt});
  assert(route.ownsPrevious(mutated,next,source.checkedAt));
  assert.equal(mutated.visit.links.length,2);
  route.applyDetails(facility,mutated,next);
  assert.equal(mutated.visit.links.length,2);
  const later={...source,checkedAt:"2027-01-14T05:00:00Z"};
  const expired=route.parse(main,later,route.id,{conditions});
  assert(!expired.exceptions.some(e=>e.from==="2027-01-13"));assert(route.ownsPrevious(mutated,expired,later.checkedAt));
  route.applyDetails(facility,mutated,expired);
  assert.equal(mutated.sources.hoursExceptions,undefined);assert.deepEqual(mutated.visit,section.visit);
});

test("Kakola event fetch is bounded to the live event and reuses an existing exact source read",async()=>{
  const results=new Map([[original.url,main],[original.extraUrl,conditions],[eventUrl,eventHtml]]);
  const reads=[];
  const priorPage=async url=>{reads.push(url);return results.get(url);};
  const fetchImpl=()=>{throw Error("No duplicate network request");};
  const [html,extra]=await route.readPages({fetchImpl,canStartSource:()=>false,source,priorPage});
  assert.equal(html,main);assert.equal(extra.event,eventHtml);
  assert.deepEqual(reads,[original.url,original.extraUrl,eventUrl]);
  reads.length=0;
  await route.readPages({fetchImpl,canStartSource:()=>false,source:{...source,checkedAt:"2027-01-14T11:00:00Z"},priorPage});
  assert.deepEqual(reads,[original.url,original.extraUrl]);
  await assert.rejects(route.readPages({fetchImpl,canStartSource:()=>false,source,priorPage:async url=>url===eventUrl?undefined:results.get(url)}),/deferred/);
});
