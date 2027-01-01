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
    "fi-mantan-uimahalli","fi-pyhajarven-uimahalli",
    "fi-kilon-uimahalli","fi-martinlaakson-uimahalli","fi-imatran-uimahalli","fi-vihdin-uimahalli",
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
  cat.facilities.find(f=>f.id==="fi-vihdin-uimahalli").sections[0].website="https://api.lipas.fi/v1/sports-places/506021";
  cat.facilities.find(f=>f.id==="fi-mantan-uimahalli").sections[0].website="https://api.lipas.fi/v1/sports-places/505912";
  cat.facilities.find(f=>f.id==="fi-mantan-uimahalli").sections[0].sources.address={url:"https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",checkedAt:"2026-12-30T04:24:14.084Z"};
  cat.facilities.find(f=>f.id==="fi-pyhajarven-uimahalli").sections[0].website="https://api.lipas.fi/v1/sports-places/505946";

  const reviewFor=id=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough&&e.amenities.hotTub===false);
  for(const f of cat.facilities){
    const s=f.sections[0];s.amenities.hotTub={available:true,source:{url:s.website,checkedAt:"2026-12-31T23:59:59Z"}};
    applyFinnishVisitorFacts({...cat,facilities:[f]},"2027-01-01T12:48:00Z");
    s.amenities.hotTub={available:null};
    const original=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
    applyFinnishVisitorFacts({...cat,facilities:[f]},"2027-01-01T12:48:00Z");
    const e=reviewFor(s.id),actual=structuredClone(s.amenities.hotTub);
    assert.equal(actual.available,false,s.id);assert.equal(actual.validTo,({"fi-korson-uimahalli":"2027-03-31","fi-imatran-uimahalli":"2027-04-25","fi-vihdin-uimahalli":"2027-06-24"}[s.id]??"2027-06-30"));assert.equal(actual.source.checkedAt,e.checkedAt);
    assert.equal(actual.source.url,e.url);assert.match(actual.note,/lämmintä poreallasta/u);
    assert.deepEqual(s.pools,original);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
    recordFinnishVisitorFacts(s,e,"2027-03-01T10:00:00Z",true);assert.deepEqual(s.amenities.hotTub,actual);
    assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
    if(s.id==="fi-korson-uimahalli")assert.equal(documentedAmenity(s,"hotTub","2027-04-01").available,null);
    if(s.id==="fi-imatran-uimahalli")assert.equal(documentedAmenity(s,"hotTub","2027-04-26").available,null);
    if(s.id==="fi-vihdin-uimahalli")assert.equal(documentedAmenity(s,"hotTub","2027-06-25").available,null);
    s.amenities.hotTub={available:null};
    recordFinnishVisitorFacts(s,e,"2027-07-01T12:00:00Z",true);assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools[0].temperature=[35,35];recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools=structuredClone(original);s.pools.push({name:"New basin",temperature:36});recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.deepEqual(s.amenities.hotTub,{available:null});
    s.pools=structuredClone(original);s.amenities.babysim={available:null};recordFinnishVisitorFacts(s,{...e,amenities:{babysim:false}},"2027-01-01T12:48:00Z");assert.deepEqual(s.amenities.babysim,{available:null});
    const independent={available:true,source:{url:s.website,checkedAt:"2027-02-01T00:00:00Z"}};
    s.amenities.hotTub=structuredClone(independent);recordFinnishVisitorFacts(s,e,"2027-02-01T01:00:00Z");assert.deepEqual(s.amenities.hotTub,independent);
    const wrong=structuredClone(s);wrong.id="unrelated";wrong.amenities.hotTub={available:null};
    recordFinnishVisitorFacts(wrong,e,"2027-01-01T12:48:00Z");assert.deepEqual(wrong.amenities.hotTub,{available:null});
    s.amenities.hotTub=actual;
  }
  const health=await collectionHealth(cat,new Date("2027-07-01T12:00:00Z"));
  for(const id of ids)assert.ok(health.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
});

test("Vuosaari confirmed baby-swim resumption replaces only exact obsolete timing",()=>{
  const id="fi-vuosaaren-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0];
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.priorAmenities?.babysim);
  s.amenities.babysim=structuredClone(e.priorAmenities.babysim);
  const old=structuredClone(s.amenities.babysim),pools=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
  applyFinnishVisitorFacts({...fi,facilities:[f]},"2027-01-01T12:48:00Z");
  assert.equal(s.amenities.babysim.available,true);assert.match(s.amenities.babysim.note,/20\.2\.2027/u);
  assert.match(s.amenities.babysim.note,/8\.00–10\.30/u);assert.match(s.amenities.babysim.note,/25\.1\.2027/u);
  assert.equal(s.amenities.babysim.source.url,e.url);
  assert.deepEqual(s.pools,pools);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
  const independent={...old,note:"Independent current details",source:{url:s.website,checkedAt:"2027-01-01T12:30:00Z"}};
  s.amenities.babysim=independent;
  recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.deepEqual(s.amenities.babysim,independent);
});

test("Jakomäki's scheduled 2027 baby programme expires without affecting independent classes",()=>{
  const id="fi-jakomaen-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections[0];
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.courseValidTo);
  s.amenities.babysim={available:null};const pools=structuredClone(s.pools),prices=structuredClone(s.admission),classes=structuredClone(s.amenities.classes);
  applyFinnishVisitorFacts({...fi,facilities:[f]},"2027-01-01T12:48:00Z");
  assert.equal(s.amenities.babysim.available,true);assert.equal(s.amenities.babysim.validTo,"2027-03-20");
  assert.match(s.amenities.babysim.note,/16\.1\.–20\.3\./u);
  assert.match(s.amenities.babysim.note,/Tarkista ilmoittautuminen/u);
  assert.equal(documentedAmenity(s,"babysim","2027-03-21").available,null);
  assert.deepEqual(s.amenities.classes,classes);assert.deepEqual(s.pools,pools);assert.deepEqual(s.admission,prices);
  const old=structuredClone(s.amenities.babysim);recordFinnishVisitorFacts(s,e,"2027-03-01T12:00:00Z",true);
  assert.equal(s.amenities.babysim.validTo,old.validTo);
  s.amenities.babysim={available:null};recordFinnishVisitorFacts(s,e,"2027-03-21T12:00:00Z",true);
  assert.deepEqual(s.amenities.babysim,{available:null});
});

test("Exact complete indoor inventories append only omitted named basins",async()=>{
  for(const [id,count,expected] of [
    ["fi-ylojarven-urheilutalon-uimahalli",4,[{name:"Kylmäallas",kind:"leisure",temperature:[10,10]}]],
    ["fi-ulvilan-uimahalli",3,[{name:"Kahluuallas",kind:"leisure",length:3.5,temperature:[28,28]}]],
    ["fi-euran-uimahalli",4,[{name:"Kylmäallas",kind:"leisure",temperature:[6,8]}]],
    ["fi-karkolan-uimahalli",2,[{name:"Kylmäallas",kind:"leisure",temperature:[8,8]}]],
    ["fi-vaasan-uimahalli",3,[{name:"Vauva-allas",kind:"leisure",depth:[0.1,0.25],temperatureRangeApproximate:[30,32]}]],
    ["fi-tampereen-uintikeskus",4,[{name:"Kahluuallas",kind:"leisure",depth:[0.3,0.3],temperature:[28,28]},{name:"Kylmäallas",kind:"leisure",temperature:[7,7]}]]
  ]){
    const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
    if(id==="fi-vaasan-uimahalli")s.website="https://www.vaasa.fi/liikunta/";
    if(id==="fi-karkolan-uimahalli")s.website="https://api.lipas.fi/v1/sports-places/505876";
    if(id==="fi-ylojarven-urheilutalon-uimahalli")s.website="https://api.lipas.fi/v1/sports-places/506005";
    const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.completeCoolInventory);
    s.amenities.hotTub={available:null};assert.equal(s.pools.length,count);const original=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
    applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");
    assert.deepEqual(s.pools.slice(0,count),original);assert.equal(s.pools.length,count+expected.length);
    for(const [i,added] of expected.entries()){
      const {temperatureSource,...other}=s.pools[count+i];
      assert.deepEqual(other,added);assert.ok(temperatureSource.url);
      assert.equal(temperatureSource.url,({"fi-tampereen-uintikeskus":"https://api.lipas.fi/v2/sports-sites/505972","fi-ylojarven-urheilutalon-uimahalli":"https://api.lipas.fi/v2/sports-sites/506005","fi-ulvilan-uimahalli":"https://api.lipas.fi/v2/sports-sites/506002"}[id]??e.url));
    }
    assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
    assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
    const after=structuredClone(s.pools);applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");assert.deepEqual(s.pools,after);
    for(const mutate of [s=>{s.pools.push({name:"New basin",temperature:36})},s=>{s.pools[0].length=33},s=>{s.id="outdoor"},s=>{s.environment="outdoor"},s=>{s.poolCount=99},s=>{s.sources.poolMeasurements={url:"https://example.com/current",checkedAt:"2027-01-02T00:00:00Z"}}]){
      const wrong=structuredClone(s);wrong.pools=structuredClone(original);wrong.amenities.hotTub={available:null};mutate(wrong);
      const prior=structuredClone(wrong.pools);recordFinnishVisitorFacts(wrong,e,"2027-01-02T12:00:00Z");
      assert.deepEqual(wrong.pools,prior);assert.equal(wrong.amenities.hotTub.available,null);
    }
    const expired=structuredClone(s);expired.pools=structuredClone(original);expired.amenities.hotTub={available:null};
    recordFinnishVisitorFacts(expired,e,"2027-07-01T12:00:00Z");assert.deepEqual(expired.pools,original);assert.equal(expired.amenities.hotTub.available,null);
    assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
    const health=await collectionHealth(cat,new Date("2027-07-01T12:00:00Z"));assert.ok(health.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  }
});

test("Haapavesi appends exact cold basin without classifying the main bubble recess",()=>{
  const id="fi-haapaveden-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const entry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.basinInventoryOnly);
  const geometry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.geometry);recordFinnishVisitorFacts(s,geometry,"2027-01-01T12:48:00Z");
  const old=structuredClone(s.pools);s.amenities.hotTub={available:null};assert.equal(old.length,3);
  applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");
  assert.deepEqual(s.pools.slice(0,3),old);assert.equal(s.pools.length,4);
  assert.deepEqual(s.pools[3],{name:"Kylmäallas",kind:"leisure",length:1.8,width:1.8,depth:[1.2,1.2],temperature:[10,10],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505796",checkedAt:"2027-01-01T12:32:09.866Z"}});
  assert.deepEqual(s.amenities.hotTub,{available:null});
  const after=structuredClone(s.pools);applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");assert.deepEqual(s.pools,after);
  const wrong=structuredClone(s);wrong.pools=structuredClone(old);wrong.pools[1].length=33;
  const before=structuredClone(wrong.pools);recordFinnishVisitorFacts(wrong,entry,"2027-01-01T12:48:00Z");
  assert.deepEqual(wrong.pools,before);assert.deepEqual(wrong.amenities.hotTub,{available:null});
  const expired=structuredClone(s);expired.pools=structuredClone(old);
  recordFinnishVisitorFacts(expired,entry,"2027-07-01T00:00:00Z");assert.deepEqual(expired.pools,old);
  recordFinnishVisitorFacts(expired,{...entry,amenities:{hotTub:false}},"2027-01-01T12:48:00Z");assert.deepEqual(expired.amenities.hotTub,{available:null});
});

test("Jakomäki's two current named basins exclude a separate whirlpool without affecting baby programme",()=>{
  const id="fi-jakomaen-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
  s.amenities.hotTub={available:null};const pools=structuredClone(s.pools);
  applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");
  assert.deepEqual(s.pools,pools);assert.equal(s.amenities.hotTub.available,false);
  assert.equal(s.amenities.hotTub.validTo,"2027-06-30");assert.equal(s.amenities.babysim.available,true);
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  s.amenities.hotTub={available:null};s.pools.push({name:"New warm pool",temperature:[34,34]});
  recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.equal(s.amenities.hotTub.available,null);
});

test("Siltamäki typed current lap and child basins do not imply a separate whirlpool",()=>{
  const id="fi-siltamaen-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
  s.pools[1].temperature=[30,30];s.amenities.hotTub={available:null};const pools=structuredClone(s.pools);
  applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");
  assert.deepEqual(s.pools,pools);assert.equal(s.amenities.hotTub.available,false);
  assert.equal(s.amenities.hotTub.validTo,"2027-06-30");assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  s.amenities.hotTub={available:null};s.pools.push({name:"New warm pool",temperature:[34,34]});
  recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.equal(s.amenities.hotTub.available,null);
});

test("Töölö and Kallio append independently verified basins without classifying hydromassage",()=>{
  for(const [id,count,expected] of [
    ["fi-toolon-uimahalli",6,[{name:"Kahluuallas",kind:"leisure",length:3,width:2,depth:[0.2,0.2],temperature:[30,30]},{name:"Kylmävesiallas",kind:"leisure",length:2,width:2,depth:[0.7,1.4],temperature:[6,8]}]],
    ["fi-urheiluhallit-kallio",4,[{name:"Vesihieronta-allas",kind:"leisure",depth:[1,1],temperature:[30,30]},{name:"Kylmävesiallas",kind:"leisure",depth:[1,1],temperature:[6,8]}]]
  ]){
    const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
    const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.basinInventoryOnly);
    if(id==="fi-urheiluhallit-kallio")s.pools[1].temperature=[30,30];
    s.poolCount=count;s.sources.poolMeasurements={url:e.url,checkedAt:"2026-12-10T23:10:00.000Z"};
    s.amenities.hotTub={available:null};const old=structuredClone(s.pools);assert.equal(old.length,count-2);
    applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");assert.deepEqual(s.pools.slice(0,count-2),old);assert.equal(s.pools.length,count);
    for(const [i,p] of expected.entries()){const {temperatureSource,...other}=s.pools[count-2+i];assert.deepEqual(other,p);assert.equal(temperatureSource.url,e.url)}
    assert.deepEqual(s.amenities.hotTub,{available:null});
    const saved=structuredClone(s.pools);applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");assert.deepEqual(s.pools,saved);
    s.pools=structuredClone(old);s.sources.poolMeasurements.checkedAt="2027-01-01T00:00:00Z";
    recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.deepEqual(s.pools,old);
  }
});

test("Oltermanni and Viola's exact single rental pools do not include separate warm whirlpools",()=>{
 for(const id of ["fi-oltermannikeskuksen-uima-allas","fi-viola-kodin-uima-allas"]){
  const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
  s.reservationOnly=true;if(id==="fi-oltermannikeskuksen-uima-allas")s.website="https://oltermanni.fi/tilat/";
  s.amenities.hotTub={available:null};const pools=structuredClone(s.pools),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
  applyFinnishVisitorFacts(cat,"2027-01-01T12:48:00Z");
  assert.deepEqual(s.pools,pools);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);assert.equal(s.reservationOnly,true);
  assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  s.amenities.hotTub={available:null};s.pools.push({name:"New warm pool",temperature:[34,34]});
  recordFinnishVisitorFacts(s,e,"2027-01-01T12:48:00Z");assert.equal(s.amenities.hotTub.available,null);
 }
});
