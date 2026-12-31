import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {documentedAmenity} from "../src/model.ts";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2026-12-31T16:58:00Z";
const cases=[
  ["no-sofiemyrhallen","babysim","2027-06-20","2027-06-21"],
  ["no-tastahallen","babysim","2027-03-20","2027-03-21"],
  ["no-lillesand-svommehall","classes","2027-04-12","2027-04-13"],
  ["no-ostersund-svommehall","classes","2027-05-24","2027-05-25"]
];
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const page=(f,key)=>nordicReviewedArticles("no",f,at,true).find(p=>p.url.startsWith("https://tryggivann.no/finnkursklubb.aspx?")&&p.keys.includes(key));
test("Federation term evidence expires exactly after final local date; wrong and later source are preserved",()=>{
  for(const [id,key,last,next] of cases){
    const f=get(id),s=f.sections[0],p=page(f,key),rule=p.rules.find(r=>r.courseValidTo);
    assert.ok(rule);assert.equal(rule.courseValidTo,last);
    delete s.amenities[key];const source={url:p.url,checkedAt:rule.checkedAt};
    assert.equal(recordNordicVisitorFacts(s,rule,source,false),true);
    assert.equal(documentedAmenity(s,key,last).available,true);
    assert.equal(documentedAmenity(s,key,next).available,null);
    assert.equal(recordNordicVisitorFacts(s,rule,source,false),false);
    assert.ok(!nordicReviewedArticles("no",f,next+"T00:00:00Z",true).some(x=>x.url===p.url));
    // Migrate only the exact old immutable review which lacked a bound.
    delete s.amenities[key].validTo;
    assert.equal(recordNordicVisitorFacts(s,rule,source,false),true);
    assert.deepEqual(s.amenities[key],{available:true,source,validTo:last});
    // A newer independently verified term or another source remains intact.
    for(const prior of [
      {available:true,source:{url:"https://another.example/course",checkedAt:at},validTo:"2027-12-31"},
      {available:true,source:{url:p.url,checkedAt:at},validTo:"2027-12-31"}
    ]){
      s.amenities[key]=prior;
      recordNordicVisitorFacts(s,rule,{url:p.url,checkedAt:at},true);
      assert.deepEqual(s.amenities[key],prior);
    }
    const empty=get(id).sections[0];delete empty.amenities[key];
    recordNordicVisitorFacts(empty,rule,{url:"https://another.example/course",checkedAt:at},true);
    assert.equal(empty.amenities[key],undefined);
  }
});
test("All four exact live named source editions still verify the bounded dates",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const [id,key,last] of cases){const f=get(id),p=page(f,key),s=f.sections[0];delete s.amenities[key];applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),at);assert.equal(s.amenities[key].validTo,last);}
});
