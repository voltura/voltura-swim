import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const additions=["is-hvanndalir-spa","is-meisauna-akureyri"];
const now="2026-12-31T10:40:01Z";
const prior=structuredClone(seed);
prior.facilities=prior.facilities.filter(f=>!additions.includes(f.id));
const get=(d,id)=>d.facilities.find(f=>f.id===id);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("Two exact new public bookable spa/sauna venues pass launch inventory, schema and attributed cover requirements",()=>{
  assert.equal(seed.facilities.length,168);
  validateMarketCatalogue("is",seed,true);
  assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
  for(const id of additions){
    const f=get(seed,id),s=f.sections[0];
    assert.equal(s.amenities.sauna.available,true);
    assert.deepEqual(s.pools,[]);
    assert.deepEqual(s.hours,[]);
    assert.deepEqual(s.exceptions,[]);
    assert.ok(s.visit.links.length>=2&&s.photos[0].cover);
    assert.ok(pageFor(f));
    const wrong=structuredClone(f);wrong.sections[0].address="Other site";
    assert.equal(pageFor(wrong),undefined);
  }
  assert.equal(get(seed,additions[0]).sections[0].amenities.relaxArea.available,true);
  const mei=get(seed,additions[1]).sections[0];
  assert.equal(mei.reservationOnly,true);
  assert.equal(mei.nonPublicAccess,"bookingRequired");
  assert.equal(mei.amenities.hotTub.available,null);
});
test("Both new venues are added to a prior snapshot without duplicating identity or fabricating hours",async()=>{
  const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
  const first=await refresh(prior),second=await refresh(first);
  assert.equal(first.facilities.length,168);
  assert.deepEqual(first.facilities.map(f=>f.id),second.facilities.map(f=>f.id));
  for(const id of additions){
    const a=get(first,id).sections[0],b=get(seed,id).sections[0];
    assert.deepEqual(a.hours,[]);
    assert.deepEqual(a.pools,[]);
    assert.deepEqual(a.admission,b.admission);
    assert.deepEqual(get(second,id).sections[0].admission,a.admission);
  }
});
test("Live operator tariff sources reproduce the exact scoped paid spa and clip-card offers",{skip:process.env.IS_NEW_SPA_LIVE!=="1"},async()=>{
  for(const id of additions){
    const f=get(seed,id),s=structuredClone(f.sections[0]);
    const checkedAt=id==="is-meisauna-akureyri"?"2026-12-31T14:22:14.107Z":now;
    const p=nordicReviewedArticles("is",f,checkedAt,true).find(p=>p.keys.includes("admission"));
    const data=p.readDocument?await p.readDocument(p.url,fetch):await fetchNordicSource(p.url);
    applyNordicReviewedArticle(p,s,data,checkedAt);
    assert.deepEqual(s.admission[0].prices,p.rules.find(rule=>rule.offer).offer.prices);
    assert.equal(s.admission[0].checkedAt,checkedAt);
    assert.throws(()=>applyNordicReviewedArticle(p,s,p.readDocument?Buffer.from("changed"):"<title>Changed</title><main>Different</main>",checkedAt),/changed|Changed MeiSauna/);
  }
});
