import test from "node:test";
import assert from "node:assert/strict";
import isCatalogueSeed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import fiCatalogueSeed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import axCatalogueSeed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {fjorubodinTemperatureReview,recordFjorubodinTemperature} from "../scripts/iceland-fjorubodin-temperature.mjs";
import {nordicScopedPhysical118Reviews as rules} from "../scripts/nordic-scoped-physical118.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const historicalNow="2027-01-01T20:30:00Z";
const market=r=>r.sectionId.split("-")[0];
const catalogue=r=>market(r)==="is"?isCatalogueSeed:market(r)==="fi"?fiCatalogueSeed:axCatalogueSeed;
const seed=r=>{const f=structuredClone(catalogue(r).facilities.find(f=>f.id===(r.facilityId??r.sectionId)));if(r.facilityId)f.sections=f.sections.filter(s=>s.id===r.sectionId);
  // Actual normal 124 merge removes source-less null placeholders. Exact
  // Majvik actual124 shape has no divingTower key; retain strict real prior.
  if(["fi-majvik-pools-sauna","fi-pohjanrannan-kylpyla","fi-hyvinvointikeskus-onnin-uima-allas","fi-monitoimikeskus-virtaalan-uima-allas"].includes(r.sectionId)){assert.deepEqual(f.sections[0].amenities.divingTower,{available:null});delete f.sections[0].amenities.divingTower;}
  if(r.sectionId==="fi-monitoimikeskus-virtaalan-uima-allas"){
    // Exact current public catalogue shape after the independently owned
    // December 30 PTV pool review and the old/current municipal URL alias.
    const s=f.sections[0];assert.equal(s.website,r.website+".html");assert.deepEqual(s.pools,[]);
    s.website=r.website;s.pools=[{name:"Terapia- ja vesiliikunta-allas",kind:"leisure",temperature:[29,29],temperatureSource:{url:"https://www.suomi.fi/palvelut/terapia-ja-vesiliikunta-allas-ristijarven-kunta/a4a244e0-964b-40ae-b3d5-7817a58e026d",checkedAt:"2026-12-30T04:22:01.910Z"}}];
  }
  if(r.sectionId==="is-fjorubodin"){
    const s=f.sections[0];assert.deepEqual(s.pools,[]);
    assert.ok(recordFjorubodinTemperature(s,fjorubodinTemperatureReview,{url:fjorubodinTemperatureReview.url,checkedAt:fjorubodinTemperatureReview.checkedAt}));
  }
  if(r.sectionId==="is-sundlaug-olafsfjardar"){
    // Current independent December 30 reviewed hot-pot basins, before
    // this exact outdoor seating review. The historical seed has three.
    const s=f.sections[0];assert.deepEqual(s.pools.map(p=>p.name),["25 m útilaug","Fosslaug","Barnalaug"]);
    for(const temp of [38,40])s.pools.push({name:`Heitur pottur ${temp} °C`,kind:"leisure",temperature:[temp,temp],temperatureSource:{url:"https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/olafsfjordur-swimming-pool",checkedAt:"2026-12-30T05:53:35.104Z"}});
  }
  if(r.sectionId==="is-geosea"&&Object.hasOwn(r.amenities,"sauna")){
    // Actual Dec31 steam-only correction receipt is the exact null prior.
    const s=f.sections[0];assert.deepEqual(s.amenities.sauna,{available:null,source:{url:"https://www.geosea.is/",checkedAt:"2026-12-10T21:30:00.000Z"}});
    s.amenities.sauna=structuredClone(r.prior.sauna);
  }
  if(r.sectionId==="is-sundlaug-hafnar-i-hornafirdi"&&Object.hasOwn(r.amenities,"sauna")){
    // Actual Dec31 steam-only review withdrawn null receipt has newer
    // date than identical still-null historical seed. Keep strict actual.
    const s=f.sections[0];assert.deepEqual(s.amenities.sauna,{available:null,source:{url:s.website,checkedAt:"2026-12-10T22:30:00.000Z"}});
    s.amenities.sauna=structuredClone(r.prior.sauna);
  }
  if(["is-dalslaug","is-vatnaverold-reykjanesbae"].includes(r.sectionId)&&Object.hasOwn(r.amenities,"sauna")){
    // Actual Dec31 steam-only review withdrew each old seed boolean.
    const s=f.sections[0];assert.deepEqual(s.amenities.sauna,{available:null,source:{url:s.website,checkedAt:"2026-12-10T21:26:00.000Z"}});
    s.amenities.sauna=structuredClone(r.prior.sauna);
  }
  if(r.sectionId==="is-nautholsvik"&&Object.hasOwn(r.amenities,"sauna")){
    // Actual 140 after the exact current municipal address correction,
    // accessibility/pool proof and prior steam-only null correction.
    const s=f.sections[0];assert.equal(s.address,"Nauthólsvegi 106, 102 Reykjavík");
    assert.deepEqual(s.pools,[]);assert.equal(s.amenities.sauna.available,null);
    s.address="Nauthólsvegi 102, 102 Reykjavík";
    s.pools=[{name:"Heitur pottur við hús",kind:"leisure",temperature:[37,39],
      temperatureSource:{url:"https://reykjavik.is/ylstrondin/adgengi",checkedAt:"2026-12-30T04:34:44.057Z"}}];
    s.amenities.sauna=structuredClone(r.prior.sauna);
  }
  if(r.sectionId==="is-myvatn-nature-baths"&&Object.hasOwn(r.amenities,"sauna")){
    // Actual 141 exact steam-only null correction, not the old seed receipt.
    const s=f.sections[0];assert.deepEqual(s.amenities.sauna,{available:null,source:{url:s.website,checkedAt:"2026-12-10T21:30:00.000Z"}});
    s.amenities.sauna=structuredClone(r.prior.sauna);
  }
  if(r.sectionId==="fi-holiday-club-salla"){
    // Exact current three-basin runtime shape, preserving its independent
    // December 30 registry temperatures and own pool measurement.
    const s=f.sections[0];assert.deepEqual(s.pools.map(p=>p.name),["Viihdeallas","Lastenallas","Poreallas","Kuntoallas"]);
    assert.deepEqual(s.amenities.relaxArea,{available:null});delete s.amenities.relaxArea;
    const temperatureSource={url:"https://api.lipas.fi/v2/sports-sites/508103",checkedAt:"2026-12-30T14:15:41.702Z"};
    s.pools=[{name:"Kuntoallas",kind:"lap",length:16,temperature:[26,26],temperatureSource},{name:"Lastenallas",temperature:[30,30],temperatureSource},{name:"Poreallas",temperature:[35,35],temperatureSource}];
  }
  return f;};
const source=r=>({url:r.url,checkedAt:r.checkedAt});
for(const r of rules){
  const keys=Object.keys(r.amenities),late=r.until;
  const now=["is-dalslaug","is-heidarbaer","is-fjorubodin"].includes(r.sectionId)&&keys.includes("gym")?"2027-01-02T12:30:00Z":r.sectionId==="fi-holiday-club-salla"?"2027-01-02T12:00:00Z":r.sectionId==="is-myvatn-nature-baths"&&keys.includes("sauna")?"2027-01-02T10:30:00Z":r.sectionId==="is-nautholsvik"&&keys.includes("sauna")?"2027-01-02T10:00:00Z":r.sectionId==="is-sundlaugin-stokkseyri"&&keys.includes("gym")?"2027-01-02T08:30:00Z":r.sectionId==="is-sundlaugin-solgordum"&&keys.includes("cafe")?"2027-01-02T06:00:00Z":r.sectionId==="is-sundlaug-hafnar-i-hornafirdi"&&(keys.includes("sauna")||keys.includes("gym"))?"2027-01-02T06:00:00Z":r.sectionId==="is-neslaug"&&keys.includes("relaxArea")?"2027-01-02T06:00:00Z":r.sectionId==="is-grandi-spa"&&keys.includes("divingTower")?"2027-01-02T05:30:00Z":r.sectionId==="is-sjalfsbjorg-sundlaug"&&keys.includes("divingTower")?"2027-01-02T05:30:00Z":r.sectionId==="is-sundlaugin-i-grimsey"&&(keys.includes("divingTower")||keys.includes("cafe"))?"2027-01-02T05:30:00Z":r.sectionId==="is-reykjadalslaug"&&keys.includes("accessible")?"2027-01-02T05:00:00Z":["is-sundlaug-dalvikur","is-sundlaugin-holmavik","is-sundlaug-olafsfjardar"].includes(r.sectionId)&&keys.includes("relaxArea")?"2027-01-02T05:00:00Z":["is-urridaholtslaug","is-sundlaugin-breiddalsvik","is-thelamork"].includes(r.sectionId)?"2027-01-02T04:30:00Z":(r.sectionId==="is-laugafell"&&keys.includes("cafe")||r.sectionId==="is-bylta"||r.sectionId==="is-sundlaug-budardals"&&keys.includes("divingTower")||r.sectionId==="is-stapalaug"&&keys.includes("relaxArea"))?"2027-01-02T04:00:00Z":["is-dalslaug","is-vatnaverold-reykjanesbae"].includes(r.sectionId)&&keys.includes("sauna")?"2027-01-02T03:30:00Z":(["fi-hyvinvointikeskus-onnin-uima-allas","fi-monitoimikeskus-virtaalan-uima-allas"].includes(r.sectionId)||["is-secret-lagoon","is-geosea","is-sundlaugin-hofsosi","is-gudlaug"].includes(r.sectionId)&&keys.includes("sauna"))?"2027-01-02T03:00:00Z":["is-sundlaugin-hlodum","is-sundlaugin-faskrudsfirdi","ax-lappo-gasthamn-hamnbastu","ax-grona-udden-strandbastu","ax-hotell-adlon","ax-hotell-savoy","ax-alands-idrottscenter","ax-folkhalsans-allaktivitetshus","fi-majvik-pools-sauna","fi-pohjanrannan-kylpyla"].includes(r.sectionId)?"2027-01-02T02:30:00Z":["is-sundholl-isafjardar","is-sundlaugin-hofsosi","is-gvendarlaug","is-heydalur","is-hraunsnef-natturubod","is-grettislaug-reykjastrond","is-illugastadir"].includes(r.sectionId)?"2027-01-02T02:00:00Z":["is-sjalfsbjorg-sundlaug","is-landmannalaugar","is-laugarfell","is-pollurinn","is-sundlaugin-i-grimsey"].includes(r.sectionId)?"2027-01-02T01:00:00Z":r.sectionId==="ax-saunax"&&keys.length===1&&keys[0]==="cafe"?"2027-01-02T00:30:00Z":historicalNow;
  test(r.sectionId+" scoped physical "+keys.join(", "),async()=>{
    const f=seed(r),s=f.sections[0],before=structuredClone(s),cat={...catalogue(r),facilities:[f]};
    const pre=await collectionHealth(cat,new Date(now));
    for(const k of keys)assert.ok(pre.queue.some(q=>q.section===s.id&&q.field===k),k);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));
    for(const k of keys)assert.deepEqual(s.amenities[k],{available:!r.absent?.includes(k),source:source(r),validTo:r.validTo,guidance:r.amenityGuidance[k]});
    const unchanged=structuredClone(s);
    for(const k of keys){if(before.amenities[k]===undefined)delete unchanged.amenities[k];else unchanged.amenities[k]=before.amenities[k];}
    if(r.note){
      assert.deepEqual(s.visit.notes,[...before.visit.notes,r.note]);
      assert.deepEqual(s.visit.links,[...before.visit.links,{url:r.url,title:r.visitLinkTitle}]);
      unchanged.visit=before.visit;
    }
    assert.deepEqual(unchanged,before);
    assert.ok(isCatalogue(cat));
    const post=await collectionHealth(cat,new Date(now)),expired=await collectionHealth(cat,new Date(late));
    for(const k of keys){
      assert.ok(!post.queue.some(q=>q.section===s.id&&q.field===k),k);
      assert.ok(expired.queue.some(q=>q.section===s.id&&q.field===k),k);
    }
    const exact=seed(r),section=exact.sections[0];
    assert.ok(applyNordicVisitorReview(market(r),exact,section,{facility:exact,section},now));
    for(const k of keys)assert.deepEqual(section.amenities[k],s.amenities[k]);
    const pages=nordicReviewedArticles(market(r),exact,now,true).filter(p=>p.rules.includes(r));
    assert.equal(pages.length,1);assert.ok(keys.every(k=>pages[0].keys.includes(k)));
    assert.ok(pages[0].rules.every(other=>other.digest===r.digest));
    assert.ok(!nordicReviewedArticles(market(r),exact,late,true).some(p=>p.rules.includes(r)));
  });
  test(r.sectionId+" scope, independent evidence and expiry "+keys.join(", "),()=>{
    for(const alter of [
      s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",
      s=>s.reservationOnly=!s.reservationOnly,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),
      s=>s.environment="different",
    ]){
      const s=seed(r).sections[0];alter(s);const b=structuredClone(s);
      assert.ok(!recordNordicVisitorFacts(s,r,source(r)));assert.deepEqual(s,b);
    }
    const original=seed(r).sections[0],base=structuredClone(original);
    for(const [review,proof] of [[{...r,digest:"0".repeat(64)},source(r)],
      [r,{url:"https://example.com/other",checkedAt:r.checkedAt}],
      [r,{url:r.url,checkedAt:late}],[r,{url:r.url,checkedAt:"2026-12-31T00:00:00Z"}]]){
      assert.ok(!recordNordicVisitorFacts(original,review,proof));assert.deepEqual(original,base);
    }
    for(const replacement of [{available:true,source:{url:"https://example.com/new",checkedAt:now}},
      {available:false,source:{url:"https://example.com/new",checkedAt:now}},
      {available:null,source:{url:"https://example.com/new",checkedAt:now}}]){
      const current=seed(r).sections[0];for(const k of keys)current.amenities[k]=structuredClone(replacement);
      const b=structuredClone(current);
      assert.equal(recordNordicVisitorFacts(current,r,source(r)),Boolean(r.note));
      assert.deepEqual(current.amenities,b.amenities);
      if(r.note)current.visit=b.visit;
      assert.deepEqual(current,b);
      assert.ok(!recordNordicVisitorFacts(current,r,{url:r.url,checkedAt:late}));
    }
    const f=seed(r),section=f.sections[0];
    applyNordicVisitorReview(market(r),f,section,{facility:f,section},late);
    for(const k of keys)assert.equal(section.amenities[k]?.available??null,null);
  });
}

test("128 Lappo exact private hamnbastu cannot alter adjacent public strandbastu",()=>{
  const f=structuredClone(axCatalogueSeed.facilities.find(f=>f.id==="ax-lappo-gasthamn"));
  const r=rules.find(r=>r.sectionId==="ax-lappo-gasthamn-hamnbastu");
  const shore=f.sections.find(s=>s.id==="ax-lappo-gasthamn-strandbastu");
  const harbor=f.sections.find(s=>s.id===r.sectionId),before=structuredClone(shore);
  assert.ok(!recordNordicVisitorFacts(shore,r,source(r)));assert.deepEqual(shore,before);
  assert.ok(applyNordicVisitorReview("ax",f,harbor,{facility:f,section:harbor},"2027-01-02T02:30:00Z"));
  assert.deepEqual(shore,before);
  assert.ok(["gym","hotTub","cafe"].every(k=>harbor.amenities[k].available===false));
  const articles=nordicReviewedArticles("ax",f,"2027-01-02T02:30:00Z",true);
  assert.ok(articles.some(p=>p.sectionId===harbor.id&&p.rules.includes(r)));
  assert.ok(!articles.some(p=>p.sectionId===shore.id&&p.rules.includes(r)));
});

test("131 Byltu exact old steam receipt is corrected without overwriting independent sauna evidence",()=>{
  const r=rules.find(r=>r.sectionId==="is-bylta"),f=seed(r),s=f.sections[0];
  s.amenities.sauna={available:true,source:{url:r.website,checkedAt:"2026-12-12T09:00:10.145Z"}};
  assert.ok(applyNordicVisitorReview("is",f,s,{facility:f,section:s},"2027-01-02T04:00:00Z"));
  assert.equal(s.amenities.sauna.available,false);
  assert.match(s.amenities.sauna.guidance,/rakt eimbað/);
  const independent=seed(r),i=independent.sections[0],proof={available:true,source:{url:r.website,checkedAt:"2027-01-02T03:00:00Z"}};
  i.amenities.sauna=structuredClone(proof);
  applyNordicVisitorReview("is",independent,i,{facility:independent,section:i},"2027-01-02T04:00:00Z");
  assert.deepEqual(i.amenities.sauna,proof);
});
