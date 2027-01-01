import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
test("Tilst 2027 programme preserves existing guidance and does not imply opening on a specific date",()=>{
  const at="2027-01-01T10:18:00Z",id="dk-tilst-skole-svoemmehal";
  const rule=nordicVisitorReviews.get(id).find(r=>r.url.endsWith("TeamNameID=1436"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{visit:rule.supplementalVisit.prior},visit:{notes:[...rule.supplementalVisit.priorNotes],links:[]},amenities:{},hours:[],exceptions:[],pools:[],admission:[]};
  const f={id,name,operator,municipalityCode,sections:[s]};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed wording</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.deepEqual(s.visit.notes.slice(0,3),before.visit.notes);
  assert.match(s.visit.notes[3],/4. januar–20. juni 2027.*onsdag kl. 19–21 og lørdag kl. 11–12.50.*søndag 9–10.*ikke på lukkedage.*kontrollere den ønskede dato/u);
  for(const k of ["hours","exceptions","pools","admission","sources","amenities"])assert.deepEqual(s[k],before[k]);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
  assert.equal(nordicReviewedArticles("dk",f,"2027-06-21T00:00:00Z",true).find(p=>p.url===rule.url),undefined);
});

test("Ganløse operator's explicit solstole and parasols establish seasonal outdoor relaxation only",()=>{
  const at="2027-01-01T10:18:00Z",id="dk-ganloese-friluftsbad";
  const rule=nordicVisitorReviews.get(id).find(r=>r.amenityGuidance?.relaxArea?.includes("solstole, parasoller"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{relaxArea:{available:null},cafe:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/solstole, parasoller.*udendørs afslapning i badesæsonen.*ikke en indendørs wellnesslounge/u);
  assert.deepEqual(s.amenities.cafe,before.amenities.cafe);
  for(const k of ["hours","exceptions","pools","admission","sources","visit"])assert.deepEqual(s[k],before[k]);
});
