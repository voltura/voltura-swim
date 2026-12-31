import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { vestfoldCourses, vestfoldBabyCourses } from "../scripts/norwegian-vestfold-courses.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

const tab=(label,hash,index,venue,address,body)=>'<a role="tab" href="'+hash+'" aria-controls="av-tab-section-1-'+index+'" data-av-tab-section-title="'+index+'">'+label+'</a><div class="av-layout-tab" id="av-tab-section-1-'+index+'"><h1>'+label+'</h1><article><header><h2>'+venue+'</h2></header><p>'+address+'</p><p>'+body+'</p></article></div>';
const shell=(url,body)=>'<title>Course provider</title><link rel="canonical" href="'+url+'"><main>Other general title</main>'+body;
const courseHtml=shell(vestfoldCourses,
  tab("Revetal","#revetal","3","Re svømmehall","Skoleveien 3, 3174 Revetal","January 2027")+
  tab("Stavern/Larvik","#stavernlarvik","6","Brunla Bassenget","Vardeveien 34, 3292 Stavern","Age five January 2027"));
const babyHtml=shell(vestfoldBabyCourses,tab("Revetal","#revetal","4","Re Svømmehall","Skoleveien 3, 3174 Revetal","Infants January 2027"));

test("named clickable swimming course tabs include scoped current content and fail on changed destination or hidden control",()=>{
  const edition=reviewedArticleFingerprint(courseHtml,vestfoldCourses);
  assert.match(edition.text,/Age five/u);
  assert.match(edition.text,/January 2027/u);
  assert.notEqual(reviewedArticleFingerprint(courseHtml.replace("Age five","Age six"),vestfoldCourses).digest,edition.digest);
  assert.throws(()=>reviewedArticleFingerprint(courseHtml.replace('aria-controls="av-tab-section-1-3"','aria-controls="bad"'),vestfoldCourses),/destination changed/u);
  assert.throws(()=>reviewedArticleFingerprint(courseHtml.replace('id="av-tab-section-1-6"','hidden id="av-tab-section-1-6"'),vestfoldCourses),/destination changed/u);
  assert.throws(()=>reviewedArticleFingerprint(babyHtml.replace("Skoleveien 3","Other address"),vestfoldBabyCourses),/destination changed/u);
});

test("Revetal classes and infant lessons and Brunla classes belong to exact pools without altering public times or prices",()=>{
  const at="2026-12-31T13:45:41Z";
  for(const [id,url,key,html] of [
    ["no-revetal-svommehall",vestfoldCourses,"classes",courseHtml],
    ["no-revetal-svommehall",vestfoldBabyCourses,"babysim",babyHtml],
    ["no-brunla-svommehall",vestfoldCourses,"classes",courseHtml],
  ]){
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
    const synthetic={...page,rules:page.rules.map(rule=>({...rule,digest:reviewedArticleFingerprint(html,url).digest}))};
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.amenities[key],{available:true,source:{url,checkedAt:at}});
    assert.ok(s.visit.links.some(x=>x.url===url));
    for(const field of ["hours","exceptions","admission","booking","pools"])assert.deepEqual(s[field],before[field]);
    assert.deepEqual(s.visit.notes,before.visit.notes);
    const wrong=structuredClone(f);wrong.sections[0].address="Other pool";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.url===url));
  }
});
