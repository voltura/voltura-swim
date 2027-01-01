import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities,icelandOperatorPools} from "../scripts/iceland-operator-reviews.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";

const date="2027-01-01T02:45:00.000Z";
const target=id=>{const f=structuredClone(seed.facilities.find(i=>i.sections.some(s=>s.id===id)));return [f,f.sections.find(s=>s.id===id)];};

test("Lágafellslaug's shared hot-tub temperature range does not replace lap or paddling-pool data",()=>{
  const [f,s]=target("is-lagafellslaug"),rule=icelandOperatorPools.find(r=>r.sectionId===s.id&&r.url==="https://laug.is/laug/lagafellslaug");
  assert.ok(rule);
  const old=structuredClone(s.pools),source={url:rule.url,checkedAt:rule.checkedAt};
  assert.ok(recordNordicPoolReview(s,rule,source));
  assert.deepEqual(s.pools.slice(0,old.length),old);
  assert.deepEqual(s.pools.slice(old.length),["Hefðbundinn heitur pottur 1","Hefðbundinn heitur pottur 2"].map(name=>({name,kind:"leisure",temperatureRangeApproximate:[40,42],temperatureSource:source})));
  assert.equal(recordNordicPoolReview(s,rule,source),false);
  assert.equal(s.pools.length,old.length+2);
  assert.equal(nordicReviewedArticles("is",f,date,true).some(p=>p.rules.includes(rule)),true);
  const [other]=target("is-varmarlaug");assert.equal(nordicReviewedArticles("is",other,date,true).some(p=>p.rules.includes(rule)),false);
  const changed=target("is-lagafellslaug")[1];changed.pools[0].name="Changed name";
  assert.equal(recordNordicPoolReview(changed,rule,source),false);
});

test("Stöðvarfjörður sports hall access and instructor-led classes have distinct proof, without replacing an independent decision",()=>{
  const [f,s]=target("is-sundlaug-stodvarfjardar"),before=structuredClone(s);
  for(const field of ["gym","classes"]){
    const rule=icelandOperatorAmenities.find(r=>r.sectionId===s.id&&r.amenities[field]);assert.ok(rule);
    const page=nordicReviewedArticles("is",f,date,true).find(p=>p.rules.includes(rule));assert.ok(page);
    const source={url:rule.url,checkedAt:rule.checkedAt};
    const old=structuredClone(s.amenities[field]);
    s.amenities[field]={available:false,source:{url:"https://other.example/",checkedAt:date}};
    recordNordicVisitorFacts(s,rule,source);assert.equal(s.amenities[field].available,false);
    s.amenities[field]=old;recordNordicVisitorFacts(s,rule,source);
    assert.equal(s.amenities[field].available,true);
    assert.deepEqual(s.amenities[field].source,source);
  }
  assert.notEqual(s.amenities.classes.source.url,s.amenities.gym.source.url);
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.pools,before.pools);
  assert.deepEqual(s.admission,before.admission);
});

// Coffee in reception isn't a verified café facility; general sports
// club training and competitions don't identify a group exercise class.
test("generic refreshments and sports references do not establish specific visitor filters",()=>{
 for(const [id,key] of [["is-sundlaug-talknafjardar","cafe"],["is-sundlaug-grindavikur","classes"]])
   assert.ok(!icelandOperatorAmenities.some(r=>r.sectionId===id&&r.amenities[key]&&r.checkedAt>="2027-01-01T02:20:00Z"));
});
