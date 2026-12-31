import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { applyNordicPoolReview,nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicReviewedArticle,nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
const fixture=name=>read(new URL("./fixtures/kai-flintholm-2026-12-31/"+name,import.meta.url),"utf8");
const catalogue=JSON.parse(fixture("catalog.json")),id="dk-kai-vandkulturhuset-papiroeen",flintholm="dk-flintholm-svoemmehal";
const now="2026-12-31T03:12:00Z",later="2027-01-01T03:12:00Z";
const get=(facilityId,sectionId=facilityId)=>{
  const f=structuredClone(catalogue.find(f=>f.id===facilityId)),s=f.sections.find(s=>s.id===sectionId);
  const review=nordicPoolReviews.get(sectionId).find(r=>r.checkedAt==="2026-12-31T03:09:00.000Z");
  const page=nordicReviewedArticles("dk",f,now,true).find(p=>p.sectionId===sectionId&&p.url===review.url);
  const apply=()=>applyNordicPoolReview("dk",f,s,{facility:structuredClone(f),section:structuredClone(s)},now);
  return {f,s,page,review,apply};
};
const independent=p=>({lanes:p.lanes,lanesSource:p.lanesSource,temperature:p.temperature,temperatureSource:p.temperatureSource});
test("Flintholm confirms the two separate family water temperatures, not air temperature or spa",()=>{
  const {f,s,page,apply}=get(flintholm),old=structuredClone(s),spa=structuredClone(f.sections[1]);
  assert.equal(apply(),true);
  assert.deepEqual(s.pools[1].temperature,[29,29]);assert.deepEqual(s.pools[2].temperature,[33,33]);
  assert.deepEqual(s.pools[0],old.pools[0]);assert.deepEqual(s.sources.poolMeasurements,old.sources.poolMeasurements);
  assert.deepEqual(f.sections[1],spa);
  applyNordicReviewedArticle(page,s,fixture("flintholm-family.html"),later);
  assert.equal(s.pools[1].temperatureSource.checkedAt,later);
  assert.throws(()=>applyNordicReviewedArticle(page,s,fixture("flintholm-family.html").replace("33 grader","38 grader"),later));
});
test("KAI records agreeing physical dimensions while keeping ambiguous widths/depths and unrelated provenance intact",()=>{
  const municipal=reviewedArticleFingerprint(fixture("kai-authority.html"),"https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai-vandkulturhuset-papiroeen").text;
  assert.match(municipal,/25 x 14,4m/u);assert.match(municipal,/Terapibassin Wellness 36°C 1,3m/u);
  for(const [suffix,html] of [["","kai-ground"],["-varmtvand","kai-warm"],["-wellness","kai-wellness"]]){
    const {s,page,apply}=get(id,id+suffix),prior=s.pools.map(independent);
    assert.equal(apply(),true);
    assert.deepEqual(s.pools.map(independent),prior);
    if(!suffix){
      assert.deepEqual(s.pools[0].depth,[1.1,2]);assert.equal(s.pools[0].width,undefined);
      assert.equal(s.pools[1].width,6.5);assert.deepEqual(s.pools[1].depth,[0.7,1.1]);
    }else if(suffix==="-varmtvand"){
      assert.equal(s.pools[0].length,undefined);assert.equal(s.pools[1].length,30.2);
      assert.deepEqual(s.pools[2].depth,[1.1,1.1]);assert.equal(s.pools[2].length,8);
    }else{
      assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.depth]),[[7.4,4.8,undefined],[4.8,2.3,undefined],[2.5,1.4,undefined]]);
    }
    assert.ok(page.keys.includes("dimensions"));
    assert.equal(s.sources.poolMeasurements.url,page.url);
    applyNordicReviewedArticle(page,s,fixture(html+".html"),later);
    assert.equal(s.sources.poolMeasurements.checkedAt,later);
    assert.deepEqual(s.pools.map(independent),prior);
    const preserved=structuredClone(s);s.pools[0].width=13;
    applyNordicReviewedArticle(page,s,fixture(html+".html"),"2027-01-02T03:12:00Z");
    assert.equal(s.sources.poolMeasurements.checkedAt,preserved.sources.poolMeasurements.checkedAt);
    assert.equal(s.pools[0].width,13);
    assert.throws(()=>applyNordicReviewedArticle(page,s,fixture(html+".html").replaceAll("Bassinoversigt","Ændrede bassinafsnit"),later));
  }
});
test("KAI geometry refuses an independent measurement source or altered layout and incorrect venue",()=>{
  const {s,apply}=get(id);
  s.sources.poolMeasurements={url:"https://another.example/verified",checkedAt:"2026-12-29T12:00:00Z"};
  assert.equal(apply(),false);
  const more=get(id);more.s.pools.push({name:"New Basin",kind:"leisure"});assert.equal(more.apply(),false);
  const other=get(id);other.s.address="Different address";assert.equal(other.apply(),false);
});
