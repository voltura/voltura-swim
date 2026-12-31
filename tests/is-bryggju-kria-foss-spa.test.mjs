import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {load} from "cheerio";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {missingVenuePhotos} from "../scripts/check-new-venue-photos.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-bryggjusauna","is-kria-fargufa","is-fosshotel-reykholt-spa"];
const now="2026-12-31T10:46:00Z";
const prior=structuredClone(seed);prior.facilities=prior.facilities.filter(f=>!ids.includes(f.id));
const get=(d,id)=>d.facilities.find(f=>f.id===id);
const pageFor=f=>nordicReviewedArticles("is",f,now,true).find(p=>p.keys.includes("admission"));
test("Three new public spa/sauna identities pass schema, launch inventory and credited photo checks",()=>{
  assert.equal(seed.facilities.length,168);
  validateMarketCatalogue("is",seed,true);
  assert.deepEqual(missingVenuePhotos(prior.facilities,seed.facilities,{}),[]);
  const [b,k,f]=ids.map(id=>get(seed,id).sections[0]);
  assert.equal(b.reservationOnly,true);assert.equal(k.reservationOnly,true);
  assert.equal(f.reservationOnly,undefined);
  assert.equal(b.admission,undefined);
  assert.deepEqual(k.hours,[]);
  assert.equal(b.hours[0].facilityOnly,true);assert.equal(f.hours[0].facilityOnly,true);
  assert.ok(!b.hours[0].bookingSlots&&!f.hours[0].bookingSlots);
  for(const s of [b,k,f]){assert.deepEqual(s.pools,[]);assert.equal(s.amenities.sauna.available,true);}
});
test("Seed publication adds the three distinct venues and preserves authoritative facility-only hours",async()=>{
  const refresh=d=>refreshNordicCatalogue(d,{reviewedSeed:seed,now:new Date(now),canStartSource:()=>false,report:()=>{}});
  const first=await refresh(prior),second=await refresh(first);
  assert.equal(first.facilities.length,168);
  assert.deepEqual(first.facilities.map(f=>f.id),second.facilities.map(f=>f.id));
  for(const id of ids){
    const s=get(first,id).sections[0],original=get(seed,id).sections[0];
    assert.deepEqual(s.admission,original.admission);
    assert.deepEqual(s.hours,original.hours);
    assert.deepEqual(get(second,id).sections[0].hours,s.hours);
  }
});
test("Live operator tariffs and public booking identity match the seed, without inferring individual slot availability",{skip:process.env.IS_THREE_NEW_SPA_LIVE!=="1"},async()=>{
  const b=get(seed,ids[0]).sections[0],h=await fetchNordicSource(b.website),$=load(h);
  assert.ok($("footer h4").toArray().some(n=>$(n).text().trim()==="Opnunartími"));
  const footer=$("footer p").toArray().map(n=>$(n).text().trim());
  assert.ok(footer.includes("Virkir dagar10:00 – 22:00")&&footer.includes("Helgar10:00 – 22:00"));
  assert.ok($("a[href]").toArray().some(n=>$(n).attr("href")===b.booking[0].url));
  for(const id of ids.slice(1)){
    const f=get(seed,id),s=structuredClone(f.sections[0]),p=pageFor(f);
    assert.ok(p);
    applyNordicReviewedArticle(p,s,await fetchNordicSource(p.url),now);
    assert.deepEqual(s.admission[0].prices,f.sections[0].admission[0].prices);
    assert.equal(s.admission[0].checkedAt,now);
    const wrong=structuredClone(f);wrong.sections[0].address="Other site";assert.equal(pageFor(wrong),undefined);
  }
});
