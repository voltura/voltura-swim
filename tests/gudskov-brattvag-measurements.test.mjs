import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { applyNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
const fixture=n=>read(new URL("./fixtures/gudskov-brattvag-2026-12-31/"+n,import.meta.url),"utf8"),
  facilities=JSON.parse(fixture("facilities.json")),now="2026-12-31T03:35:00Z",later="2027-01-01T03:35:00Z";
const get=(id,url)=>{
  const f=structuredClone(facilities.find(x=>x.id===id)),s=f.sections[0],market=id.slice(0,2);
  const page=nordicReviewedArticles(market,f,now,true).find(p=>p.url===url);
  return {f,s,page,apply:()=>applyNordicPoolReview(market,f,s,{facility:structuredClone(f),section:structuredClone(s)},now)};
};
test("Gudskov club's actual pool is 20 metres and four lanes, not a guessed 25m pool or diving tower",()=>{
  const {s,page,apply}=get("dk-gudskov-svoemmehal-fyzfit","https://flipper-gudskov.dk/bassinet"),old=structuredClone(s);
  assert.equal(apply(),true);
  assert.equal(s.pools[0].length,20);assert.equal(s.pools[0].lanes,4);
  applyNordicReviewedArticle(page,s,fixture("gudskov-club.html"),later);
  assert.equal(s.sources.poolMeasurements.checkedAt,later);
  assert.equal(s.pools[0].lanesSource.checkedAt,later);
  assert.equal(s.amenities.classes.available,true);
  assert.deepEqual(s.amenities.divingTower,old.amenities.divingTower);
  assert.deepEqual(s.hours,old.hours);
  assert.throws(()=>applyNordicReviewedArticle(page,s,fixture("gudskov-club.html").replaceAll("20 m.","25 m."),later));
  const other=get("dk-gudskov-svoemmehal-fyzfit","https://flipper-gudskov.dk/bassinet");
  other.s.pools[0].lanes=3;other.s.pools[0].lanesSource={url:"https://another.example/verified",checkedAt:now};
  assert.equal(other.apply(),true);assert.equal(other.s.pools[0].lanes,3);assert.equal(other.s.pools[0].lanesSource.url,"https://another.example/verified");
});
test("Brattvåg's municipality confirms 25m but no current lane count or availability",()=>{
  const {s,page,apply}=get("no-brattvag-svommehall","https://www.haram.kommune.no/kultur-idrett-og-fritid/idrett/idrettshallar-og-svommehall/");
  const old=structuredClone(s);
  assert.equal(apply(),true);
  assert.deepEqual(s.pools,[{name:"Hovedbasseng",kind:"lap",length:25}]);
  applyNordicReviewedArticle(page,s,fixture("brattvag-municipal.html"),later);
  assert.equal(s.sources.poolMeasurements.checkedAt,later);
  assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.amenities,old.amenities);
  assert.throws(()=>applyNordicReviewedArticle(page,s,fixture("brattvag-municipal.html").replaceAll("25 m basseng","20 m basseng"),later));
  const wrong=get("no-brattvag-svommehall","https://www.haram.kommune.no/kultur-idrett-og-fritid/idrett/idrettshallar-og-svommehall/");
  wrong.s.address="Different address";assert.equal(wrong.apply(),false);
});
