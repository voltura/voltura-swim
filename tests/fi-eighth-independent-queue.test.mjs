import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {flamingoSportLaneFingerprint,flamingoSportLaneUrl} from "../scripts/fi-flamingo-sport-lane.mjs";
const now="2027-01-01T03:12:00Z";
const next="2027-01-01T03:13:00Z";
const makeFacility = (review,section) => ({id:review.facility??review.section,municipalityCode:review.code,sections:[section]});
const baseSection = review=>({id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,reservationOnly:review.reservationOnly,
  amenities:{},sources:{},pools:[],hours:[{kind:"swim"}],exceptions:[],holidays:[],admission:[],notices:[],visit:{notes:[],links:[]}});
const proofText="<title>Exact spa article</title><article>Independent measured length</article>";

test("St. George 8m basin is a new dimension, not a public admission or pool temperature",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-st-george-care"),entry=review.entries.find(e=>e.geometry);
  const section=baseSection(review),f=makeFacility(review,section),before=structuredClone(section);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);assert.deepEqual(page.keys,["dimensions"]);
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  assert.throws(()=>applyFinnishVisitorPage(page,section,proofText,now));assert.deepEqual(section,before);
  assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T02:00:00Z"));
  applyFinnishVisitorPage(proof,section,proofText,now);
  assert.deepEqual(section.pools,[{name:"Uima-allas",kind:"leisure",length:8},{name:"Kylmäallas",kind:"leisure"}]);
  assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  assert.equal(section.poolCount,undefined);assert.deepEqual(section.hours,before.hours);
  assert.deepEqual(section.admission,before.admission);assert.equal(section.reservationOnly,true);
  applyFinnishVisitorPage(proof,section,proofText,next);assert.equal(section.sources.poolMeasurements.checkedAt,next);
  const later={...structuredClone(before),pools:[{name:"Independent basin",length:10}]};const unchanged=structuredClone(later);
  applyFinnishVisitorPage(proof,later,proofText,now);assert.deepEqual(later,unchanged);
  const notice=review.entries.find(e=>e.plannedNotice),n=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===notice);
  applyFinnishVisitorPage({...n,entry:{...notice,digest:nordicPageFingerprint(proofText,n.url).digest}},section,proofText,now);
  assert.equal(section.notices[0].from,"2027-02-22");assert.equal(section.notices[0].to,"2027-02-26");assert.equal(section.closure,undefined);
});

const modal="<title>Exact Flamingo article</title><article><a class='js-open-inline-modal' data-id='modal-sporttiallas' href='#'><h3>Sporttiallas</h3>Tutustu</a></article><div id='modal-sporttiallas' class='c-modal--attraction c-modal--inline' aria-hidden='true'><h2>Sporttiallas</h2><p>Kuntouimareille löytyy (2,5 m x 25 m) kuntouintirata.</p></div>";
test("Flamingo opens only the paired visible sport-pool dialog, rejects arbitrary hidden copies",()=>{
  const fp=flamingoSportLaneFingerprint(modal,flamingoSportLaneUrl);assert(fp.text.includes("2,5 m x 25 m"));
  for(const broken of [
    modal.replace("data-id='modal-sporttiallas'","data-id='modal-other'"),
    modal.replace("aria-hidden='true'","aria-hidden='false'"),
    modal.replace("<article>","<article hidden>"),
    modal.replace("<p>","<p hidden>"),
    modal.replace("25 m","50 m"),
    modal.replace("<h2>Sporttiallas</h2>","<h2>Kylmäallas</h2>"),
    modal+modal,
  ]) assert.throws(()=>flamingoSportLaneFingerprint(broken,flamingoSportLaneUrl));
});
test("Flamingo 25m swim lane answers dimensions without substituting basin length or width",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-flamingo-spa-vesipuisto"),entry=review.entries.find(e=>e.flamingoSportLane),
    initial=review.entries.find(e=>e.inventory?.length===0),section=baseSection(review);
  const f=makeFacility(review,section);assert(recordFinnishVisitorFacts(section,initial,now));
  const before=structuredClone(section),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["dimensions"]);
  const proof={...page,entry:{...entry,digest:flamingoSportLaneFingerprint(modal,page.url).digest}};
  assert.throws(()=>applyFinnishVisitorPage(page,section,modal,now));assert.deepEqual(section,before);
  applyFinnishVisitorPage(proof,section,modal,now);
  assert.equal(section.pools[0].swimLength,25);assert.equal(section.pools[0].length,undefined);assert.equal(section.pools[0].width,undefined);
  assert.deepEqual(section.pools[0].temperatureSource,before.pools[0].temperatureSource);
  assert.deepEqual(section.pools.slice(1),before.pools.slice(1));
  assert.deepEqual(section.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  assert(!recordFinnishVisitorFacts(section,initial,next,true));assert.equal(section.pools[0].swimLength,25);
  applyFinnishVisitorPage(proof,section,modal,next);assert.equal(section.sources.poolMeasurements.checkedAt,next);
  const altered={...structuredClone(before),pools:[{...before.pools[0],length:24},...before.pools.slice(1)]};const unchanged=structuredClone(altered);
  applyFinnishVisitorPage(proof,altered,modal,now);assert.deepEqual(altered,unchanged);
  const wrong={...structuredClone(before),id:"fi-flamingo-spa"};assert(!recordFinnishVisitorFacts(wrong,entry,now,true));assert.equal(wrong.pools[0].swimLength,undefined);
});

test("Scoped cafés and winter saunas fill only the requested unknown amenity",()=>{
  for(const [id,key,answer] of [
    ["fi-forever-toolo-uima-allas","cafe",true],
    ["fi-sotkamon-talviuintipaikka","sauna",false],
    ["fi-kimmel-spa-joensuu","accessible",true],
    ["fi-levi-hotel-spa","accessible",true],
  ]){
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.amenities?.[key]===answer&&e.checkedAt>="2027-01-01T02:44:00Z");
    const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
    const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
    assert.deepEqual(page.keys,[key]);
    assert.throws(()=>applyFinnishVisitorPage(page,s,proofText,now));
    assert.deepEqual(s,before);
    const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
    applyFinnishVisitorPage(verified,s,proofText,now);
    assert.equal(s.amenities[key].available,answer);
    assert.equal(s.amenities[key].note,entry.amenityNotes[key]);
    assert.equal(s.amenities[key].source.url,entry.url);
    assert.deepEqual({...s,amenities:{}},before);
    const protectedSection=structuredClone(before);
    protectedSection.amenities[key]={available:!answer,source:{url:"https://independent.example/",checkedAt:now}};
    const intact=structuredClone(protectedSection);
    applyFinnishVisitorPage(verified,protectedSection,proofText,now);
    assert.deepEqual(protectedSection,intact);
  }
});

test("Unsupported legacy refreshment and sauna observations remain blocked; only distinct reviewed sources qualify",()=>{
  for(const [id,key] of [["fi-kauniaisten-uimahalli","cafe"],["fi-usva-spa-helsinki","cafe"],["fi-sahanlammen-talviuintipaikka","sauna"],["fi-vesannon-talviuintipaikka","sauna"]]){
    const r=finnishVisitorReviews.find(r=>r.section===id);
    // USVA subsequently supplied distinct, exact same-hotel café-partner
    // evidence; the older order-only refreshment source still cannot set it.
    // The later Sahanlampi review explicitly corroborates an older official
    // no-sauna statement with the current city-owned PTV inventory and the
    // exact current winter bathing cabin. The Vesanto review confirms the
    // completed mobile sauna project with the current municipal season.
    // Allow only those newly proved, explicitly scoped sources and values.
    const allowed = {
      "fi-usva-spa-helsinki": {key:"cafe",value:true,url:"https://usvaspa.fi/memberships/"},
      "fi-sahanlammen-talviuintipaikka": {key:"sauna",value:false,url:"https://www.suomi.fi/palvelut/uimarannat-ja-avannot-seinajoen-kaupunki/5299ba45-4ceb-461e-a732-b4239af850ac",proofAt:"2027-01-01T07:26:28.345Z"},
      "fi-vesannon-talviuintipaikka": {key:"sauna",value:true,url:"https://vesanto.fi/hyvinvointi/liikunta-ja-ulkoilu/puistot-ja-uimarannat/talviuintipaikka/",proofAt:"2027-01-01T07:25:48.614Z"},
    }[id];
    assert.ok(!r?.entries.some(e=>e.checkedAt>="2027-01-01T02:44:00Z"&&
      Object.hasOwn(e.amenities??{},key)&&
      !(allowed&&key===allowed.key&&e.amenities[key]===allowed.value&&e.url===allowed.url&&
        (!allowed.proofAt||e.checkedAt===allowed.proofAt))));
  }
});
test("Kimmel event classes expire after the last verified programme, independently of admission",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-kimmel-spa-joensuu"),entry=review.entries.find(e=>e.courseValidTo);
  const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["classes"]);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  applyFinnishVisitorPage(verified,s,proofText,now);
  assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.validTo,"2027-03-07");
  assert.deepEqual({...s,amenities:{}},before);
  applyFinnishVisitorPage(verified,s,proofText,next);assert.equal(s.amenities.classes.source.checkedAt,next);
  const expiredAt="2027-03-07T22:00:00Z",after=structuredClone(s);
  assert.equal(finnishVisitorPages("fi",f,expiredAt,true).some(p=>p.entry===entry),false);
  assert.equal(recordFinnishVisitorFacts(s,entry,expiredAt,true),false);
  assert.deepEqual(s,after);
  const wrong=baseSection({...review,section:"not-the-kimmel"});assert.equal(recordFinnishVisitorFacts(wrong,entry,now,true),false);
  const independent=baseSection(review);independent.amenities.classes={available:true,validTo:"2027-06-01",source:{url:"https://another.example/",checkedAt:now}};
  const intact=structuredClone(independent);
  assert.equal(recordFinnishVisitorFacts(independent,entry,now,true),false);assert.deepEqual(independent,intact);
});

test("Levi's 20m fitness lane is a separate measured feature, preserving prior basin temperatures",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-levi-hotel-spa"),entry=review.entries.find(e=>e.leviFitnessLane);
  const s=baseSection(review),f=makeFacility(review,s);
  const temperatureSource={url:"https://api.lipas.fi/v2/sports-sites/505755",checkedAt:"2026-12-30T04:56:46.989Z"};
  s.pools=["Monitoimiallas","Terapia-allas","Kylmäallas"].map((name,i)=>({name,temperature:i===2?[9,9]:[31,31],temperatureSource}));
  const before=structuredClone(s),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["dimensions"]);
  const pdf=Buffer.from("%PDF-exact-reviewed-visitor-guide");
  assert.throws(()=>applyFinnishVisitorPage(page,s,pdf,now));assert.deepEqual(s,before);
  assert(recordFinnishVisitorFacts(s,entry,now));
  assert.deepEqual(s.pools.slice(0,3),before.pools);
  assert.deepEqual(s.pools[3],{name:"Kuntoiluallas",kind:"lap",swimLength:20});
  assert.equal(s.poolCount,undefined);
  assert.deepEqual(s.sources.poolMeasurements,{url:entry.url,checkedAt:entry.checkedAt});
  assert(recordFinnishVisitorFacts(s,entry,next,true));assert.equal(s.sources.poolMeasurements.checkedAt,next);
  assert.equal(s.amenities.divingTower,undefined);
  const altered=structuredClone(before);altered.pools[1].length=16;
  altered.amenities=structuredClone(s.amenities);
  const intact=structuredClone(altered);
  assert.equal(recordFinnishVisitorFacts(altered,entry,next,true),false);assert.deepEqual(altered,intact);
});
