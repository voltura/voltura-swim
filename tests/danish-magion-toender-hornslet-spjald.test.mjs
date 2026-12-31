import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
test("each current named tariff retains the correct customer and activity conditions",()=>{
  for(const id of ["dk-grindsted-svoemmehal","dk-toender-svoemmehal","dk-hornslet-svoemmehal","dk-spjald-fritidscenter"]){
    const r=nordicTicketReviews.get(id)[0],s={id,admission:[structuredClone(r.previous)]};
    assert.ok(recordNordicTicket(s,r,{url:r.url,checkedAt:r.checkedAt},true),id);
    assert.ok(s.admission[0].prices.length>r.previous.prices.length);
    assert.ok(r.previous.prices.every(p=>s.admission[0].prices.includes(p)));
    const bad={id,admission:[{...r.previous,terms:["Independent confirmation"]}]};
    assert.equal(recordNordicTicket(bad,r,{url:r.url,checkedAt:r.checkedAt},true),false);
    if(id.includes("spjald"))assert.ok(s.admission[0].terms.some(x=>x.includes("særskilt")));
    if(id.includes("grindsted"))assert.ok(s.admission[0].terms.some(x=>x.includes("tre år")));
    if(id.includes("toender"))assert.ok(s.admission[0].terms.some(x=>x.includes("ikke hold")));
    if(id.includes("hornslet"))assert.ok(s.admission[0].terms.some(x=>x.includes("ferieplan")));
  }
});
test("Grindsted maximum depth is not a guessed depth range; exact previous geometry source required",()=>{
  const r=nordicPoolReviews.get("dk-grindsted-svoemmehal").at(-1),s={id:r.sectionId,pools:structuredClone(r.geometryPrior),sources:{poolMeasurements:structuredClone(r.geometryPriorSource)}};
  const evidence={url:"https://example.org/independent",checkedAt:"2026-12-31T13:30:00Z"};
  Object.assign(s.pools[0],{lanes:6,lanesSource:evidence,temperature:[27.5,27.5],temperatureSource:evidence});
  const source={url:r.url,checkedAt:r.checkedAt};
  assert.ok(recordNordicPoolReview(s,r,source,true));
  assert.equal(s.pools[0].depth,undefined);assert.equal(s.pools[0].depthMaximum,4);assert.equal(s.pools[1].depthMaximum,0.9);
  assert.equal(s.pools[0].width,12.5);assert.equal(s.pools[1].width,6);
  assert.deepEqual(s.pools[0].lanesSource,evidence);assert.deepEqual(s.pools[0].temperatureSource,evidence);
  const bad={id:r.sectionId,pools:structuredClone(r.geometryPrior),sources:{poolMeasurements:evidence}};
  assert.equal(recordNordicPoolReview(bad,r,source,true),false);
});
test("MAGION accepts companion certificates, without transforming a historic lift caveat into live access assurance",()=>{
  const r=nordicVisitorReviews.get("dk-grindsted-svoemmehal").find(r=>r.supplementalVisit);
  const prior=r.supplementalVisit;
  const s={id:r.sectionId,sources:{visit:structuredClone(prior.prior)},amenities:{},visit:{notes:structuredClone(prior.priorNotes),links:[]}};
  assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt},true));
  assert.ok(s.visit.notes.includes(prior.note));assert.ok(s.visit.notes.some(n=>n.includes("Polio fra 2019")));
  assert.deepEqual(s.sources.visit,prior.prior);assert.equal(s.amenities.accessible,undefined);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt},true),false);
});
