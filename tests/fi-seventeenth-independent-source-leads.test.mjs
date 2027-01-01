import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";

const at = "2027-01-01T07:10:00Z";
const getFacility = id=>structuredClone(seed.facilities.find(f=>f.id===id));
const apply = (f)=>applyFinnishVisitorFacts({market:"fi",facilities:[f]},at);
const protectedKeys=["pools","admission","hours","schedules","exceptions","closure","unavailableAmenities"];
for (const [id,address,source] of [
  ["fi-kuusijarven-talviuimapaikka","Kuusijärventie 3, 01260 Vantaa","https://www.vantaa.fi/fi/ruoka-ja-juoma-kuusijarvella"],
  ["fi-haukilahden-talviuintipaikka-espoo","Mellstenintie 6, 02170 Espoo","https://www.cafemellsten.com/"]
]) {
  test(id+" exact recreation area café has separate public services",()=>{
    const f=getFacility(id),s=f.sections[0];
    assert.equal(s.address,address);
    const before=structuredClone(s);
    apply(f);
    assert.equal(s.amenities.cafe.available,true);
    assert.equal(s.amenities.cafe.source.url,source);
    assert.match(s.amenities.cafe.note,/erillinen/);
    for(const key of protectedKeys) assert.deepEqual(s[key],before[key]);
    assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("cafe")&&p.url===source));
    const wrong=getFacility(id);wrong.sections[0].address="Wrong road";
    apply(wrong);assert.notEqual(wrong.sections[0].amenities.cafe?.source?.url,source);
  });
}
for (const [id,source,phrase] of [
  ["fi-stansvikin-kartanon-rantasauna-helsinki","https://ravintolastansvik.fi/",/19\.12\.2026/],
  ["fi-mukkulan-kartanon-rantasaunat","https://www.mukkulankartano.fi/fi/etusivu",/Rantakahvila Bellevue/]
]) {
  test(id+" separate refreshment outage does not override sauna or other amenities",()=>{
    const f=getFacility(id),s=f.sections[0],before=structuredClone(s);
    apply(f);
    const notice=s.notices.find(n=>n.url===source);
    assert.equal(notice.ongoing,true);
    assert.equal(notice.to,undefined);
    assert.match(notice.text,phrase);
    for(const key of [...protectedKeys,"amenities"]) assert.deepEqual(s[key],before[key]);
    assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("visitor")&&p.url===source));
  });
}
