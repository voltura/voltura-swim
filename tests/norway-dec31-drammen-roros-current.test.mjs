import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyVerifiedNorwegianTariff, norwegianTariffRoute, verifyNorwegianTariff } from "../scripts/norwegian-reviewed-admission.mjs";
import { norwegianFirstProgrammes, norwegianWinterRoute, norwegianScheduleDocument } from "../scripts/norwegian-winter-hours.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { hoursFor } from "../src/availability.ts";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { matchesReviewedArticleDigest } from "../scripts/norwegian-roros-article-editions.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchedAdmissionChanges } from "../scripts/nordic-fetched-admission.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const drm="no-drammensbadet",roros="no-roros-hotell-badeanlegg";
const observed=new Date("2026-12-31T19:49:48.313Z");
const at=new Date("2026-12-31T19:50:30.000Z");
const sourceAt=at.toISOString(),halfDay=12*60*60_000;
const venue=id=>structuredClone(seed.facilities.find(f=>f.id===id));
const tariff="https://drammensbadet.no/billetter-og-priser/";
const expected=["Voksen 215 / 225 kr","Barn og ungdom 6–17 år 140 / 150 kr","Barn 3–5 år 70 / 80 kr",
  "Barn 0–2 år gratis","Honnør / student 180 / 190 kr","Familie (2 voksne og 2 barn) 575 / 605 kr",
  "Familiebillett ekstra barn 70 / 80 kr","Tilskuerbillett 125 kr"];

test("Drammensbadet observed current offer replaces one owned prior, never an independent offer",()=>{
  const f=venue(drm),s=f.sections[0];
  s.admission[0].checkedAt="2026-12-31T19:48:00.000Z";
  const before=structuredClone(s);
  assert.equal(norwegianTariffRoute(f,new Date(+observed-1)),undefined);
  assert.deepEqual(norwegianTariffRoute(f,at),[tariff]); // genuine change, even if prior is still fresh
  for(const mutate of [f=>{f.operator="Different municipality"}, f=>{f.sections[0].address="Other street"},
    f=>{f.sections[0].admission[0].prices.push("Independent offer")}]) {
    const changed=structuredClone(f);mutate(changed);
    assert.equal(norwegianTariffRoute(changed,at),undefined);
  }
  applyVerifiedNorwegianTariff(s,[tariff],sourceAt);
  assert.deepEqual(s.admission,[{...before.admission[0],checkedAt:sourceAt,prices:expected}]);
  assert.deepEqual({...s,admission:before.admission},before);
  assert.equal(norwegianTariffRoute(f,new Date(+at+halfDay-1)),undefined);
  assert.deepEqual(norwegianTariffRoute(f,new Date(+at+halfDay)),[tariff]);
  const changed=structuredClone(f);changed.sections[0].admission[0].prices=["Independent offer"];
  const old=structuredClone(changed);
  applyVerifiedNorwegianTariff(changed.sections[0],[tariff],sourceAt);
  assert.deepEqual(changed,old);
});

test("Drammensbadet rejects changed current tariff and never advances old offer from unverified proof",async()=>{
  const f=venue(drm),s=f.sections[0],before=structuredClone(s);
  await assert.rejects(verifyNorwegianTariff([tariff],async()=>"<main>Voksen 215 kr</main>",assert.fail,()=>true,sourceAt),/conditions changed/u);
  assert.deepEqual(s,before);
});

test("Røros exact current article aliases are date, source, venue and previous-proof scoped",()=>{
  const f=venue(roros),page=nordicReviewedArticles("no",f,"2026-12-31T20:00:00Z",true)[0];
  const hashes=[
    ["1457406bbe327e05e687d864d01ab6c1e2d0775f0e00cfb4c72798849db28c5a","2026-12-31T19:50:18.776Z"],
    ["552a48d9e47390e87545668fbbc2e9b2bd87719050662f4993962a356eaf8a9f","2026-12-31T19:53:52.751Z"],
  ];
  for(const rule of page.rules)for(const [digest,at] of hashes){
    assert.equal(matchesReviewedArticleDigest(rule,digest,at),true);
    assert.equal(matchesReviewedArticleDigest(rule,digest,new Date(Date.parse(at)-1).toISOString()),false);
    assert.equal(matchesReviewedArticleDigest({...rule,url:rule.url+"/another"},digest,at),false);
    assert.equal(matchesReviewedArticleDigest({...rule,sectionId:drm},digest,at),false);
    assert.equal(matchesReviewedArticleDigest({...rule,digest:"different"},digest,at),false);
    assert.equal(matchesReviewedArticleDigest(rule,digest+"wrong",at),false);
  }
});

test("current Drammensbadet tariff and Røros holiday uncertainty survive actual source replay",{
  skip:process.env.VOLTURA_LIVE_NORWAY!=="1",
},async()=>{
  const rs=norwegianFirstProgrammes.find(s=>s.id===roros);
  const responses=await Promise.all([tariff,rs.url].map(url=>fetchNordicSource(url,{retries:0,timeoutMs:10000})));
  const [dh,rh]=responses;
  await verifyNorwegianTariff([tariff],async()=>dh,assert.fail,()=>true,sourceAt);
  await assert.rejects(verifyNorwegianTariff([tariff],async()=>dh.replace(/<\/table>/u,"<tr><td>Changed prices</td></tr></table>"),assert.fail,()=>true,sourceAt),/conditions changed/u);
  // A new tariff cannot be accepted by the old evidence-date route.
  await assert.rejects(verifyNorwegianTariff([tariff],async()=>dh,assert.fail,()=>true,new Date(+observed-1).toISOString()),/conditions changed/u);
  const specDoc=norwegianScheduleDocument(rh,rs,"2026-12-31");
  assert.ok(rs.alternates.includes(specDoc.digest));
  assert.ok(specDoc.text.includes("Åpningstidene kan variere noe"));
  let full=process.env.VOLTURA_NORWAY_SNAPSHOT?JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")):structuredClone(seed);
  const input={...full,facilities:full.facilities.filter(f=>[drm,roros].includes(f.id)),cardThumbnails:undefined};
  const calls=[];
  const result=await refreshNordicCatalogue(input,{now:at,reviewedSeed:{...seed,facilities:seed.facilities.filter(f=>[drm,roros].includes(f.id)),cardThumbnails:undefined},download:async url=>{
      if(![tariff,rs.url].includes(url))return "";
      calls.push(url);return url===tariff?dh:rh;
    },report:()=>{},norwegianBrowser:async()=>undefined,
    fetchImpl:async url=>{
      url=String(url);
      if(![tariff,rs.url].includes(url))return new Response("",{status:404});
      calls.push(url);return new Response(url===tariff?dh:rh,{headers:{"content-type":"text/html"}});
    }});
  validateMarketCatalogue("no",result);
  const d=result.facilities.find(f=>f.id===drm).sections[0],r=result.facilities.find(f=>f.id===roros).sections[0];
  assert.deepEqual(d.admission[0].prices,expected);assert.equal(d.admission[0].checkedAt,sourceAt);
  assert.equal(calls.filter(s=>s===tariff).length,1);
  assert.equal(calls.filter(s=>s===rs.url).length,1);
  assert.equal(r.sources.hours.checkedAt,sourceAt);
  assert.equal(hoursFor(r,r.hours[0],"2026-12-31"),null);assert.equal(hoursFor(r,r.hours[0],"2027-01-01"),null);
  assert.deepEqual(hoursFor(r,r.hours[0],"2027-01-02"),[{start:420,end:1320}]);
  assert.deepEqual(hoursFor(r,r.hours[0],"2027-01-03"),[{start:420,end:1260}]);
  assert.ok(r.hours[0].facilityOnly);assert.ok(r.visit.notes.some(n=>n.includes("Utendørsbasseng og boblebad ute er stengt")));
  const orig=input.facilities.find(f=>f.id===roros).sections[0];
  for(const key of ["pools","admission","amenities","booking","photos","visit"])assert.deepEqual(r[key],orig[key]);
  const route=norwegianWinterRoute(roros,at),source={url:rs.url,checkedAt:sourceAt};
  assert.throws(()=>route.parse(rh.replace("07:00-21:00","09:00-21:00"),source,roros),/need review/u);
  // The exact same current page is also sufficient to reconfirm the
  // unchanged guest tariff when its normal 12-hour freshness check is due.
  const dayAfter="2027-01-01T00:16:00.000Z",rf=structuredClone(input.facilities.find(f=>f.id===roros));
  const page=nordicReviewedArticles("no",rf,dayAfter,true).find(p=>p.url===rs.url);
  const a=reviewedArticleFingerprint(rh,rs.url);
  for(const rule of page.rules){
    assert.ok(matchesReviewedArticleDigest(rule,a.digest,dayAfter));
    for(const proof of [...Object.values(rule.amenities??{}),rule.visitProof,...(rule.proofs??[]),...(rule.pools??[]).map(p=>p.proof)].filter(Boolean))
      assert.ok(a.text.includes(proof),proof);
  }
  const exact=structuredClone(rf.sections[0]);
  applyNordicReviewedArticle(page,exact,rh,dayAfter);
  assert.deepEqual(exact.admission,[{...orig.admission[0],checkedAt:dayAfter}]);
  const [reused]=fetchedAdmissionChanges("no",rf,rs.url,rh,dayAfter);
  assert.deepEqual(reused,{...rf.sections[0],admission:[{...orig.admission[0],checkedAt:dayAfter}]});
  const bad=rh.replace(/<\/main>/u,"<p>New price conditions</p></main>");
  assert.notEqual(reviewedArticleFingerprint(bad,rs.url).digest,a.digest);
  assert.deepEqual(fetchedAdmissionChanges("no",rf,rs.url,bad,dayAfter),[]);
  assert.throws(()=>applyNordicReviewedArticle(page,structuredClone(rf.sections[0]),bad,dayAfter),/changed/u);
  for(const f of result.facilities)full.facilities[full.facilities.findIndex(x=>x.id===f.id)]=f;
  validateMarketCatalogue("no",full,true);
});
