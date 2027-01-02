import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const id="fi-niemenkylan-maauimala";
const now="2027-01-02T07:30:00Z";
const checkedAt="2027-01-02T04:05:52.791Z";
const canonical="https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/";
const legacy="https://api.lipas.fi/v1/sports-places/98178";
const cityAddress="Uimalantie 14, 66300 Jurva";
const entry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt===checkedAt);
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const sample=()=>structuredClone(fi.facilities.find(f=>f.id===id));
test("Niemenkylä owner address and one exact active basin support only ordinary outdoor whirlpool absence", async()=>{
  const f=sample(),s=f.sections[0];
  s.address=cityAddress;s.website=legacy;s.pools=[{name:"Pääallas",length:15}];
  s.sources.address={url:canonical,checkedAt:"2026-12-30T04:23:07.314Z"};
  s.amenities.hotTub={available:null};
  const cat={...fi,facilities:[f]};
  const before=structuredClone(s);
  assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  applyFinnishVisitorFacts(cat,now);
  assert.ok(isCatalogue(cat));
  assert.equal(s.amenities.hotTub.available,false);
  assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
  assert.match(s.amenities.hotTub.note,/tavallista kesäajan allasaluetta/u);
  assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===id&&q.field==="hotTub"));
  // Direct owned receipt changes no other field.
  for(const key of ["pools","hours","admission","address","reservationOnly","sources"])assert.deepEqual(s[key],before[key],key);
});
test("Niemenkylä scoped receipt rejects other shapes and addresses, preserves independent positive",()=>{
  const s=sample().sections[0];
  s.address=cityAddress;s.website=canonical;s.pools=[{name:"Pääallas",length:15}];
  s.amenities.hotTub={available:null};
  for(const change of [
    x=>{x.address="Uimalantie 18, 66320 Niemenkylä";},x=>{x.website="https://example.com/other";},
    x=>{x.pools.push({name:"Other",length:3});},x=>{x.pools[0].quantity=2;},
    x=>{x.environment="indoor";},x=>{x.reservationOnly=true;},x=>{x.id="other";}
  ]){const bad=structuredClone(s);change(bad);recordFinnishVisitorFacts(bad,entry,now);assert.equal(bad.amenities.hotTub.available,null);}
  const before=structuredClone(s);recordFinnishVisitorFacts(s,entry,now);
  assert.equal(s.amenities.hotTub.available,false);
  s.amenities.hotTub=before.amenities.hotTub;
  assert.deepEqual(s,before);
  recordFinnishVisitorFacts(s,{...entry,digest:"0".repeat(64)},now);
  assert.equal(s.amenities.hotTub.available,null);
  recordFinnishVisitorFacts(s,entry,"2027-07-01T00:00:00Z");
  assert.equal(s.amenities.hotTub.available,null);
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T06:00:00Z"}};
  recordFinnishVisitorFacts(s,entry,now,true);
  assert.equal(s.amenities.hotTub.available,true);
});
