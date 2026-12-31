import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T18:46:00.000Z";
const ids=["no-ortun","no-stemmemyren-svommehall","no-slatthaughallen"];
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Bergen accessibility guidance is specific to the three independently confirmed pool facilities",()=>{
 for(const id of ids){
  const f=get(id),s=f.sections[0],rule=norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenityGuidance?.accessible);
  assert.ok(rule,id);
  const old=structuredClone(rule.previousAvailable.accessible);
  s.amenities.accessible=old;
  const before=structuredClone(s),source={url:rule.url,checkedAt:at};
  assert.equal(recordNordicVisitorFacts(s,rule,source,false),false);
  assert.deepEqual(s,before);
  assert.equal(recordNordicVisitorFacts(s,rule,source,true),true);
  assert.deepEqual(s.amenities.accessible,{available:true,source,guidance:rule.amenityGuidance.accessible});
  assert.deepEqual({...s,amenities:{...s.amenities,accessible:old}},before);
  s.amenities.accessible={...old,source:{url:"https://example.invalid/",checkedAt:old.source.checkedAt}};
  assert.equal(recordNordicVisitorFacts(s,rule,source,true),false);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===rule.url);
  assert.ok(page.rules.some(r=>r===rule));
  assert.ok(page.rules.every(r=>r.digest===rule.digest));
 }
 assert.match(norwegianVisitorReviews.find(r=>r.sectionId==="no-ortun"&&r.amenityGuidance?.accessible).amenityGuidance.accessible,/opplæringsbassenget, ikke bekreftet i treningsbassenget/);
});
test("Åstveit entrance and spectator access do not imply an accessible bathing basin",()=>{
 const f=get("no-astveit-svommehall"),s=f.sections[0],rule=norwegianVisitorReviews.find(r=>r.sectionId===f.id&&r.previousVisitNote);
 assert.ok(rule);assert.equal(rule.amenities,undefined);
 s.visit={...s.visit,notes:[rule.previousVisitNote]};
 s.sources.visit={url:rule.url,checkedAt:"2026-12-30T04:22:04.732Z"};
 const before=structuredClone(s.amenities);
 assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),true);
 assert.match(s.visit.notes[0],/Adgang ned i bassenget er ikke bekreftet/);
 assert.deepEqual(s.amenities,before);
});
