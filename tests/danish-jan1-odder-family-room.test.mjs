import test from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";

test("Odder current family seating is scoped to poolside and occasionally unavailable common room",()=>{
  const at="2027-01-01T10:48:00Z",id="dk-spektrum-odder-svoemmehal";
  const rule=nordicVisitorReviews.get(id).find(r=>r.amenityGuidance?.relaxArea?.includes("siddemiljøer til pauser"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{relaxArea:{available:null},cafe:{available:null},accessible:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed seating policy</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/siddemiljøer til pauser og amning.*mikroovn og elkedel.*lejlighedsvis være udlejet.*ikke en dokumenteret wellnesslounge eller caféservering/u);
  for(const k of ["cafe","accessible"])assert.deepEqual(s.amenities[k],before.amenities[k]);
  for(const k of ["hours","exceptions","pools","admission","sources","visit"])assert.deepEqual(s[k],before[k]);
});


test("Præstemosen named public loan accordion records summer sun loungers only",()=>{
  const at="2027-01-01T10:48:00Z",id="dk-hvidovre-friluftsbad";
  const rule=nordicVisitorReviews.get(id).find(r=>r.url.endsWith("/salg-and-udlaan"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:[],links:[]},amenities:{relaxArea:{available:null},cafe:{available:null}},hours:[],exceptions:[],pools:[],admission:[]};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const make=(head,label,key,body)=>'<div class="section"><div class="section-header"><span role="button" aria-controls="'+key+'">'+head+'</span></div><div class="section-body" id="'+key+'"><div role="tabpanel" aria-hidden="true" aria-label="'+label+'">'+body+'</div></div></div>';
  const loan=make("Udlån","Udlån","loan","Solvogne; som venligst skal sættes på plads efter brug.");
  const other=make("Salg","Salg","sale","Private hidden text");
  const html='<title>Salg og udlån</title><div class="accordion-and-tabs">'+loan+other+'</div>';
  const fingerprint=reviewedArticleFingerprint(html,rule.url);
  assert.match(fingerprint.text,/Solvogne/);
  assert.doesNotMatch(fingerprint.text,/Private hidden text/);
  assert.notEqual(reviewedArticleFingerprint(html.replace("Solvogne","Andre varer"),rule.url).digest,fingerprint.digest);
  for(const changed of [html.replace('aria-label="Udlån"','aria-label="Andet"'),html.replace('id="loan"','id="wrong"'),html.replace(loan,loan+loan),html.replace('role="button" aria-controls="loan"','role="button" aria-controls="loan" disabled')])assert.throws(()=>reviewedArticleFingerprint(changed,rule.url));
  const before=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.guidance,/solvogne til udendørs afslapning.*i badesæsonen.*ingen indendørs wellnesslounge/u);
  assert.deepEqual(s.amenities.cafe,before.amenities.cafe);
  for(const k of ["hours","exceptions","pools","admission","sources","visit"])assert.deepEqual(s[k],before[k]);
});

test("Helsingør completed physically adapted changing does not remove current ventilation closure",()=>{
  const at="2027-01-01T10:48:00Z",id="dk-helsingoer-svoemmearena";
  const rule=nordicVisitorReviews.get(id).find(r=>r.url.includes("sweco.dk"));
  const [name,operator,municipalityCode,sname,address,environment,reservationOnly]=rule.destination;
  const s={id,name:sname,address,environment,reservationOnly,website:rule.website,sources:{},visit:{notes:["Current ventilation closure"],links:[]},amenities:{accessible:{available:null}},hours:[],exceptions:[],pools:[],admission:[],closure:{from:"2027-01-01",to:"2027-01-01",text:"Closed for ventilation work",url:"https://helsingor.halbooking.dk/newlook/default.asp?pid=02"}};
  const page=nordicReviewedArticles("dk",{id,name,operator,municipalityCode,sections:[s]},at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.includes(rule));
  const before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<html><body>Changed building project</body></html>",at));
  assert.deepEqual(s,before);
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/handicap-\/familieomklædning.*ikke dokumenteret trinløs adgang til vand, lift.*midlertidigt lukket pga. ventilation/u);
  for(const k of ["hours","exceptions","pools","admission","sources","visit","closure"])assert.deepEqual(s[k],before[k]);
});
