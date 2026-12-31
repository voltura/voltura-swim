import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json",import.meta.url),"utf8"));
const id="ax-lappo-gasthamn",f=seed.facilities.find(x=>x.id===id),[shore,harbour]=f.sections,now="2026-12-31T13:35:10Z";
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(x=>x.id!==id);
const pages=f=>nordicReviewedArticles("ax",f,now,true);
test("Lappo keeps seasonal shared shore sauna and separate private harbour buildings without 2027 claims",async()=>{
 validateMarketCatalogue("ax",seed,true);assert.equal(seed.facilities.length,14);
 assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
 assert.equal(shore.reservationOnly,false);assert.equal(harbour.reservationOnly,true);assert.equal(harbour.nonPublicAccess,"privateHire");
 assert.equal(shore.amenities.relaxArea,undefined);assert.equal(harbour.amenities.relaxArea.available,true);
 for(const s of f.sections){assert.deepEqual(s.location,[60.316861654952,20.995388890151]);assert.deepEqual(s.hours,[]);assert.deepEqual(s.pools,[]);assert.equal(s.admission,undefined);assert.match(s.visit.notes.join(" "),/2027 års bastutider och priser är ännu inte verifierade/);}
 assert.equal(pages(f).length,2);
 const wrong=structuredClone(f);wrong.sections[1].reservationOnly=false;assert.equal(pages(wrong).length,1);
 const replay=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
 const first=await replay(prior),second=await replay(first);
 assert.equal(first.facilities.filter(x=>x.id===id).length,1);assert.deepEqual(first.facilities.find(x=>x.id===id),second.facilities.find(x=>x.id===id));
});
test("Live operator exact building, non-boat day access, and official harbour map proof remain scoped",{skip:process.env.AX_LAPPO_LIVE!=="1"},async()=>{
 const articles=pages(f),url=articles[0].url,body=await fetchNordicSource(url);
 const visible=reviewedArticleFingerprint(body,url).text;
 assert.ok(visible.includes("oberoende om du kommit med båt, cykel, bil eller vandrande!")&&visible.includes("men inte övernattar i hamnen. Innehåller allmän bastu"));
 for(const original of f.sections){
  const s=structuredClone(original),p=articles.find(x=>x.sectionId===s.id);for(const key of p.keys)s.amenities[key].available=null;
  applyNordicReviewedArticle(p,s,body,now);
  for(const key of p.keys){assert.equal(s.amenities[key].available,true);assert.equal(s.amenities[key].source.checkedAt,now);}
  assert.equal(s.admission,undefined);assert.deepEqual(s.hours,[]);assert.deepEqual(s.pools,[]);
 }
 assert.throws(()=>applyNordicReviewedArticle(articles[0],structuredClone(harbour),body,now));
 const m=shore.sources.details.url,h=await fetchNordicSource(m);
 assert.ok(h.includes('lat="60.316861654952"')&&h.includes('lng="20.995388890151"'));
 assert.match(reviewedArticleFingerprint(h,m).text,/Lappo gästhamn ligger i Brändö/);
});
