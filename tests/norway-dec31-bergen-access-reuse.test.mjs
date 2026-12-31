import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fetchedBergenAccess } from "../scripts/norwegian-bergen-access-reuse.mjs";
import { bergenHoursUrl } from "../scripts/nordic-public-hours.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { readSourceResponse } from "../scripts/source-response.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
const at = "2026-12-31T19:16:18.373Z";
const ids = ["no-ortun","no-stemmemyren-svommehall","no-slatthaughallen"];
const rule = id => norwegianVisitorReviews.find(r => r.sectionId === id && r.previousAvailable?.accessible);
const facility = id => {
  const f = structuredClone(seed.facilities.find(f => f.id === id));
  if (rule(id)) f.sections[0].amenities.accessible = structuredClone(rule(id).previousAvailable.accessible);
  return f;
};

test("Bergen scope is not regularly due at actual 19:16 UTC and refuses changed source or destination", () => {
  for (const id of ids) {
    const f = facility(id), old = structuredClone(f);
    assert.ok(nordicReviewedArticles("no",f,at,true).some(page => page.rules.includes(rule(id))));
    assert.ok(!nordicReviewedArticles("no",f,at).some(page => page.rules.includes(rule(id))));
    const wrong = "<html><head><title>Bergen kommune</title></head><main>Changed article</main></html>";
    assert.equal(fetchedBergenAccess(f,bergenHoursUrl,wrong,at),undefined);
    assert.deepEqual(f,old);
    assert.equal(fetchedBergenAccess(f,"https://example.invalid/",wrong,at),undefined);
    f.sections[0].amenities.accessible.available = null;
    assert.equal(fetchedBergenAccess(f,bergenHoursUrl,wrong,at),undefined);
  }
  assert.equal(fetchedBergenAccess(facility("no-astveit-svommehall"),bergenHoursUrl,"<p>Anything</p>",at),undefined);
});

test("current exact Bergen article migrates only existing positives through normal hours, without another download", { skip: process.env.VOLTURA_LIVE_NORWAY !== "1" }, async () => {
  const response = await fetch(bergenHoursUrl,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{accept:"text/html"}});
  assert.equal(response.status,200);assert.equal(response.url,bergenHoursUrl);
  const html = await readSourceResponse(response,"html");
  const now = new Date();
  for (const id of ids) {
    const f=facility(id),original=structuredClone(f),expected={available:true,source:{url:bergenHoursUrl,checkedAt:now.toISOString()},guidance:rule(id).amenityGuidance.accessible};
    assert.deepEqual(fetchedBergenAccess(f,bergenHoursUrl,html,now.toISOString()),expected);
    assert.deepEqual(f,original);
    f.sections[0].amenities.accessible=expected;
    assert.equal(fetchedBergenAccess(f,bergenHoursUrl,html,new Date(+now+30*60_000).toISOString()),undefined);
    const changed=structuredClone(original);changed.sections[0].amenities.accessible.guidance="Independent guidance";
    assert.equal(fetchedBergenAccess(changed,bergenHoursUrl,html,now.toISOString()),undefined);
    changed.sections[0].amenities.accessible=structuredClone(rule(id).previousAvailable.accessible);
    changed.sections[0].address="Changed address";
    assert.equal(fetchedBergenAccess(changed,bergenHoursUrl,html,now.toISOString()),undefined);
  }
  // Optionally check full local last-good physical catalogue without
  // making any other source requests or storing the downloaded HTML.
  if (process.env.VOLTURA_NORWAY_SNAPSHOT) {
    const snapshot=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
    const before=structuredClone(snapshot), changed=[];
    for(const f of snapshot.facilities){
      const updated=fetchedBergenAccess(f,bergenHoursUrl,html,now.toISOString());
      if(updated){f.sections[0].amenities.accessible=updated;changed.push(f.id);}
    }
    assert.deepEqual(changed.sort(),[...ids].sort());
    validateMarketCatalogue("no",snapshot,true);
    for(const id of ids){
      const f=snapshot.facilities.find(f=>f.id===id);
      assert.equal(f.sections[0].amenities.accessible.guidance,rule(id).amenityGuidance.accessible);
      f.sections[0].amenities.accessible=before.facilities.find(f=>f.id===id).sections[0].amenities.accessible;
    }
    assert.deepEqual(snapshot,before);
    const astveit=snapshot.facilities.find(f=>f.id==="no-astveit-svommehall").sections[0];
    assert.equal(astveit.amenities.accessible,undefined);
    assert.ok(astveit.visit.notes.some(note=>note.includes("Adgang ned i bassenget er ikke bekreftet")));
  }
  // Exercise the actual normal hours branch at the observed off-slot time
  // with the exact current page, shared across all three venues.
  const snapshot = {...structuredClone(seed),facilities:ids.map(facility),cardThumbnails:undefined};
  const calls=[];
  const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),
    download:async url=>{calls.push(url);return url===bergenHoursUrl?html:"<p>No independent data</p>";},
    fetchImpl:async()=>{throw Error("No other network");},report:()=>{}});
  validateMarketCatalogue("no",result);
  assert.equal(calls.filter(url=>url===bergenHoursUrl).length,1);
  for(const id of ids){
    const s=result.facilities.find(f=>f.id===id).sections[0];
    assert.deepEqual(s.amenities.accessible,{available:true,source:{url:bergenHoursUrl,checkedAt:at},guidance:rule(id).amenityGuidance.accessible});
    assert.equal(s.sources.hours.checkedAt,at);
  }
});
