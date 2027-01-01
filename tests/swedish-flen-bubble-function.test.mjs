import test from "node:test";
import assert from "node:assert/strict";
import { applyFlenReviewedBubbleFunction, flenBubbleFunctionNote, flenBubbleFunctionLinks } from "../scripts/flen-reviewed-bubble-function.mjs";
const fixture=()=> {
  const section={ id:"flens-simhall", name:"Flens simhall", address:"Hammarvallen 1–9", environment:"indoor",website:"https://flen.se/uppleva--gora/simhall", amenities:{hotTub:{available:true}},visit:{notes:["Current pool remains listed."],links:[]} };
  return [{id:section.id,name:"Flens simhall",operator:"Flens kommun",municipalityCode:"0482",sections:[section]},section];
};
test("Flen dated decisions warn of uncertain bubbles, without changing physical positive or creating closure",()=>{
  const [f,s]=fixture(); const before=structuredClone(s.amenities);
  applyFlenReviewedBubbleFunction(f,s,"2026-12-31");assert.equal(s.visit.notes.length,1);
  applyFlenReviewedBubbleFunction(f,s,"2027-01-01");applyFlenReviewedBubbleFunction(f,s,"2027-01-01");
  assert.deepEqual(s.visit.notes,["Current pool remains listed.",flenBubbleFunctionNote]);
  assert.deepEqual(s.visit.links,flenBubbleFunctionLinks);
  assert.deepEqual(s.amenities,before);
  assert.equal(s.closure,undefined);
  s.amenities.hotTub.available=false;
  applyFlenReviewedBubbleFunction(f,s,"2027-01-01");
  assert.deepEqual(s.visit.notes,["Current pool remains listed."]);
  assert.deepEqual(s.visit.links,[]);
});
test("Flen note never transfers across another venue, section or website",()=>{
  const [f,s]=fixture();
  for (const change of [{id:"other"},{website:"https://flen.se/"},{environment:"outdoor"},{address:"Elsewhere"}]) {
    const moved={...structuredClone(s),...change};
    applyFlenReviewedBubbleFunction(f,moved,"2027-01-01");
    assert.equal(moved.visit.notes.length,1);
  }
});

test("Flen dated warning is published on registered import even during operator outage", async()=>{
  const {importRegistered}=await import("../scripts/registered.mjs");
  const [f,s]=fixture();
  s.hours=[];s.notices=[];s.pools=[];s.sources={hours:{url:s.website,checkedAt:"2026-12-31T12:00:00Z"}};
  const out=await importRegistered(async()=>{throw Error("offline")},async()=>undefined,{facilities:[f]},"2027-01-01T10:26:00Z","2027-01-01");
  const published=out.flatMap(x=>x.sections).find(x=>x.id===s.id);
  assert.ok(published.visit.notes.includes(flenBubbleFunctionNote));
  assert.deepEqual(published.amenities.hotTub,{available:true});
});
