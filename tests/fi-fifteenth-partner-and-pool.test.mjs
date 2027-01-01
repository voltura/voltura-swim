import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";
import { lieksaIndoorFingerprint, lieksaIndoorUrl, recordLieksaPoolTemperatures } from "../scripts/fi-lieksa-indoor-article.mjs";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";

const at = "2027-01-01T06:10:00Z";
const title = "<title>Sisäliikunta | Liikuntapaikat | Lieksa</title>";
const canonical = `<link rel="canonical" href="${lieksaIndoorUrl}">`;
const article = (head=title+title+canonical)=>`<html><head>${head}</head><body><main><h1>Sisäliikunta</h1><p>Terapia-altaassa on poreallas.</p></main></body></html>`;
const getFacility = id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Lieksa template duplicate title is accepted only for the exact documented identity",()=>{
  const one=article(title+canonical),two=article();
  assert.equal(lieksaIndoorFingerprint(two,lieksaIndoorUrl).digest,nordicPageFingerprint(one,lieksaIndoorUrl).digest);
  assert.throws(()=>nordicPageFingerprint(two,lieksaIndoorUrl));
  assert.throws(()=>lieksaIndoorFingerprint(two,"https://www.lieksa.fi/other/"));
  assert.equal(lieksaIndoorFingerprint(one,lieksaIndoorUrl).digest,nordicPageFingerprint(one,lieksaIndoorUrl).digest);
  assert.throws(()=>lieksaIndoorFingerprint(article(title+title+title+canonical),lieksaIndoorUrl));
  assert.throws(()=>lieksaIndoorFingerprint(article(title+"<title>Other</title>"+canonical),lieksaIndoorUrl));
  assert.throws(()=>lieksaIndoorFingerprint(article(title+title+canonical.replace(lieksaIndoorUrl,"https://www.lieksa.fi/other/")),lieksaIndoorUrl));
  assert.throws(()=>lieksaIndoorFingerprint(article(title+title+canonical+"<meta http-equiv=refresh content=0>"),lieksaIndoorUrl));
});

test("Lieksa whirlpool and post-renovation approximate temperatures preserve geometry and cold pool",()=>{
  const f=getFacility("fi-lieksan-uimahalli"),s=f.sections[0];
  // The actual production LIPAS identity replaces the old seed website.
  s.website="https://api.lipas.fi/v1/sports-places/505890";
  const before=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts({market:"fi",facilities:[f]},at),true);
  assert.equal(s.amenities.hotTub.available,true);
  assert.match(s.amenities.hotTub.note,/terapia-altaassa/i);
  assert.equal(s.amenities.hotTub.source.url,lieksaIndoorUrl);
  for(const field of ["admission","hours","schedules"])assert.deepEqual(s[field],before[field]);
  assert.deepEqual(s.pools, before.pools.map((p,i)=>{
    if(i===3)return p;
    const {temperature:_,temperatureSource:__,...rest}=p;
    return {...rest,temperatureApproximate:[26.5,30,30][i],temperatureSource:s.amenities.hotTub.source};
  }));
  assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.url===lieksaIndoorUrl&&p.keys.includes("hotTub")&&p.keys.includes("temperature")));
  const wrong=structuredClone(f);wrong.sections[0].address="Other street";
  wrong.sections[0].amenities.hotTub={available:null};
  applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at);
  assert.notEqual(wrong.sections[0].amenities.hotTub?.available,true);
});

test("VesiVeijari gym is the municipal premises partner on separate conditions",()=>{
  const f=getFacility("fi-uintikeskus-vesiveijari"),s=f.sections[0],before=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts({market:"fi",facilities:[f]},at),true);
  assert.equal(s.amenities.gym.available,true);
  assert.match(s.amenities.gym.note,/erillisen palveluntarjoajan/);
  assert.match(s.amenities.gym.note,/omat maksunsa ja kulkuehtonsa/);
  for(const field of ["admission","pools","hours","schedules"])assert.deepEqual(s[field],before[field]);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("gym")&&p.url.includes("soveltava-liikunta")));
});


test("Lieksa correction refuses future, foreign or mismatched proof and preserves newer independently measured temperatures",()=>{
  const f=getFacility("fi-lieksan-uimahalli"),s=f.sections[0];
  s.website="https://api.lipas.fi/v1/sports-places/505890";
  const entry=finnishVisitorReviews.find(r=>r.section===s.id&&r.entries.some(e=>e.lieksaTemperatureCorrection)).entries.find(e=>e.lieksaTemperatureCorrection);
  const proof={url:entry.url,checkedAt:entry.checkedAt};
  assert.equal(recordLieksaPoolTemperatures(s,{...entry,digest:"bad"},proof),false);
  assert.equal(recordLieksaPoolTemperatures(s,entry,{...proof,checkedAt:"2026-12-30T00:00:00Z"}),false);
  s.pools[0].temperatureSource={url:"https://example.com/new",checkedAt:"2027-01-01T06:00:00Z"};
  const newer=structuredClone(s.pools[0]);
  assert.equal(recordLieksaPoolTemperatures(s,entry,proof),true);
  assert.deepEqual(s.pools[0],newer);
  assert.equal(s.pools[1].temperatureApproximate,30);
  const rechecked={...proof,checkedAt:"2027-01-01T06:30:00Z"};
  assert.equal(recordLieksaPoolTemperatures(s,entry,rechecked,true),true);
  assert.deepEqual(s.pools[0],newer);
  assert.deepEqual(s.pools[1].temperatureSource,rechecked);
  const wrong=structuredClone(s);wrong.address="Other address";
  assert.equal(recordLieksaPoolTemperatures(wrong,entry,{...proof,checkedAt:"2027-01-01T07:00:00Z"},true),false);
});


test("USVA's named same-hotel cafe partnership does not imply included spa refreshments",()=>{
  const f=getFacility("fi-usva-spa-helsinki"),s=f.sections[0],before=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts({market:"fi",facilities:[f]},at),true);
  assert.equal(s.amenities.cafe.available,true);
  assert.match(s.amenities.cafe.note,/erillinen Hansa Café Bar & Brasserie/);
  assert.match(s.amenities.cafe.note,/omat maksunsa ja palveluehtonsa/);
  assert.equal(s.amenities.cafe.source.url,"https://usvaspa.fi/memberships/");
  for(const field of ["admission","pools","hours","schedules","visit"])assert.deepEqual(s[field],before[field]);
  const wrong=getFacility(f.id);wrong.sections[0].address="Other street";
  applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at);
  assert.notEqual(wrong.sections[0].amenities.cafe?.available,true);
});


test("Katariina's contracted indoor and outdoor cafe service is shared without claiming summer hours or gym inclusion",()=>{
  const f=getFacility("fi-kotkan-uimala-katariina"),s=f.sections.find(s=>s.id==="fi-katariinan-maauimala"),before=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts({market:"fi",facilities:[f]},at),true);
  assert.equal(s.amenities.cafe.available,true);
  assert.match(s.amenities.cafe.note,/Uimahallia ja maauimalaa palvelee sama/);
  assert.match(s.amenities.cafe.note,/omat aukioloajat/);
  for(const field of ["pools","hours","schedules","exceptions","notices"])assert.deepEqual(s[field],before[field]);
  assert.deepEqual(s.amenities.gym,before.amenities.gym);
  assert.deepEqual(s.amenities.sauna,before.amenities.sauna);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.sectionId===s.id&&p.keys.includes("cafe")&&p.url==="https://paalupartners.fi/toimipaikat"));
});
