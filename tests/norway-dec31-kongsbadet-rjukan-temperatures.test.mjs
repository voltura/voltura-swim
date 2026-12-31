import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNordicPoolReview,nordicPoolReviews} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const cases=[["no-kongsbadet","Terapibasseng",32],["no-rjukanbadet","Varmtvannsbasseng",33]];
const at="2026-12-31T19:16:00.000Z";
function fixture(id,catalogue=seed){
  const f=catalogue.facilities.find(f=>f.id===id),s=f.sections[0];
  const rule=nordicPoolReviews.get(id).find(r=>r.pools.some(p=>p.temperature));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  return {f,s,rule,page};
}
function verify(id,section,before,rule,temperature,checkedAt){
  const pools=structuredClone(before.pools),entry=rule.pools[0];
  if(id==="no-rjukanbadet")pools.push({name:entry.name,kind:entry.kind});
  const p=pools.find(p=>p.name===entry.name);
  p.temperature=[temperature,temperature];p.temperatureSource={url:rule.url,checkedAt};
  assert.deepEqual(section,{...before,pools});
}
test("Kongsbadet therapy and Rjukan wellness temperatures do not redate prior basin geometry or lanes",()=>{
  const catalogue=structuredClone(seed);
  for(const [id,,temp] of cases){
    const {f,s,rule,page}=fixture(id,catalogue),before=structuredClone(s),old=structuredClone(f);
    assert.equal(applyNordicPoolReview("no",f,s,{facility:old,section:old.sections[0]},at),true);
    verify(id,s,before,rule,temp,rule.checkedAt);
    const wrong=structuredClone(old);wrong.sections[0].address="Other pool";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
    const wrongBasin=structuredClone(before);
    if(id==="no-rjukanbadet")wrongBasin.pools.push({name:"Other basin",kind:"leisure"});
    else wrongBasin.pools.find(p=>p.name==="Terapibasseng").name="Other basin";
    const original=structuredClone(wrongBasin);
    const html="<title>Basseng</title><article><h1>Basseng</h1><p>"+rule.pools[0].proof+"</p></article>";
    const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
    applyNordicReviewedArticle(synthetic,wrongBasin,html,at);assert.deepEqual(wrongBasin,original);
    const clone=structuredClone(before);
    assert.throws(()=>applyNordicReviewedArticle(synthetic,clone,html.replace(String(temp),"29"),at),/Operator article changed/u);
    assert.deepEqual(clone,before);
    applyNordicReviewedArticle(synthetic,clone,html,at);verify(id,clone,before,rule,temp,at);
  }
  validateMarketCatalogue("no",catalogue,true);
});
test("Current municipal Kongsbadet and Visit Rjukan articles bind temperatures to their own basin",{
  skip:!process.env.VOLTURA_LIVE_NORWAY,
},async()=>{
  for(const [id,,temp] of cases){
    const {s,rule,page}=fixture(id),section=structuredClone(s);
    const response=await fetch(page.url,{signal:AbortSignal.timeout(16000)});
    assert.equal(response.status,200);assert.equal(response.url,page.url);
    const html=await response.text(),a=reviewedArticleFingerprint(html,page.url);
    assert.equal(a.digest,rule.digest);
    assert.ok(a.text.includes(rule.pools[0].proof));
    if(id==="no-kongsbadet"){
      const therapy=a.text.lastIndexOf("Faste aktiviteter - terapibassenget",a.text.indexOf(rule.pools[0].proof));
      assert.ok(therapy>=0);
      assert.ok(a.text.indexOf(rule.pools[0].proof,therapy)>therapy);
      assert.ok(a.text.indexOf("Hygiene",a.text.indexOf(rule.pools[0].proof,therapy))>a.text.indexOf(rule.pools[0].proof,therapy));
    }else{
      assert.ok(a.text.includes("Velværeavdeling På Rjukanbadet"));
      assert.ok(a.text.includes("Svaddeveien 6, 3660, Rjukan"));
    }
    applyNordicReviewedArticle({...page,rules:[rule]},section,html,at);verify(id,section,s,rule,temp,at);
  }
});
