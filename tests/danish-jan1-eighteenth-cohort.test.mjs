import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-01T07:48:00Z";
const src={url:"https://independent.example/pool",checkedAt:"2026-12-01T00:00:00Z"};
function destination(rule,pools=[]){
 const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
 const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{poolMeasurements:src},pools:structuredClone(pools),
 amenities:{classes:{available:null}},visit:{notes:[],links:[]}};
 return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(facility,rule)=>nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url&&p.sectionId===rule.sectionId);
test("Skodsborg private pregnancy exercise basin is restricted, never the main swimming pool temperature",()=>{
 const rule=nordicPoolReviews.get("dk-skodsborg").find(r=>r.url==="https://skodsborg.dk/spaogfitness/gravidtraening/");
 const prior=[{name:"Svømmebassin",kind:"leisure",length:21}];
 const [f,s]=destination(rule,prior);assert.ok(route(f,rule).rules.includes(rule));
 const source={url:rule.url,checkedAt:at};
 assert.ok(recordNordicPoolReview(s,rule,source));assert.deepEqual(s.pools[0],prior[0]);
 assert.deepEqual(s.sources.poolMeasurements,src);
 assert.deepEqual(s.pools[1],{name:"Privat varmtvandsbassin (tilmeldt gravidtræning)",kind:"teaching",restricted:true,temperature:[33,33],temperatureSource:source});
 assert.equal(s.pools[0].temperature,undefined);
 assert.throws(()=>applyNordicReviewedArticle(route(f,rule),s,"<html><body>Changed wording</body></html>",at));
 const [,other]=destination(rule,[{name:"Other pool",kind:"lap"}]);assert.equal(recordNordicPoolReview(other,rule,source),false);
});
test("Ganløse classes require separate enrollment and are seasonal; no winter public access claim",()=>{
 const rule=nordicVisitorReviews.get("dk-ganloese-friluftsbad").find(r=>r.url==="https://ganlose-svom.dk/velkommen-i-klubben");
 const [f,s]=destination(rule);assert.ok(route(f,rule).rules.includes(rule));
 assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at}));
 assert.equal(s.amenities.classes.available,true);
 assert.match(s.amenities.classes.guidance,/Klubmedlemskab og særskilt tilmelding kræves/u);
 assert.match(s.amenities.classes.guidance,/vinterlukket/u);
 f.sections[0].address="Other address";assert.equal(route(f,rule),undefined);
});
