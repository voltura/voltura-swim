import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchedAdmissionChanges} from "../scripts/nordic-fetched-admission.mjs";
import {recordNordicTicket,isSupersededNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

const id="dk-hammel-svoemmehal",url="https://hichammel.dk/svoemmehal/",at="2026-12-31T19:27:00Z";
const target=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function exact(f,stamp){return nordicReviewedArticles("dk",f,stamp,true).find(p=>p.url===url&&p.keys.includes("admission"));}

test("Hammel current published tariff and same basin proof have one shared exact edition",()=>{
  const f=target(),before=exact(f,"2026-12-31T19:24:00Z"),after=exact(f,at);
  const old=before.rules.find(r=>r.offer),current=after.rules.find(r=>r.offer);
  assert.equal(before.rules.length,2);assert.equal(after.rules.length,2);
  assert.ok(before.rules.every(r=>r.digest===old.digest));assert.ok(after.rules.every(r=>r.digest===current.digest));
  assert.equal(current.from,undefined);
  assert.deepEqual(current.offer.prices.slice(0,2),["Voksen 55 kr.","Barn under 16 år eller senior 45 kr."]);
  assert.ok(current.offer.prices.some(p=>p.includes("senior fra 65 år 450 kr.")));
  assert.ok(current.offer.terms.some(p=>p.includes("Børn under 11 år")));
  assert.ok(current.offer.terms.some(p=>p.includes("ikke en ny ikrafttrædelsesdato")));
  assert.deepEqual(before.rules.find(r=>r.pools).pools,after.rules.find(r=>r.pools).pools);
  const s=f.sections[0];s.admission=[structuredClone(current.previous)];
  s.pools[1].temperatureSource={url,checkedAt:current.previous.checkedAt};
  const prior=structuredClone(s);
  // An authored proof-only edition tests combined routing without storing
  // raw operator HTML. A direct live exact-digest replay validates the
  // production edition independently.
  const body='<html><head><title>Hammel Svømmehal</title></head><body><main><h1>Hammel Svømmehal</h1><p>'+
    current.proofs.join(" ")+" "+after.rules.find(r=>r.pools).pools[0].proof+'</p></main></body></html>';
  const saved=after.rules.map(r=>r.digest),digest=reviewedArticleFingerprint(body,url).digest;
  try{
    after.rules.forEach(r=>{r.digest=digest;});
    const reused=fetchedAdmissionChanges("dk",f,url,body,at);
    assert.equal(reused.length,1);
    applyNordicReviewedArticle(after,s,body,at);
    assert.deepEqual(s.admission,reused[0].admission);
    assert.equal(s.admission[0].checkedAt,at);
    for(const field of ["hours","pools","amenities","sources"])assert.deepEqual(s[field],prior[field]);
    const good=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(after,s,body.replace("Voksen 55 kr.","Voksen 56 kr."),at));
    assert.deepEqual(s,good);
    assert.ok(isSupersededNordicTicket(s,current.previous));
    assert.ok(isSupersededNordicTicket(s,current.previousAlternatives[0]));
    validateMarketCatalogue("dk",{...catalogue,cardThumbnails:undefined,facilities:[f]});
  }finally{after.rules.forEach((r,i)=>{r.digest=saved[i];});}
});
test("Hammel successor replaces only the exact old offer and keeps independent prices",()=>{
  const f=target(),s=f.sections[0],rule=exact(f,at).rules.find(r=>r.offer),source={url,checkedAt:at};
  for(const entry of [rule.previous,...rule.previousAlternatives]){
    s.admission=[structuredClone(entry)];
    assert.equal(recordNordicTicket(s,rule,source,true),true);
    assert.deepEqual(s.admission[0].prices,rule.offer.prices);
  }
  s.admission=[{...rule.previous,prices:["Independent tariff 60 kr."]}];
  const before=structuredClone(s);
  assert.equal(recordNordicTicket(s,rule,source,true),false);
  assert.deepEqual(s,before);
  s.admission=[structuredClone(rule.previous)];
  const changed=structuredClone(s);
  assert.equal(recordNordicTicket(s,rule,{url,checkedAt:"2026-12-31T19:25:00Z"},true),false);
  assert.deepEqual(s,changed);
});
