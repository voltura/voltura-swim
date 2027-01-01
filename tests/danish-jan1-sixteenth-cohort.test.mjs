import test from "node:test";
import assert from "node:assert/strict";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {jesperhusGeometryReview,jesperhusGeometryFingerprint,jesperhusGeometryUrl} from "../scripts/danish-jesperhus-geometry.mjs";
const at="2027-01-01T07:18:00Z";
const get=id=>nordicPoolReviews.get(id).find(r=>r.checkedAt.startsWith("2027-01-01T06:4"));
const owner="https://www.jesperhus.dk/aktiviteter/feriecenter/badeland/";
const source={url:owner,checkedAt:"2026-12-30T06:03:49.266Z"};
const prior=[
 {name:"Børnebassin",kind:"leisure",temperature:[28,28],temperatureSource:source},
 {name:"Soppebassin",kind:"leisure",temperature:[32,32],temperatureSource:source},
 {name:"Spabad",kind:"leisure",temperatureApproximate:37,temperatureSource:source},
];
function destination(rule,pools,previous){
 const [name,operator,municipalityCode,sectionName,address,environment,reservationOnly]=rule.destination;
 const section={id:rule.sectionId,name:sectionName,address,environment,reservationOnly,website:rule.website,sources:{poolMeasurements:structuredClone(previous)},pools:structuredClone(pools)};
 return [{id:rule.facilityId??rule.sectionId,name,operator,municipalityCode,sections:[section]},section];
}
const route=(facility,rule)=>nordicReviewedArticles("dk",facility,at,true).find(p=>p.url===rule.url&&p.sectionId===rule.sectionId);
const geometryAt="2027-01-01T08:48:00Z";
const html="<html><head><title>Swimming Facilities | AQUA-TEKNIK A/S</title></head><body><h1>Swimming Facilities</h1>"+
 "<div class='backRef'>Further references</div><div class='refPop'><div class='refPopWrap'><h3>Jesperhus Feriepark</h3>"+
 "<p>Projektering, levering og installation af komplette vandbehandlingsanlæg for 2 eksisterende bassiner i forbindelse med energioptimering.</p>"+
 "<ul><li>Bassin 1 25 m Bassin</li><li>Bassin 2 Børnebassin</li></ul><p>Unchanged unrelated equipment.</p></div></div></body></html>";

test("Jesperhus exact primary contractor geometry replaces restricted predecessor; no lane assumption",()=>{
 const rule=jesperhusGeometryReview;
 const fp=jesperhusGeometryFingerprint(html,jesperhusGeometryUrl);
 assert.equal(fp.digest,rule.digest);
 assert.equal(jesperhusGeometryFingerprint(html.replace("Unchanged","Changed"),jesperhusGeometryUrl).digest,fp.digest);
 for(const changed of [
   html.replace("Jesperhus Feriepark","Other Feriepark"),html.replace("25 m Bassin","50 m Bassin"),
   html.replace("Børnebassin","Andet bassin"),html.replace("<ul>","<ul hidden>"),
   html.replace("<li>Bassin 1","<li style='display:none'>Bassin 1"),
   html.replace("Further references","Other references"),html.replace("</head>","<meta http-equiv='refresh' content='0;url=https://example.com'></head>"),
   html.replace("</ul>","<li>Other basin</li></ul>"),
 ])assert.throws(()=>jesperhusGeometryFingerprint(changed,jesperhusGeometryUrl));
 assert.throws(()=>jesperhusGeometryFingerprint(html,"https://example.com/"));
 const [facility,section]=destination(rule,prior,source);
 const page=nordicReviewedArticles("dk",facility,geometryAt,true).find(p=>p.url===rule.url&&p.sectionId===rule.sectionId);
 assert.ok(page.rules.includes(rule));
 assert.ok(!nordicReviewedArticles("dk",facility,geometryAt,true).some(p=>p.url.includes("svmmetider-1cb.dk")));
 applyNordicReviewedArticle(page,section,html,geometryAt);
 assert.deepEqual(section.pools.slice(0,3),prior);
 assert.deepEqual(section.pools[3],{name:"Svømmebassin",kind:"lap",length:25});
 assert.deepEqual(section.sources.poolMeasurements,{url:rule.url,checkedAt:geometryAt});
 const next="2027-01-02T07:18:00Z";
 applyNordicReviewedArticle(page,section,html,next);
 assert.deepEqual(section.pools.slice(0,3),prior);
 assert.equal(section.sources.poolMeasurements.checkedAt,next);
 const tRule=nordicPoolReviews.get(rule.sectionId).find(r=>r.url===owner);
 const geometrySource=structuredClone(section.sources.poolMeasurements);
 assert.equal(recordNordicPoolReview(section,tRule,{url:owner,checkedAt:next},true),true);
 assert.equal(section.pools[0].temperatureSource.checkedAt,next);
 assert.deepEqual(section.sources.poolMeasurements,geometrySource);
 assert.equal(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:"2027-01-03T07:18:00Z"},true),true);
 assert.equal(section.pools[0].temperatureSource.checkedAt,next);
 const newer=structuredClone(section);newer.pools[3].lanes=5;
 assert.equal(recordNordicPoolReview(newer,rule,{url:rule.url,checkedAt:next},true),false);
 const wrong=destination(rule,prior,{...source,checkedAt:"2027-01-01T00:00:00Z"})[1];
 assert.equal(recordNordicPoolReview(wrong,rule,{url:rule.url,checkedAt:geometryAt},true),false);
 const retired={url:"https://xn--svmmetider-1cb.dk/facilitet/?id=176",checkedAt:"2027-01-01T06:57:20.770Z"};
 const previous=[...prior,{name:"Svømmebassin",kind:"lap",length:25,lanes:6,lanesSource:retired}];
 const [,legacy]=destination(rule,previous,retired);
 assert.ok(recordNordicPoolReview(legacy,rule,{url:rule.url,checkedAt:rule.checkedAt}));
 assert.deepEqual(legacy.pools, [...prior,{name:"Svømmebassin",kind:"lap",length:25}]);
 assert.deepEqual(legacy.sources.poolMeasurements,{url:rule.url,checkedAt:rule.checkedAt});
 const independent=destination(rule,previous,retired)[1];
 independent.pools[3].lanesSource={url:"https://independent.example/",checkedAt:geometryAt};
 assert.equal(recordNordicPoolReview(independent,rule,{url:rule.url,checkedAt:geometryAt}),false);
});

test("Landal layout updates preserve exact prior pools and reject independent changes",()=>{
 const rule=get("dk-landal-ronbjerg");
 const old={url:"https://www.landal.dk/park/ronbjerg/dagsgaester/boernefoedselsdag",checkedAt:"2026-12-11T04:04:00.000Z"};
 const [facility,section]=destination(rule,rule.unmeasuredPrior,old);
 assert.ok(route(facility,rule).rules.includes(rule));
 const src={url:rule.url,checkedAt:at};
 assert.equal(recordNordicPoolReview(section,rule,src),true);
 assert.deepEqual(section.pools,[...rule.unmeasuredPrior,{name:"Konkurrencebassin",kind:"lap",length:25}]);
 assert.deepEqual(section.sources.poolMeasurements,src);
 assert.equal(recordNordicPoolReview(section,rule,{url:rule.url,checkedAt:"2027-01-02T07:18:00Z"},true),true);
 for(const [p,o] of [[[{name:"Other",kind:"leisure"},rule.unmeasuredPrior[1]],old],[rule.unmeasuredPrior,{...old,checkedAt:"2026-12-12T00:00:00Z"}]]){
  const [,wrong]=destination(rule,p,o);assert.equal(recordNordicPoolReview(wrong,rule,src),false);
 }
 const depth=get("dk-landal-sohojlandet");
 const [f,s]=destination(depth,depth.geometryPrior,depth.geometryPriorSource);
 assert.ok(route(f,depth).rules.includes(depth));
 const oldTemperature={url:"https://independent.example/pool",checkedAt:"2026-12-31T00:00:00Z"};
 s.pools[0].temperature=[28,28];s.pools[0].temperatureSource=oldTemperature;
 assert.equal(recordNordicPoolReview(s,depth,{url:depth.url,checkedAt:at}),true);
 assert.deepEqual(s.pools[0].depth,[1.9,1.9]);assert.deepEqual(s.pools[0].temperatureSource,oldTemperature);
 assert.equal(s.pools[0].length,25);
 const [,wrong]=destination(depth,depth.geometryPrior,{...depth.geometryPriorSource,checkedAt:"2027-01-01T00:00:00Z"});
 wrong.pools[0].length=26;
 assert.equal(recordNordicPoolReview(wrong,depth,{url:depth.url,checkedAt:at}),false);
});


test("Ugerløse recurring club instruction is venue-specific and explicitly seasonal, not live winter availability",()=>{
 const rule=nordicVisitorReviews.get("dk-ugerloese-friluftsbad").find(r=>r.checkedAt.startsWith("2027-01-01T07:05"));
 const [facility,section]=destination(rule,[],null);
 delete section.sources.poolMeasurements;section.amenities={classes:{available:null}};section.visit={notes:[],links:[]};
 const page=route(facility,rule);
 assert.ok(page.rules.includes(rule));
 assert.equal(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:at}),true);
 assert.equal(section.amenities.classes.available,true);
 assert.match(section.amenities.classes.guidance,/vinterlukket; 2027-holdplan, tilmelding og priser er endnu ikke offentliggjort/u);
 const altered=structuredClone(facility);altered.sections[0].address="Other address";
 assert.equal(route(altered,rule),undefined);
});
