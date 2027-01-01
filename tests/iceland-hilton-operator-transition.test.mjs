import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {migrateHiltonSpaOperator,hiltonId,hiltonTransitionAt,hiltonCurrentUrl,
  hiltonCurrentRoute,hiltonCurrentOffer,hiltonDrinksMenuIsPublic,parseHiltonCurrentHours} from "../scripts/iceland-hilton-transition.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchIcelandicArticle} from "../scripts/blue-lagoon-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const now=new Date("2027-01-01T04:12:00Z");
const before=new Date(Date.parse(hiltonTransitionAt)-1);
const copy=()=>structuredClone(catalogue);
const hotel=c=>c.facilities.find(f=>f.id===hiltonId);
const askja=c=>c.facilities.find(f=>f.id==="is-natura-spa");
const oldHost="https://www.hiltonreykjavikspa.is/";
test("one exact property migrates after verified transition and excludes former operator's unconfirmed benefits",()=>{
  const c=copy(),original=copy(),f=hotel(c),askjaBefore=structuredClone(askja(c));
  assert.equal(migrateHiltonSpaOperator(c,before.toISOString()),false);
  assert.deepEqual(c,original);
  assert.equal(migrateHiltonSpaOperator(c,now.toISOString()),true);
  const s=f.sections[0];
  assert.equal(f.id,hiltonId);assert.equal(s.id,hiltonId);
  assert.equal(f.name,"Reykjavík Spa Hilton");assert.equal(f.operator,"Reykjavík Spa");
  assert.equal(f.directory,hiltonCurrentUrl);assert.equal(s.website,hiltonCurrentUrl);
  assert.equal(s.address,"Suðurlandsbraut 2, 108 Reykjavík");
  assert.equal(s.contact.phone,"510 5190");assert.equal(s.contact.email,"hilton@reykjavikspa.is");
  assert.deepEqual(s.admission[0].prices,hiltonCurrentOffer.prices);
  assert.ok(!JSON.stringify(f).includes(oldHost));
  assert.equal(s.amenities.babysim.available,false);
  assert.equal(s.amenities.cafe.available,null);
  assert.ok(s.visit.notes.some(n=>n.includes("Health Drinks")));
  assert.ok(!s.amenities.accessible);assert.ok(!s.amenities.divingTower);
  assert.deepEqual(s.pools,[]);assert.deepEqual(s.booking,[]);
  assert.equal(s.hours[1].week[6][0].end,990);
  assert.deepEqual(s.exceptions.filter(x=>x.from==="2027-01-01").map(x=>x.intervals),[[],[]]);
  assert.deepEqual(s.exceptions.find(x=>x.from==="2026-12-26"&&x.kind==="entry").intervals,[{start:540,end:960}]);
  assert.deepEqual(askja(c),askjaBefore);
  assert.deepEqual(c.facilities.filter(f=>f.id!==hiltonId),original.facilities.filter(f=>f.id!==hiltonId));
  validateMarketCatalogue("is",c);
  assert.equal(migrateHiltonSpaOperator(c,now.toISOString()),false);
});
test("unexpected identity, other source or independent verified exception is preserved",()=>{
  for(const change of [
    (f,s)=>s.address="Other address",
    (f)=>f.operator="Other operator",
    (f,s)=>s.sources.status={url:"https://example.invalid/",checkedAt:now.toISOString()},
    (f,s)=>s.exceptions.push({from:"2027-01-01",to:"2027-01-01",intervals:[{start:1,end:30}]}),
  ]){
    const c=copy(),f=hotel(c);change(f,f.sections[0]);const expected=structuredClone(c);
    assert.equal(migrateHiltonSpaOperator(c,now.toISOString()),false);assert.deepEqual(c,expected);
    assert.equal(nordicRoute("is",f,now),undefined);
  }
  const a=copy(),b=copy();migrateHiltonSpaOperator(a,now.toISOString());migrateHiltonSpaOperator(b,now.toISOString());
  hotel(a).sections[0].admission[0].prices.push("independent test");
  assert.deepEqual(hotel(b).sections[0].admission[0].prices,hiltonCurrentOffer.prices);
});
test("former collectors cannot reattach to current provider; current offer and exact timetable route are owned",()=>{
  const c=copy(),f=hotel(c);
  assert.ok(nordicReviewedArticles("is",f,before.toISOString(),true).some(p=>p.url.startsWith(oldHost)));
  assert.equal(nordicReviewedArticles("is",f,now.toISOString(),true).some(p=>p.url.startsWith(oldHost)),false);
  migrateHiltonSpaOperator(c,now.toISOString());const s=f.sections[0];
  const r=nordicRoute("is",f,now);
  assert.equal(r.url,hiltonCurrentUrl);assert.ok(r.iceland.owns(s,{url:hiltonCurrentUrl,checkedAt:now.toISOString()}));
  assert.ok(!hiltonCurrentRoute(f,s,new Date("2027-02-01T00:00:00Z")));
  const article=nordicReviewedArticles("is",f,now.toISOString(),true).find(p=>p.url===hiltonCurrentUrl);
  assert.ok(article.rules.some(r=>r.offer));assert.ok(article.rules.some(r=>r.amenities));
  assert.ok(!nordicReviewedArticles("is",f,now.toISOString(),true).some(p=>p.url.startsWith(oldHost)));
  assert.throws(()=>parseHiltonCurrentHours("<html>wrong</html>",{url:hiltonCurrentUrl,checkedAt:now.toISOString()}));
  const other=structuredClone(s);other.hours[0].week[0][0].end-=1;
  assert.ok(!r.iceland.owns(other,{url:hiltonCurrentUrl,checkedAt:now.toISOString()}));
});
test("offline collector migration reaches current snapshot, records January 1 closure and preserves caller's seed",async()=>{
  const c=copy(),seed=copy(),original=structuredClone(seed);
  const result=await refreshNordicCatalogue(c,{now,reviewedSeed:seed,canStartSource:()=>false,report:()=>{},download:async()=>{throw Error("unexpected network")},fetchImpl:async()=>{throw Error("unexpected network")}});
  const f=hotel(result),s=f.sections[0];assert.equal(s.website,hiltonCurrentUrl);
  assert.ok(!JSON.stringify(f).includes(oldHost));assert.deepEqual(seed,original);
  const health=await collectionHealth(result,now);assert.ok(!health.queue.some(x=>x.section===hiltonId&&x.field==="hours"));
  assert.ok(health.queue.some(x=>x.section===hiltonId&&x.field==="dimensions"));
  assert.ok(health.queue.some(x=>x.section===hiltonId&&x.field==="cafe"));
  validateMarketCatalogue("is",result);
});
test("direct former closure and current property source attest exact timetable and linked drinks menu",{skip:process.env.IS_HILTON_TRANSITION_LIVE!=="1"},async()=>{
  const oldUrl="https://www.hiltonreykjavikspa.is/",retired=await fetchIcelandicArticle(oldUrl);
  assert.ok(reviewedArticleFingerprint(retired,oldUrl).text.includes("Hilton Reykjavík Spa hefur lokað dyrum sínum. Nýr aðili hefur tekið við leigu og rekstri fasteignarinnar."));
  const html=await fetchIcelandicArticle(hiltonCurrentUrl);
  assert.ok(hiltonDrinksMenuIsPublic(html));
  assert.equal(hiltonDrinksMenuIsPublic(html.replace("GREEN DRAGON","CHANGED DRINK")),false);
  const parsed=parseHiltonCurrentHours(html,{url:hiltonCurrentUrl,checkedAt:now.toISOString()});
  assert.equal(parsed.hours[0].week[0][0].end,1200);
  const wrong=load(html);const footer=wrong("footer");assert.equal(footer.length,1);
  footer.text(footer.text().replace("Suðurlandsbraut 2","Other street"));
  assert.ok(!footer.text().includes("Suðurlandsbraut 2"));
  assert.throws(()=>parseHiltonCurrentHours(wrong.html(),{url:hiltonCurrentUrl,checkedAt:now.toISOString()}));
  const c=copy();migrateHiltonSpaOperator(c,now.toISOString());const s=hotel(c).sections[0];
  const article=nordicReviewedArticles("is",hotel(c),now.toISOString(),true).find(p=>p.url===hiltonCurrentUrl);
  assert.doesNotThrow(()=>applyNordicReviewedArticle(article,s,html,now.toISOString()));
});
