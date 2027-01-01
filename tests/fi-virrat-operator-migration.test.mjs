import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
const review=finnishVisitorReviews.find(r=>r.section==="fi-kalettoman-talviuintipaikka-virrat"),entry=review.entries[0],at="2027-01-01T01:10:00.000Z";
function setup(){
  const s={id:review.section,name:review.name,website:review.website,environment:review.environment,
    hours:[],notices:[],exceptions:[],admission:[],pools:[],
    amenities:{sauna:{available:null},divingTower:{available:true,source:{url:review.website,checkedAt:"2026-12-13T12:00:00.000Z"}}},
    sources:{facts:structuredClone(entry.priorListing)},
    visit:{notes:[...entry.priorNotes],links:[{title:"Saunavuorot ja sisäänpääsy",url:review.website}]}};
  const f={id:review.section,municipalityCode:review.code,sections:[s]};
  return {s,f,c:{market:"fi",facilities:[f]}};
}
test("exact city crosswalk migrates the real winter-swim operator, missing street, and sauna only",()=>{
  const {s,f,c}=setup(),before=structuredClone(s);
  assert(applyFinnishVisitorFacts(c,at));
  assert.equal(s.website,entry.url);
  assert.equal(s.address,entry.correctedAddress);
  assert.deepEqual(s.sources.address,{url:entry.url,checkedAt:entry.checkedAt});
  assert.deepEqual(s.amenities.divingTower,before.amenities.divingTower);
  assert.equal(s.amenities.sauna.available,true);
  assert.deepEqual(s.visit.notes,[entry.note]);
  assert.deepEqual(s.visit.links,[{title:"Saunavuorot ja sisäänpääsy",url:entry.url}]);
  assert.deepEqual(s.hours,[]);assert.deepEqual(s.admission,[]);
  assert(finnishVisitorPages("fi",f,at,true).some(p=>p.url===entry.url));
  assert.equal(applyFinnishVisitorFacts(c,at),false);
});
test("another street, independent visitor info or mismatched dated listing stays protected",()=>{
  const {s,c}=setup();s.address="Other address";assert.equal(applyFinnishVisitorFacts(c,at),false);
  const a=setup(),other={url:"https://another.operator.example/",checkedAt:at};a.s.sources.address=other;a.s.sources.visit=other;a.s.visit.notes=["Newer visitor information"];
  a.s.sources.facts=other;
  a.s.amenities.sauna={available:false,source:other};
  applyFinnishVisitorFacts(a.c,at);
  assert.equal(a.s.website,review.website);
  assert.equal(a.s.address,undefined);
  assert.deepEqual(a.s.sources.address,other);assert.deepEqual(a.s.visit.notes,["Newer visitor information"]);assert.equal(a.s.amenities.sauna.available,false);
});
