import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { finnishVisitorReviews } from "../scripts/fi-reviewed-visitor-facts.mjs";
import { finnishVisitorPages, applyFinnishVisitorPage } from "../scripts/fi-visitor-pages.mjs";
import { nordicPageFingerprint } from "../scripts/nordic-page-fingerprint.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

test("Järvelä near-freezing water is not an exact temperature or subzero room-air value",()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const f=structuredClone(seed.facilities.find(f=>f.id==="fi-jarvela-lieto")),s=f.sections[0];
  const r=finnishVisitorReviews.find(r=>r.section===s.id),entry=r.entries[0];
  const now="2027-01-01T04:50:00Z",next="2027-01-01T04:51:00Z";
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["temperature"]);
  assert(!finnishVisitorPages("fi",{...f,sections:[{...s,address:"Other venue"}]},now,true).some(p=>p.entry===entry));
  const synthetic="<title>Public cold plunge</title><article>Water is near freezing; indoor air is colder.</article>";
  const verified={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
  const before=structuredClone(s);
  assert.throws(()=>applyFinnishVisitorPage(page,s,synthetic,now));assert.deepEqual(s,before);
  applyFinnishVisitorPage(verified,s,synthetic,now);
  assert.deepEqual(s.pools,[{name:"Pakkasparatiisin avantoallas",kind:"leisure",temperatureApproximate:0,temperatureSource:{url:page.url,checkedAt:now}}]);
  assert.deepEqual({...s,pools:[],sources:before.sources},before);
  const c={...seed,facilities:[f],cardThumbnails:undefined};
  assert.doesNotThrow(()=>validateMarketCatalogue("fi",c));
  applyFinnishVisitorPage(verified,s,synthetic,next);
  assert.equal(s.pools[0].temperatureSource.checkedAt,next);
  const modified=structuredClone(s);
  modified.pools[0].temperatureApproximate=2;const prior=structuredClone(modified);
  applyFinnishVisitorPage(verified,modified,synthetic,"2027-01-01T04:52:00Z");
  assert.deepEqual(modified,prior);
  for(const temp of [-10,46]){
    const invalid=structuredClone(c);invalid.facilities[0].sections[0].pools[0].temperatureApproximate=temp;
    assert.throws(()=>validateMarketCatalogue("fi",invalid));
  }
});

test("Forest Spa no-bubble claim is scoped to all five pools and does not invent an operating water temperature",()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const f=structuredClone(seed.facilities.find(f=>f.id==="fi-metsakylpyla-lahde-tahko")),s=f.sections[0];
  const r=finnishVisitorReviews.find(r=>r.section===s.id),entry=r.entries[0];
  const now="2027-01-01T04:57:00Z";
  const page=finnishVisitorPages("fi",f,now,true).find(p=>p.entry===entry);
  assert.deepEqual(page.keys,["hotTub"]);
  assert(!finnishVisitorPages("fi",{...f,sections:[{...s,address:"Other venue"}]},now,true).some(p=>p.entry===entry));
  const synthetic="<title>Five forest pools</title><article>The waters do not stream or bubble. Springwater of some four degrees springs into the outdoor pool.</article>";
  const proof={...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}};
  const before=structuredClone(s);
  assert.throws(()=>applyFinnishVisitorPage(page,s,synthetic,now));assert.deepEqual(s,before);
  applyFinnishVisitorPage(proof,s,synthetic,now);
  assert.equal(s.amenities.hotTub.available,false);
  assert.equal(s.amenities.hotTub.source.url,page.url);
  assert.deepEqual({...s,amenities:before.amenities},before);
  const independent=structuredClone(s);independent.amenities.hotTub={available:true,source:{url:"https://another.example/",checkedAt:now}};
  const last=structuredClone(independent);applyFinnishVisitorPage(proof,independent,synthetic,"2027-01-01T04:58:00Z");assert.deepEqual(independent,last);
});
