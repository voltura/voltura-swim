import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const pairs=[["no-ardalshallen","https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/idrettshallar/ardalshallen/"],["no-haraldshallen-svommehall","https://www.mova.no/treningssenter/haugesund"],["no-moldebadet","https://bris-trening.no/medlemskap"],["no-pirbadet","https://www.pirbadet.no/info-om-pirbadet"],["no-randaberghallen","https://randaberghallen.no/trimrom/"]];
const at="2027-01-01T04:18:00Z";
for(const [id,url] of pairs){
  const rule=nordicVisitorReviews.get(id).find(r=>r.url===url),seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),source={url,checkedAt:rule.checkedAt};
  test(id+" explicitly identifies separately accessed same-site gym",()=>{
    const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
    assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",{...f,operator:"Other operator"},s,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",f,{...s,address:"Other venue"},entry,rule,at));
    s.amenities.gym={available:null};const before=structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s,rule,source));
    assert.equal(s.amenities.gym.available,true);
    assert.match(s.amenities.gym.guidance,/separat/);
    before.amenities.gym=s.amenities.gym;assert.deepEqual(s,before);
    s.amenities.gym={available:false,source:{url:rule.website,checkedAt:at}};
    assert.ok(!recordNordicVisitorFacts(s,rule,source));
  });
  if(process.env.VOLTURA_NORWAY_SNAPSHOT)test(id+" actual gym was unknown",()=>{
    const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
    assert.equal(s.amenities.gym.available,null);assert.ok(recordNordicVisitorFacts(s,rule,source));
    validateMarketCatalogue("no",c,true);
  });
  if(process.env.VOLTURA_LIVE_NORWAY)test(id+" live primary proof and changed-content refusal",async()=>{
    const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
    assert.ok(page);
    const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
    assert.equal(r.status,200);assert.equal(r.url,url);
    const html=await r.text();s.amenities.gym={available:null};
    applyNordicReviewedArticle(page,s,html,at);assert.equal(s.amenities.gym.available,true);
    s.amenities.gym={available:null};
    assert.throws(()=>applyNordicReviewedArticle(page,s,html.replaceAll(id==="no-ardalshallen"?"Styrkerom":id==="no-randaberghallen"?"styrketreningsapparater":id==="no-haraldshallen-svommehall"?"spinningsal":"samlokalisert","annet sted"),at),/article changed/);
    assert.equal(s.amenities.gym.available,null);
  });
}
