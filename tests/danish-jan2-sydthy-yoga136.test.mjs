import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const rule=nordicVisitorReviews.get("dk-sydthy").find(r=>r.sydthyYoga136);
const source={url:rule.url,checkedAt:rule.checkedAt};
const before="2027-01-02T06:30:00Z";
function dest(){
 const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
 const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{classes:{available:null},gym:{available:null}},visit:{notes:[],links:[]},pools:[]};
 return [{id:rule.sectionId,name,operator,municipalityCode,sections:[s]},s];
}
test("Sydthy booked group programme activates only at its first announced date",()=>{
 const [f,s]=dest();const route=nordicReviewedArticles("dk",f,rule.from,true).find(p=>p.url===rule.url);
 assert.ok(route?.rules.includes(rule));assert.equal(nordicReviewedArticles("dk",f,before,true).some(p=>p.url===rule.url),false);
 assert.equal(recordNordicVisitorFacts(s,rule,source,false,before),false);
 assert.deepEqual(s.amenities.classes,{available:null});
 assert.equal(recordNordicVisitorFacts(s,rule,source,false,rule.from),true);
 assert.deepEqual(s.amenities.classes,{available:true,source,validTo:"2027-05-21",guidance:rule.amenityGuidance.classes});
 assert.match(s.amenities.classes.guidance,/8. januar, 12. februar, 2. april og 21. maj 2027/);
 assert.deepEqual(s.amenities.gym,{available:null});
 assert.equal(nordicReviewedArticles("dk",f,rule.until,true).some(p=>p.url===rule.url),false);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<html><title>Sydthy Kurbad</title><body>Changed programme</body></html>",rule.from));
 for(const [r,src,date,mutate] of [
  [{...rule,digest:"changed"},source,rule.from,()=>{}],
  [rule,{...source,url:"https://incorrect.example/"},rule.from,()=>{}],
  [rule,source,rule.until,()=>{}],
  [rule,source,rule.from,x=>x.address="Wrong facility"],
  [rule,source,rule.from,x=>x.amenities.classes={available:false,source:{url:"https://independent.example/",checkedAt:before}}]
 ]){const [,b]=dest();mutate(b);const previous=structuredClone(b.amenities);assert.equal(recordNordicVisitorFacts(b,r,src,false,date),false);assert.deepEqual(b.amenities,previous);}
 s.address="Wrong place";assert.equal(nordicReviewedArticles("dk",f,rule.from,true).some(p=>p.url===rule.url),false);
});
