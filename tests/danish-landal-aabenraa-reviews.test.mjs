import test from "node:test";
import assert from "node:assert/strict";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicPoolReviews, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2026-12-31T10:25:00Z";
const source=r=>({url:r.url,checkedAt:now});
const recent=(map,id)=>map.get(id).find(r=>r.checkedAt==="2026-12-31T10:19:00.000Z");
test("Landal day-guest tariffs do not infer access or replace independent prices",()=>{
  for(const id of ["dk-landal-ronbjerg","dk-landal-seawest","dk-landal-sohojlandet"]){
    const rule=recent(nordicTicketReviews,id);
    const section={id,hours:[],visit:{notes:[rule.retiredPriceNote,"Independent safety guidance"]},sources:{visit:{url:rule.url,checkedAt:"2026-12-11T04:04:00Z"}}};
    const old=structuredClone(section.sources.visit);
    assert.equal(recordNordicTicket(section,rule,source(rule),true),true);
    assert.equal(section.admission[0].scope,"Dagsbillet til badeland");
    assert.deepEqual(section.visit.notes,["Independent safety guidance"]);
    assert.deepEqual(section.sources.visit,old);
    assert.deepEqual(section.hours,[]);
    assert.ok(section.admission[0].terms.some(t=>t.includes("Landal-appen")));
    if(id==="dk-landal-seawest"){
      assert.ok(section.admission[0].terms.some(t=>t.includes("modstridende")));
      assert.ok(section.admission[0].terms.some(t=>t.includes("pr. gæst og pr. armbånd")));
    }
    section.admission=[{url:"https://example.test/",checkedAt:"2026-12-31T10:00:00Z",title:"Independent tariff",scope:"Other",prices:["100 kr."],terms:[]}];
    assert.equal(recordNordicTicket(section,rule,source(rule),true),false);
  }
});
test("Bov and Tinglev use approximate large-basin temperature without touching lanes",()=>{
  for(const id of ["dk-bov-svoemmehal","dk-tinglev-svoemmehal"]){
    const rule=recent(nordicPoolReviews,id);
    const laneSource={url:"https://svomning.dk/haller/",checkedAt:"2026-12-07T16:03:28.976Z"};
    const s={id,pools:[{name:"25 m bassin",kind:"lap",length:25,lanes:6,lanesSource:laneSource}],sources:{poolMeasurements:laneSource}};
    assert.equal(recordNordicPoolReview(s,rule,source(rule),true),true);
    assert.equal(s.pools[0].temperatureApproximate,28);
    assert.equal(s.pools[0].temperature,undefined);
    assert.deepEqual(s.pools[0].lanesSource,laneSource);
    s.pools[0].temperatureApproximate=29;
    delete s.pools[0].temperatureSource;
    assert.equal(recordNordicPoolReview(s,rule,source(rule),true),false);
  }
});
test("Bov operator pause retires only the exact historical baby swimming claim",()=>{
  const rule=recent(nordicVisitorReviews,"dk-bov-svoemmehal"),prior=rule.withdraw.babysim;
  const old={available:true,source:{url:prior.url,checkedAt:prior.checkedAt}};
  const s={id:rule.sectionId,amenities:{babysim:structuredClone(old)},sources:{},visit:{notes:["Keep note"],links:[]}};
  assert.equal(recordNordicVisitorFacts(s,rule,source(rule),true),true);
  assert.deepEqual(s.amenities.babysim,{available:null,source:source(rule)});
  assert.deepEqual(s.visit.notes,["Keep note"]);
  assert.equal(s.visit.links[0].title,"Babysvømning holder pause – se status");
  s.amenities.babysim={...old,source:{...old.source,checkedAt:"2026-12-31T10:15:00Z"}};
  assert.equal(recordNordicVisitorFacts(s,rule,source(rule),true),false);
  assert.equal(s.amenities.babysim.available,true);
});
