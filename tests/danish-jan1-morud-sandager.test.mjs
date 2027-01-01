import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-01T11:18:00Z";
function exact(rule,notes=[]){
  const id=rule.sectionId,[name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes,links:[]},amenities:{classes:{available:null},relaxArea:{available:null},sauna:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed venue proof</body></html>",at));
  assert.deepEqual(s,before);
  assert.equal(nordicReviewedArticles("dk",{...f,name:"Other facility"},at,true).some(p=>p.url===rule.url),false);
  return s;
}
for(const [field,scope] of [["classes","2. til 7. klasse"],["relaxArea","græsarealet i badeområdet"]]){
  test("Morud "+field+" is exact seasonal scope, not general public class or wellness",()=>{
    const rule=nordicVisitorReviews.get("dk-morud-friluftsbad").find(r=>r.amenityGuidance?.[field]?.includes(scope));
    const s=exact(rule,["Existing seasonal note"]);
    assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.equal(s.amenities[field].available,true);
    assert.ok(s.amenities[field].guidance.includes(scope));
    assert.equal(s.amenities.sauna.available,null);
    assert.deepEqual(s.hours,[]);
    assert.deepEqual(s.admission,[]);
    assert.deepEqual(s.visit.notes,["Existing seasonal note"]);
  });
}
test("Sandager agreed week32 programme remains a dated note, retains conflicting day-guest access, no typed hours",()=>{
  const rule=nordicVisitorReviews.get("dk-sandager-naes-badeland").find(r=>r.url.endsWith("/praktisk/info/aabningstider/"));
  const prior=[...rule.supplementalVisit.priorNotes],s=exact(rule,[...prior]);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.visit.notes.slice(0,prior.length),prior);
  assert.match(s.visit.notes.at(-1),/uge 32 \(9.–15. august\)/u);
  assert.match(s.visit.notes.at(-1),/uge 27–31 er dagsadgang uafklaret/u);
  assert.deepEqual(s.hours,[]);
  assert.deepEqual(s.exceptions,[]);
  assert.equal(s.amenities.relaxArea.available,null);
});

test("Fisketorvet historical recurring coached crawl course does not import expired timetable",()=>{
  const rule=nordicVisitorReviews.get("dk-fisketorvet").find(r=>r.amenityGuidance?.classes?.includes("100 m crawl"));
  const s=exact(rule,["Current access barriers"]);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.classes.available,true);
  assert.match(s.amenities.classes.guidance,/18\+.*100 m crawl/u);
  assert.match(s.amenities.classes.guidance,/tidligere sæson/u);
  assert.deepEqual(s.hours,[]);
  assert.deepEqual(s.admission,[]);
  assert.deepEqual(s.visit.notes,["Current access barriers"]);
});

test("Ruds Vedby completed biological bathing grounds have scoped sunny rest areas",()=>{
  const rule=nordicVisitorReviews.get("dk-ruds-vedby-friluftsbad").find(r=>r.amenityGuidance?.relaxArea?.includes("trædæk"));
  const s=exact(rule,["Existing seasonal note"]);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/udendørs sæsonbestemte hvilearealer/u);
  assert.match(s.amenities.relaxArea.guidance,/ikke dokumenterede liggestole/u);
  assert.equal(s.amenities.sauna.available,null);
  assert.deepEqual(s.hours,[]);
});
