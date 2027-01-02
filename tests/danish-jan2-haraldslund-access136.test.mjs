import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {haraldslundAccess136Tuple,readHaraldslundAccess136} from "../scripts/danish-haraldslund-access136.mjs";
const rule=nordicVisitorReviews.get("dk-haraldslund-vand-og-kulturhus").find(r=>r.haraldslundAccess136);
const source={url:rule.url,checkedAt:rule.checkedAt},at="2027-01-02T06:30:00Z";
function dest(){
 const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
 const s={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{},amenities:{accessible:{available:null}},visit:{notes:["Prior visitor note"],links:[]},pools:[]};
 return [{id:rule.sectionId,name,operator,municipalityCode,sections:[s]},s];
}
test("Haraldslund shared reception route is visitor guidance only, not aquatic accessibility",async()=>{
 const [f,s]=dest();const route=nordicReviewedArticles("dk",f,at,true).find(p=>p.url===rule.url);
 assert.ok(route?.rules.includes(rule));assert.equal(route.readDocument,readHaraldslundAccess136);
 const prior=structuredClone(s);
 assert.equal(recordNordicVisitorFacts(s,rule,source,false,at),true);
 prior.visit.notes.push(rule.note);prior.visit.links.push(...rule.visitLinks);
 assert.deepEqual(s,prior);assert.match(rule.note,/ikke dokumentation for handicapomklædning/);
 assert.equal(recordNordicVisitorFacts(s,rule,source,false,at),false);
 assert.equal(nordicReviewedArticles("dk",f,rule.until,true).some(p=>p.url===rule.url),false);
 assert.throws(()=>applyNordicReviewedArticle(route,s,Buffer.from(JSON.stringify(["changed",...haraldslundAccess136Tuple])),at));
 const [,other]=dest();
 assert.equal(recordNordicVisitorFacts(other,rule,{...source,url:"https://incorrect.example/"},false,at),false);
 assert.equal(recordNordicVisitorFacts(other,rule,source,false,rule.until),false);
 other.address="Wrong facility";assert.equal(recordNordicVisitorFacts(other,rule,source,false,at),false);
 await assert.rejects(readHaraldslundAccess136("https://incorrect.example/",()=>{throw Error("unexpected fetch")}),/Wrong Haraldslund/);
 assert.deepEqual(other.amenities,{accessible:{available:null}});
});
