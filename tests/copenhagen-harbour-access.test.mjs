import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

test("Fisketorvet provides concrete water-entry access guidance without asserting overall wheelchair accessibility",()=>{
  const seed=catalogue.facilities.find(f=>f.id==="dk-fisketorvet");
  const f=structuredClone(seed),s=f.sections[0],at="2026-12-31T10:00:00Z";
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.url.endsWith("havnebadet-fisketorvet-13944/data"));
  assert.ok(page);
  assert.deepEqual(page.keys,["visitor"]);
  const before=structuredClone(s);
  applyNordicVisitorReview("dk",f,s,{facility:seed,section:seed.sections[0]},at);
  assert.deepEqual(s.amenities.accessible,before.amenities.accessible);
  assert.deepEqual(s.visit.notes,before.visit.notes);
  assert.deepEqual(s.visit.links,[...before.visit.links,{title:"Adgangsforhold – stiger til vandet, ingen lift",url:page.url}]);
  f.name="Other harbour bath";
  assert.equal(nordicReviewedArticles("dk",f,at,true).some(p=>p.url===page.url),false);
});
