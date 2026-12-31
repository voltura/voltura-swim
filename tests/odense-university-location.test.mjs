import assert from "node:assert/strict";
import test from "node:test";
import dk from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyOdenseUniversityLocation} from "../scripts/odense-university-location.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";

test("Odense University pool address migration preserves old scoped owner evidence and only changes exact old destination",()=>{
  const f=dk.facilities.find(f=>f.id==="dk-universitetet-svoemmehal"),entry={facility:f,section:f.sections[0]},draft=structuredClone(f),s=draft.sections[0],now="2026-12-31T13:30:00Z";
  assert.equal(applyOdenseUniversityLocation(draft,s,entry,"2026-12-31T13:00:00Z"),false);
  s.location[0]+=0.01;assert.equal(applyOdenseUniversityLocation(draft,s,entry,now),false);s.location=[...entry.section.location];
  s.sources.location={url:"https://example.org/other",checkedAt:now};assert.equal(applyOdenseUniversityLocation(draft,s,entry,now),false);delete s.sources.location;
  const pages=nordicReviewedArticles("dk",draft,now,true);
  assert.ok(pages.length);
  assert.ok(applyOdenseUniversityLocation(draft,s,entry,now));assert.equal(s.address,"Moseskovvej 49, 5230 Odense M");
  assert.deepEqual(s.location,[55.3700044,10.4300991]);
  assert.deepEqual(nordicReviewedArticles("dk",draft,now,true),pages);
  assert.equal(applyOdenseUniversityLocation(draft,s,entry,now),false);
  s.location[0]+=0.01;assert.equal(nordicReviewedArticles("dk",draft,now,true).length,0);
  const candidate=structuredClone(dk);applyReviewedSections(candidate,dk,now);
  assert.equal(candidate.facilities.find(x=>x.id===f.id).sections[0].address,"Moseskovvej 49, 5230 Odense M");
  assert.equal(validateMarketCatalogue("dk",candidate),undefined);
});
