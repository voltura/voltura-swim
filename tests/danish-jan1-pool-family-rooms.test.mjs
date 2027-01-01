import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-01T10:18:00Z";
const ids=["dk-badeanstalten-spanien","dk-lyseng-svoemmebad","dk-gellerupbadet"];
function fixture(rule){
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{accessible:{available:null},relaxArea:{available:null},cafe:{available:null}},hours:null,pools:[],admission:[]};
  return [s,{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[s]}];
}
for(const id of ids)test(id+" exact named family room only",()=>{
  const rule=nordicVisitorReviews.get(id).find(r=>r.amenityGuidance?.relaxArea?.includes("opholdsrum")&&r.checkedAt.startsWith("2027-01-01T09:38"));
  assert.ok(rule);
  const [s,f]=fixture(rule);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed wording</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/opholdsrum.*(medbragt mad|medbragte mad).*([Ii]kke en café|ikke en café).*wellnesslounge/u);
  for(const key of ["hours","pools","admission","sources","visit"])assert.deepEqual(s[key],before[key]);
  assert.deepEqual(s.amenities.cafe,before.amenities.cafe);
  assert.deepEqual(s.amenities.accessible,before.amenities.accessible);
  s.address="Wrong facility";assert.equal(nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url),undefined);
});
test("Original Fisketorvet harbour bath mobility warning preserves prior visit scope and does not infer a broad negative",()=>{
  const rule=nordicVisitorReviews.get("dk-fisketorvet").find(r=>r.url.includes("m%C3%B8de-31052022"));
  const [s,f]=fixture(rule);
  s.visit.notes=[...rule.supplementalVisit.priorNotes];
  const before=structuredClone(s);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed wording</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.visit.notes.slice(0,2),before.visit.notes);
  assert.match(s.visit.notes[2],/2002.*manglende handicapadgang.*ingen lift.*stadig et projekt.*Andre handicaptilpasninger/u);
  assert.equal(s.visit.links[0].url,rule.url);
  for(const key of ["hours","pools","admission","sources","amenities"])assert.deepEqual(s[key],before[key]);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
});
