import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";
import {createHash} from "node:crypto";

const now="2027-01-01T03:47:00Z";
const next="2027-01-01T03:48:00Z";
const makeFacility = (review,section) => ({id:review.facility??review.section,municipalityCode:review.code,sections:[section]});
const baseSection = review=>({id:review.section,name:review.name,address:review.address,website:review.website,environment:review.environment,reservationOnly:review.reservationOnly,
  amenities:{},sources:{},pools:[],hours:[{kind:"swim"}],exceptions:[],holidays:[],admission:[],notices:[],visit:{notes:[],links:[]}});
const proofText="<title>Exact reviewed visitor article</title><article>Independent venue evidence</article>";

test("Independent sauna and gym evidence is precisely scoped, not a blanket admission or opening change",()=>{
  for(const [id,key] of [
    ["fi-vapaa-aikakeskus-rysan-uimahalli","sauna"],
    ["fi-rantakylan-talviuintipaikka-liminka","sauna"],
    ["fi-kristiinankaupungin-uimahalli","gym"],
  ]){
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.amenities?.[key]===true&&e.checkedAt>="2027-01-01T03:15:00Z");
    const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
    const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
    assert.deepEqual(page.keys,[key]);
    const proof=entry.pdf?Buffer.from("%PDF-exact-reviewed-municipal-accounts"):proofText;
    assert.throws(()=>applyFinnishVisitorPage(page,s,proof,now));assert.deepEqual(s,before);
    const verified={...page,entry:{...entry,digest:entry.pdf?createHash("sha256").update(proof).digest("hex"):nordicPageFingerprint(proof,page.url).digest}};
    applyFinnishVisitorPage(verified,s,proof,now);
    assert.equal(s.amenities[key].available,true);
    assert.equal(s.amenities[key].note,entry.amenityNotes[key]);
    assert.deepEqual(s.amenities[key].source,{url:entry.url,checkedAt:now});
    assert.deepEqual({...s,amenities:{}},before);
    applyFinnishVisitorPage(verified,s,proof,next);assert.equal(s.amenities[key].source.checkedAt,next);
    const independent=structuredClone(before);independent.amenities[key]={available:false,source:{url:"https://another.example/",checkedAt:now}};
    const intact=structuredClone(independent);
    applyFinnishVisitorPage(verified,independent,proof,now);assert.deepEqual(independent,intact);
    const moved=baseSection({...review,address:"Another venue address"}),movedFacility=makeFacility(review,moved);
    assert(!finnishVisitorPages("fi",movedFacility,now,true).some(p=>p.entry===entry));
  }
});

test("Louhi temperatures update five exact basin matches while preserving unrelated geometry and basins",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-vesimaailma-louhi"),entry=review.entries.find(e=>e.pools?.length===5&&e.checkedAt>="2027-01-01T03:15:00Z");
  const s=baseSection(review),f=makeFacility(review,s);
  const oldMeasurements={url:"https://geometry.example/",checkedAt:"2026-12-30T00:00:00Z"};
  s.sources.poolMeasurements=oldMeasurements;s.pools=[
    {name:"Pääallas",kind:"lap",length:25,lanes:6,width:15},
    {name:"Monitoimiallas",kind:"leisure",width:7},
    {name:"Vesijuoksuallas"},
    {name:"Kylmäallas",kind:"leisure"},
    {name:"Poreallas",kind:"leisure"},
    {name:"Lastenallas",kind:"children",length:5},
  ];
  const before=structuredClone(s),page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["temperature"]);
  assert.throws(()=>applyFinnishVisitorPage(page,s,proofText,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  applyFinnishVisitorPage(verified,s,proofText,now);
  assert.deepEqual(s.pools.slice(0,5).map(p=>p.temperature),[[27,27],[32,32],[30,30],[8,8],[34,35]]);
  for(let i=0;i<5;i++){
    const {temperature:_temperature,temperatureSource,...other}=s.pools[i];assert.deepEqual(other,before.pools[i]);
    assert.deepEqual(temperatureSource,{url:entry.url,checkedAt:now});
  }
  assert.deepEqual(s.pools[5],before.pools[5]);
  assert.deepEqual({...s,pools:before.pools},before);
  applyFinnishVisitorPage(verified,s,proofText,next);assert.equal(s.pools[0].temperatureSource.checkedAt,next);
  const moved=structuredClone(before);moved.pools[0].length=20;
  recordFinnishVisitorFacts(moved,entry,now,true);
  assert.equal(moved.pools[0].temperature,undefined);
  assert.deepEqual(moved.pools[1].temperature,[32,32]);
  const independent=structuredClone(before);independent.pools[0].temperature=[29,29];independent.pools[0].temperatureSource={url:"https://other.example/",checkedAt:now};
  recordFinnishVisitorFacts(independent,entry,now,true);assert.deepEqual(independent.pools[0].temperature,[29,29]);
});

test("Lehtimäki therapist's lower bound and pool-entry aids do not promise public swimming or dimensions",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-lehtimaen-opiston-uimahalli"),entry=review.entries[0];
  const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["accessible","temperature"]);
  assert.throws(()=>applyFinnishVisitorPage(page,s,proofText,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  applyFinnishVisitorPage(verified,s,proofText,now);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.pools,[
    {name:"Kuntouintiallas",kind:"lap"},
    {name:"Opetusallas",kind:"teaching"},
    {name:"Terapia-allas",kind:"therapy",temperatureMinimum:30,temperatureMinimumSource:{url:entry.url,checkedAt:now}},
  ]);
  assert.equal(s.poolCount,undefined);
  assert.equal(s.reservationOnly,true);
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.admission,before.admission);
  applyFinnishVisitorPage(verified,s,proofText,next);assert.equal(s.pools[2].temperatureMinimumSource.checkedAt,next);
  const independentlyMeasured=structuredClone(before);independentlyMeasured.pools=[{name:"Other pool",length:10}];
  recordFinnishVisitorFacts(independentlyMeasured,entry,now,true);
  assert.deepEqual(independentlyMeasured.pools,[{name:"Other pool",length:10}]);
});

test("Koli Relax Spa temperature inventory represents named baths, not footbaths or assumed dimensions",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-koli-relax-spa"),entry=review.entries.find(e=>e.pools?.length===4&&e.checkedAt>="2027-01-01T03:15:00Z");
  const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["temperature"]);
  assert.throws(()=>applyFinnishVisitorPage(page,s,proofText,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  applyFinnishVisitorPage(verified,s,proofText,now);
  assert.deepEqual(s.pools.map(p=>[p.name,p.temperature]),[["Valo-ääniallas",[34,34]],["Poreallas",[34,34]],["Kylmäallas",[7,7]],["Ulkopaljut",[34,34]]]);
  assert(s.pools.every(p=>p.length===undefined&&p.width===undefined));
  assert.deepEqual(s.sources.poolMeasurements,{url:entry.url,checkedAt:now});
  assert.deepEqual({...s,pools:[],sources:{}},before);
  applyFinnishVisitorPage(verified,s,proofText,next);assert(s.pools.every(p=>p.temperatureSource.checkedAt===next));
  const other=structuredClone(before);other.pools=[{name:"Other pool",length:10}];
  recordFinnishVisitorFacts(other,entry,now,true);
  assert.deepEqual(other.pools,[{name:"Other pool",length:10}]);
});


test("Saunatemppeli cashier guidance does not establish a separate cafe facility",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-saunatemppeli-tampere"),entry=review.entries.find(e=>e.url==="https://talviuimarit.fi/saunominen-2/"&&e.checkedAt==="2027-01-01T03:19:39.867Z");
  const ritual=review.entries.find(e=>e.url==="https://www.saunatemppeli.fi/sauna-rituals");
  assert.equal(ritual.checkedAt,"2027-01-01T18:05:02.263Z");
  assert.equal(ritual.retiredClassThrough,"2027-03-20");
  assert.equal(ritual.culturalProgrammeNote,true);
  assert.equal(ritual.amenities,undefined);
  assert.match(ritual.scopedNote,/ei vahvista ryhmäliikuntatuntia/);
  const s=baseSection(review),f=makeFacility(review,s),before=structuredClone(s);
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert(!page.keys.includes("cafe"));
  assert.throws(()=>applyFinnishVisitorPage(page,s,proofText,now));assert.deepEqual(s,before);
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(proofText,page.url).digest}};
  applyFinnishVisitorPage(verified,s,proofText,now);
  assert.equal(s.amenities.cafe,undefined);
  assert(s.visit.notes.some(n=>typeof n==="string"?n===entry.note:n.text===entry.note));
});

test("Saunatemppeli exact cashier recovery after failed first read keeps the cultural note and independent facts",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-saunatemppeli-tampere"),ritual=review.entries.find(e=>e.culturalProgrammeNote),cashier=review.entries.find(e=>e.url==="https://talviuimarit.fi/saunominen-2/");
  assert.ok(review.entries.indexOf(cashier)<review.entries.indexOf(ritual));
  const s=baseSection(review),at="2027-01-01T19:00:00Z";
  s.amenities.classes={available:null};s.amenities.sauna={available:true};
  const prior=structuredClone(s);
  // First pass misses cashier, cultural source succeeds.
  assert.equal(recordFinnishVisitorFacts(s,ritual,at,false),true);
  assert.deepEqual(s.visit.notes,[ritual.scopedNote]);assert.equal(s.sources.visit,undefined);
  const before=structuredClone(s);
  for(const mutate of [x=>x.address="Wrong address",x=>x.visit.notes.push("Independent"),x=>x.sources.visit={url:"https://other.invalid",checkedAt:at}]){
    const t=structuredClone(s);mutate(t);const old=structuredClone(t);recordFinnishVisitorFacts(t,cashier,at,false);assert.deepEqual(t,old);
  }
  assert.equal(recordFinnishVisitorFacts(s,cashier,at,false),true);
  before.visit.notes.unshift(cashier.note);
  before.visit.links.push({title:"Käyntitiedot",url:cashier.url});
  before.sources.visit={url:cashier.url,checkedAt:cashier.checkedAt};
  assert.deepEqual(s,before);
  assert.deepEqual(s.amenities,prior.amenities);
  assert.equal(recordFinnishVisitorFacts(s,cashier,at,false),false);
  assert.deepEqual(s,before);
});
