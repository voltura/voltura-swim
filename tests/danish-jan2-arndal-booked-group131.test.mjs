import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const rule=nordicVisitorReviews.get("dk-arndal-spa").find(r=>r.arndalBookedGroup131);
const at="2027-01-02T04:00:00Z";
const source={url:rule.url,checkedAt:rule.checkedAt};
function dest(){
  const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
  const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{gym:{available:true}},visit:{notes:[],links:[]},pools:[]};
  return [{id:rule.sectionId,name,operator,municipalityCode,sections:[s]},s];
}
test("Arndal 50+ separately booked on-site coaching is not membership-only evidence",()=>{
  const [f,s]=dest();const route=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
  assert.ok(route?.rules.includes(rule));assert.equal(recordNordicVisitorFacts(s,rule,source,false,at),true);
  assert.deepEqual(s.amenities.classes,{available:true,source,validTo:"2027-01-31",guidance:rule.amenityGuidance.classes});
  assert.match(s.amenities.classes.guidance,/50\+.*på land.*ikke vandgymnastik/);
  assert.deepEqual(s.amenities.gym,{available:true});
  assert.equal(nordicReviewedArticles("dk",f,rule.until,true).some(p=>p.url===rule.url),false);
  assert.throws(()=>applyNordicReviewedArticle(route,s,"<html><title>Body Boot Camp 50+ - Arndal Spa</title><body>Changed programme</body></html>",at));
  for(const [r,src,date,mutate] of [
    [{...rule,digest:"changed"},source,at,()=>{}],
    [rule,{...source,url:"https://incorrect.example/"},at,()=>{}],
    [rule,source,rule.until,()=>{}],
    [rule,source,at,x=>x.address="Wrong facility"],
    [rule,source,at,x=>x.amenities.classes={available:false,source:{url:"https://independent.example/",checkedAt:at}}]
  ]){const [,b]=dest();mutate(b);const previous=structuredClone(b.amenities);assert.equal(recordNordicVisitorFacts(b,r,src,false,date),false);assert.deepEqual(b.amenities,previous);}
  s.address="Wrong place";assert.equal(nordicReviewedArticles("dk",f,at,true).some(p=>p.url===rule.url),false);
  const old=nordicVisitorReviews.get("dk-arndal-spa").find(r=>r.checkedAt.startsWith("2027-01-01T06:03"));
  assert.equal(old.amenities?.classes,undefined);
});
