import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-liperin-uimahalli-liprakka",url="https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",now="2027-01-01T11:48:00Z";
test("Liprakka's explicit two 27C basins exclude warm whirlpool but not main-basin massage",async()=>{
  const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
  const entry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
  s.amenities.hotTub={available:null};const pools=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
  applyFinnishVisitorFacts(cat,now);const proof=structuredClone(s.amenities.hotTub);
  assert.equal(proof.available,false);assert.equal(proof.validTo,"2027-06-30");assert.equal(proof.source.url,url);assert.match(proof.note,/kaksi 27 °C allasta/u);assert.match(proof.note,/kaksi vesihierontapistettä/u);assert.match(proof.note,/ei sulje pois kuntoaltaan vesihierontaa/u);assert.equal(proof.source.checkedAt,entry.checkedAt);
  assert.deepEqual(s.pools,pools);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
  recordFinnishVisitorFacts(s,entry,"2027-03-01T10:00:00Z",true);assert.deepEqual(s.amenities.hotTub,proof);
  assert.equal(documentedAmenity(s,"hotTub","2027-06-30").available,false);assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
    if(s.id==="fi-korson-uimahalli")assert.equal(documentedAmenity(s,"hotTub","2027-04-01").available,null);
  const h=await collectionHealth(cat,new Date("2027-07-01T12:00:00Z"));assert.ok(h.queue.some(q=>q.section===id&&q.field==="hotTub"));
  s.amenities.hotTub={available:null};recordFinnishVisitorFacts(s,entry,"2027-07-01T12:00:00Z",true);assert.deepEqual(s.amenities.hotTub,{available:null});
  s.pools[1].temperature=[32,32];recordFinnishVisitorFacts(s,entry,now);assert.deepEqual(s.amenities.hotTub,{available:null});
  s.pools=structuredClone(pools);s.pools.push({name:"Poreallas",temperature:[35,35]});recordFinnishVisitorFacts(s,entry,now);assert.deepEqual(s.amenities.hotTub,{available:null});
  s.pools=structuredClone(pools);s.amenities.babysim={available:null};recordFinnishVisitorFacts(s,{...entry,amenities:{babysim:false}},now);assert.deepEqual(s.amenities.babysim,{available:null});
  const newer={available:true,source:{url:s.website,checkedAt:"2027-02-01T00:00:00Z"}};s.amenities.hotTub=structuredClone(newer);applyFinnishVisitorFacts(cat,"2027-02-02T10:00:00Z");assert.deepEqual(s.amenities.hotTub,newer);
});

test("exact current cool-pool inventory negatives stay venue and basin specific",async()=>{
  const ids=[
    "fi-saaren-uimahalli","fi-utsjoen-uimahalli","fi-hyvinvointikeskus-onnin-uima-allas","fi-petreliuksen-uimahalli","fi-hervannan-uimahalli",
    "fi-korson-uimahalli","fi-karhulan-uimahalli","fi-pirkkolan-uimahalli","fi-vetelin-uimahalli","fi-rantakylan-uimahalli",
    "fi-tikkurilan-uimahalli","fi-kauniaisten-uimahalli","fi-siuntion-uimahalli",
    "fi-lappeenrannan-uimahalli","fi-lauritsalan-uimahalli","fi-kuusamon-uimahalli",
    "fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu","fi-helsingin-suomalaisen-yhteiskoulun-uimahalli"
  ];
  const cat={...fi,facilities:structuredClone(fi.facilities.filter(f=>ids.includes(f.id)))};
  assert.equal(cat.facilities.length,ids.length);
  // The actual 1 January collector has newer independently sourced cold
  // pool temperature and canonical LIPAS identity for these two venues.
  const karhula=cat.facilities.find(f=>f.id==="fi-karhulan-uimahalli").sections[0];
  const cold=karhula.pools.find(p=>p.name==="Kylmävesiallas");
  cold.temperature=[5,5];cold.temperatureSource={url:"https://www.suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f",checkedAt:"2026-12-12T09:35:00.000Z"};
  cat.facilities.find(f=>f.id==="fi-vetelin-uimahalli").sections[0].website="https://api.lipas.fi/v1/sports-places/506006";
  cat.facilities.find(f=>f.id==="fi-kuusamon-uimahalli").sections[0].website="https://api.lipas.fi/v1/sports-places/505872";

  const reviewFor=id=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough&&e.amenities.hotTub===false);
  for(const f of cat.facilities){
    const s=f.sections[0];s.amenities.hotTub={available:true,source:{url:s.website,checkedAt:"2026-12-31T23:59:59Z"}};
    applyFinnishVisitorFacts({...cat,facilities:[f]},"2027-01-01T12:18:00Z");
    s.amenities.hotTub={available:null};
    const original=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
    applyFinnishVisitorFacts({...cat,facilities:[f]},"2027-01-01T12:18:00Z");
    const e=reviewFor(s.id),actual=structuredClone(s.amenities.hotTub);
    assert.equal(actual.available,false,s.id);assert.equal(actual.validTo,s.id==="fi-korson-uimahalli"?"2027-03-31":"2027-06-30");assert.equal(actual.source.checkedAt,e.checkedAt);
    assert.equal(actual.source.url,e.url);assert.match(actual.note,/lämmintä poreallasta/u);
    assert.deepEqual(s.pools,original);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
    recordFinnishVisitorFacts(s,e,"2027-03-01T10:00:00Z",true);assert.deepEqual(s.amenities.hotTub,actual);
    assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
    if(s.id==="fi-korson-uimahalli")assert.equal(documentedAmenity(s,"hotTub","2027-04-01").available,null);
    s.amenities.hotTub={available:null};
    recordFinnishVisitorFacts(s,e,"2027-07-01T12:00:00Z",true);assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools[0].temperature=[35,35];recordFinnishVisitorFacts(s,e,"2027-01-01T12:18:00Z");assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools=structuredClone(original);s.pools.push({name:"New basin",temperature:36});recordFinnishVisitorFacts(s,e,"2027-01-01T12:18:00Z");assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools=structuredClone(original);s.amenities.babysim={available:null};recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},"2027-01-01T12:18:00Z");assert.deepEqual(s.amenities.babysim,{available:null});
    const independent={available:true,source:{url:s.website,checkedAt:"2027-02-01T00:00:00Z"}};
    s.amenities.hotTub=structuredClone(independent);recordFinnishVisitorFacts(s,e,"2027-02-01T01:00:00Z");assert.deepEqual(s.amenities.hotTub,independent);
    const wrong=structuredClone(s);wrong.id="unrelated";wrong.amenities.hotTub={available:null};
    recordFinnishVisitorFacts(wrong,e,"2027-01-01T12:18:00Z");assert.deepEqual(wrong.amenities.hotTub,{available:null});
    s.amenities.hotTub=actual;
  }
  const health=await collectionHealth(cat,new Date("2027-07-01T12:00:00Z"));
  for(const id of ids)assert.ok(health.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
});
