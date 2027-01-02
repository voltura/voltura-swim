import assert from "node:assert/strict";
import test from "node:test";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {matchesFinnishVisitorReview,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
const id="fi-kuopion-saana",review=finnishVisitorReviews.find(r=>r.section===id),[cold,entry]=review.entries;
const now="2027-01-01T09:30:00Z";
function site(){const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,
  amenities:{sauna:{available:true}},hours:[{kind:"swim"}],exceptions:[],admission:[],pools:[],sources:{},visit:{notes:[],links:[]}};
  assert(recordFinnishVisitorFacts(section,cold,now));
  return {section,facility:{id,municipalityCode:review.code,sections:[section]}};
}
test("Saana completed warm pool measurement preserves the separate cold-water evidence",()=>{
  const {section,facility}=site(),prior=structuredClone(section);
  assert(matchesFinnishVisitorReview(review,facility,section));
  assert(!matchesFinnishVisitorReview(review,facility,{...section,address:"Another street"}));
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["dimensions"]);
  assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T09:00:00Z"));
  assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Different edition</title>",now));
  assert.deepEqual(section,prior);
  const html="<title>Exact completed basin</title><article>Independent dimensions.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(html,page.url).digest}};
  applyFinnishVisitorPage(proof,section,html,now);
  assert.deepEqual(section.pools,[prior.pools[0],{name:"Lämminvesiallas",kind:"leisure",length:4,width:2.5}]);
  assert.equal(section.poolCount,undefined);
  assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  for(const key of ["amenities","hours","exceptions","admission","visit"])assert.deepEqual(section[key],prior[key]);
  // The actual operator entry retains independent cold evidence when
  // its source digest is verified again after the geometry source changes.
  const next="2027-01-01T10:00:00Z";
  assert(recordFinnishVisitorFacts(section,cold,next,true));
  assert.equal(section.pools[0].temperatureSource.checkedAt,next);
  assert.equal(section.sources.poolMeasurements.checkedAt,now);
  applyFinnishVisitorPage(proof,section,html,"2027-01-01T10:01:00Z");
  assert.equal(section.sources.poolMeasurements.checkedAt,"2027-01-01T10:01:00Z");
  assert.equal(section.pools[0].temperatureSource.checkedAt,next);
});
test("Saana supplier cannot alter a changed prior inventory or overwrite newer geometry",()=>{
  const {section}=site();section.pools[0].temperature=[3,8];const original=structuredClone(section);
  assert(!recordFinnishVisitorFacts(section,entry,now));assert.deepEqual(section,original);
  const actual=site().section;assert(recordFinnishVisitorFacts(actual,entry,now));actual.pools[1].length=5;
  const newer=structuredClone(actual);assert(!recordFinnishVisitorFacts(actual,entry,"2027-01-02T09:30:00Z",true));
  assert.deepEqual(actual,newer);
});

test("AISTI current named heated infinity pool receives completed supplier geometry only",()=>{
  const id="fi-aisti-sauna-spa",review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.geometryPrior&&e.geometryPriorSource);
  const priorSource=structuredClone(entry.geometryPriorSource);
  const priorPool={...entry.geometryPrior[0],temperature:[29,29],temperatureSource:structuredClone(priorSource)};
  const section={id,name:review.name,website:review.website,environment:review.environment,address:review.address,reservationOnly:true,
    amenities:{},hours:[],exceptions:[],admission:[],pools:[priorPool],sources:{poolMeasurements:priorSource},visit:{notes:[],links:[]}};
  const facility={id,municipalityCode:review.code,sections:[section]},before=structuredClone(section);
  const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);assert.deepEqual(page.keys,["dimensions"]);
  const html="<title>Exact completed infinity pool</title><article>Independent dimensions.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(html,page.url).digest}};
  assert.throws(()=>applyFinnishVisitorPage(page,section,"<title>Changed supplier project</title>",now));assert.deepEqual(section,before);
  applyFinnishVisitorPage(proof,section,html,now);
  assert.deepEqual(section.pools,[{...before.pools[0],length:8,width:4}]);assert.equal(section.poolCount,undefined);
  assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  const mismatched=structuredClone(before);mismatched.pools[0].length=7;const expected=structuredClone(mismatched);
  applyFinnishVisitorPage(proof,mismatched,html,now);assert.deepEqual(mismatched,expected);
});
