import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fiSpaPhysical121Reviews as reviews,recordFiSpaPhysical121,matchesRegattaPhysical121} from "../scripts/fi-spa-physical121.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T22:30:00Z",expire="2027-07-01T00:00:00Z";
const fFor=id=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const entries=id=>reviews.find(r=>r.section===id).entries;
const qkey=(q,id,field)=>q.section===id&&q.field===field;
for(const r of reviews){
  const now=r.section==="fi-hotelli-lahteen-kylpyla"?"2027-01-02T11:00:00Z":"2027-01-01T22:30:00Z";
  test(r.section+" exact current evidence is limited to this named physical inventory or tower",()=>{
    const f=fFor(r.section),s=f.sections[0],before=structuredClone(s),cat={...catalogue,facilities:[f]};
    for(const entry of r.entries){
      assert.ok(recordFinnishVisitorFacts(s,entry,now));
      assert.ok(!recordFinnishVisitorFacts(s,entry,now));
    }
    const kept=structuredClone(s);
    if(r.section==="fi-xo-center-spa")kept.amenities.divingTower=before.amenities.divingTower;
    else {
      kept.pools=before.pools;
      if(r.section==="fi-jarvisydamen-jarvikylpyla")kept.sources=before.sources;
      if(r.section==="fi-ikaalisten-kylpyla")kept.visit=before.visit;
    }
    assert.deepEqual(kept,before);
    assert.ok(isCatalogue(cat));
    assert.equal(finnishVisitorReviews.filter(x=>x.section===r.section&&x.entries.some(e=>e.spaPhysical121)).length,1);
    const pages=finnishVisitorPages("fi",f,now,true);
    for(const entry of r.entries)assert.ok(pages.some(p=>p.entry.spaPhysical121===entry.spaPhysical121&&p.entry.digest===entry.digest));
    if(r.section==="fi-xo-center-spa")assert.ok(!finnishVisitorPages("fi",f,expire,true).some(p=>p.entry.spaPhysical121));
  });
  test(r.section+" refuses altered identity, prior layout, receipt and dates",()=>{
    for(const alter of [s=>s.address="Other address",s=>s.name="Wrong name",s=>s.website="https://other.example/",
      s=>s.reservationOnly=true,s=>s.poolCount=99,s=>s.pools.push({name:"New independent pool"}),s=>s.environment="outdoor",
      s=>{if(r.section==="fi-xo-center-spa")s.amenities.divingTower={available:true,source:{url:"https://other.example/",checkedAt:now}};
        else s.sources.poolMeasurements={url:"https://other.example/",checkedAt:now};}]){
      const s=fFor(r.section).sections[0];alter(s);const b=structuredClone(s);
      for(const entry of r.entries)assert.ok(!recordFiSpaPhysical121(s,entry,now));
      assert.deepEqual(s,b);
    }
    const s=fFor(r.section).sections[0],b=structuredClone(s);
    for(const entry of r.entries){
      assert.ok(!recordFiSpaPhysical121(s,entry,"2026-12-31T23:59:59Z"));
      assert.ok(!recordFiSpaPhysical121(s,entry,expire));
      assert.ok(!recordFiSpaPhysical121(s,{...entry,digest:"0".repeat(64)},now));
      assert.deepEqual(s,b);
    }
  });
}
test("XO only scoped fixed tower closure, historical null and absent both accepted",async()=>{
  for(const absent of [false,true]){
    const f=fFor("fi-xo-center-spa"),s=f.sections[0],cat={...catalogue,facilities:[f]};
    if(absent)delete s.amenities.divingTower;
    assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>qkey(q,s.id,"divingTower")));
    assert.ok(applyFinnishVisitorFacts(cat,now));
    assert.equal(s.amenities.divingTower.available,false);
    assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>qkey(q,s.id,"divingTower")));
    assert.ok((await collectionHealth(cat,new Date(expire))).queue.some(q=>qkey(q,s.id,"divingTower")));
  }
});
test("Regatta new therapy/cold exact nominal temperatures preserve independent lap, and 120 owned cafe remains unknown",()=>{
  const f=fFor("fi-regatta-spa"),s=f.sections[0],cat={...catalogue,facilities:[f]},before=structuredClone(s);
  // Collector may add new physical proof before static owned cafe correction.
  assert.ok(recordFiSpaPhysical121(s,entries(s.id)[0],now));assert.ok(matchesRegattaPhysical121(s));
  assert.deepEqual(s.pools[0],before.pools[0]);
  assert.deepEqual(s.pools.slice(1).map(p=>[p.name,p.temperature]),[["Terapia-allas",[31,31]],["Kylmäallas",[6,6]]]);
  assert.ok(applyFinnishVisitorFacts(cat,now));assert.equal(s.amenities.cafe.available,null);
  assert.deepEqual(s.amenities.gym,before.amenities.gym);assert.ok(!applyFinnishVisitorFacts(cat,now));
  const f2=fFor("fi-regatta-spa"),s2=f2.sections[0],other={...catalogue,facilities:[f2]};
  assert.ok(recordFiSpaPhysical121(s2,entries(s2.id)[0],now));s2.amenities.cafe.source.checkedAt=now;
  const independent=structuredClone(s2.amenities.cafe);applyFinnishVisitorFacts(other,now);
  assert.deepEqual(s2.amenities.cafe,independent);
});
test("Järvisydän five physical basins, exact named depths, no outdoor assignment",()=>{
  const s=fFor("fi-jarvisydamen-jarvikylpyla").sections[0],old=s.pools.map(p=>structuredClone(p.temperatureSource));
  assert.ok(recordFiSpaPhysical121(s,entries(s.id)[0],now));
  assert.deepEqual(s.pools.slice(0,2).map(p=>[p.depth,p.temperatureSource]),[[[1.3,1.3],old[0]],[[.3,.3],old[1]]]);
  assert.equal(s.pools.reduce((n,p)=>n+(p.quantity??1),0),5);
  assert.deepEqual(s.pools[3],{name:"Ulkoaltaat",kind:"leisure",quantity:2});
});
test("Kakola four named basins only and Naantali one named whirlpool",()=>{
  const k=fFor("fi-kakola-spa").sections[0];assert.ok(recordFiSpaPhysical121(k,entries(k.id)[0],now));
  assert.deepEqual(k.pools.map(p=>p.name),["Pääallas","Suola-allas","Kylmävesiallas","Lämminvesiallas"]);
  assert.ok(k.pools.every(p=>p.kind==="leisure"&&!p.depth&&!p.temperature&&!p.length));
  const n=fFor("fi-naantalin-kylpyla").sections[0],old=structuredClone(n.pools);assert.ok(recordFiSpaPhysical121(n,entries(n.id)[0],now));
  assert.deepEqual(n.pools.slice(0,4),old);assert.equal(n.pools[4].name,"Poreallas");assert.deepEqual(n.pools[4].temperature,[35,35]);assert.equal(n.pools[4].depth,undefined);
});
test("Ikaalinen physical groups preserve previous two-child row; paddling depth is note only",()=>{
  const s=fFor("fi-ikaalisten-kylpyla").sections[0],old=structuredClone(s.pools);
  for(const e of entries(s.id))assert.ok(recordFiSpaPhysical121(s,e,now));
  assert.deepEqual(s.pools.slice(0,2),old);
  assert.deepEqual(s.pools.slice(2),[{name:"Poreallas",kind:"leisure",quantity:2},{name:"Ulkoallas",kind:"leisure"}]);
  assert.ok(s.visit.notes.some(n=>n.includes("25 cm")));assert.ok(s.visit.links.some(l=>l.url===entries(s.id)[1].url));
});

test("Hotelli Lähde current five separate bathing places only, no old measurements or foot-bath transfer",async()=>{
  const f=fFor("fi-hotelli-lahteen-kylpyla"),s=f.sections[0],cat={...catalogue,facilities:[f]};
  const now="2027-01-02T11:00:00Z",before=structuredClone(s);
  assert.ok(!recordFiSpaPhysical121(s,entries(s.id)[0],"2027-01-02T07:10:46.500Z"));
  assert.ok(recordFiSpaPhysical121(s,entries(s.id)[0],now));
  assert.deepEqual(s.pools,[{name:"Porealtaat",kind:"leisure",quantity:2},{name:"Lämminvesialtaat",kind:"leisure",quantity:2},{name:"Lähde – luonnonlähde",kind:"leisure"}]);
  assert.equal(s.pools.reduce((n,p)=>n+(p.quantity??1),0),5);
  assert.ok(isCatalogue(cat));
  const q=(await collectionHealth(cat,new Date(now))).queue;
  assert.ok(q.some(v=>qkey(v,s.id,"temperature"))&&q.some(v=>qkey(v,s.id,"dimensions")));
  s.pools=before.pools;assert.deepEqual(s,before);
});
