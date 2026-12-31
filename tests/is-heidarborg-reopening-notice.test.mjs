import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {heidarborgNotice,heidarborgClosure,heidarborgStatus,applyHeidarborgNotice} from "../scripts/heidarborg-reopening-notice.mjs";
import {fetchIcelandOfficialClosure} from "../scripts/iceland-official-closure-status.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const now=new Date("2026-12-31T11:12:22Z"),id=heidarborgNotice.id;
const site=d=>d.facilities.find(f=>f.id===id);
test("New dated closure suppresses obsolete general winter schedule even with no network budget",async()=>{
 const prior=structuredClone(seed);prior.facilities=[site(prior)];prior.facilities[0].sections[0].visit.notes.push("Independent visitor note.");
 assert.ok(nordicRoute("is",site(prior),new Date("2026-12-29T00:00:00Z")).iceland);
 const next=await refreshNordicCatalogue(prior,{reviewedSeed:seed,now,canStartSource:()=>false,report:()=>{}});
 const f=site(next),s=f.sections[0];
 assert.deepEqual(s.closure,heidarborgClosure());assert.deepEqual(s.sources.status,heidarborgStatus());
 assert.deepEqual(s.hours,[]);assert.ok(s.visit.notes.includes("Independent visitor note."));
 assert.ok(s.visit.notes.some(n=>n.includes("Gildistaka nýrrar gjaldskrár 2. janúar staðfestir ekki opnun.")));
 assert.ok(!s.visit.notes.some(n=>n.startsWith("Winter only for the public")));
 const r=nordicRoute("is",f,now);assert.equal(r.officialClosure.id,id);assert.equal(r.url,heidarborgNotice.url);
 const again=await refreshNordicCatalogue(next,{reviewedSeed:seed,now,canStartSource:()=>false,report:()=>{}});
 assert.deepEqual(site(again),f);
});
test("Later independently reviewed status and wrong building cannot receive the old archive",()=>{
 const f=structuredClone(site(seed)),s=f.sections[0];
 s.sources.status={url:"https://www.hvalfjardarsveit.is/new-reviewed-opening",checkedAt:"2027-01-15T10:00:00Z"};
 assert.equal(applyHeidarborgNotice("is",f,s,"2027-01-16T00:00:00Z"),false);
 assert.equal(nordicRoute("is",f,new Date("2027-01-16T00:00:00Z")).filtersOnly,true);
 delete s.sources.status;s.address="Other site";
 assert.equal(applyHeidarborgNotice("is",f,s,now.toISOString()),false);
 assert.equal(nordicRoute("is",f,now).filtersOnly,true);
});
test("Actual dated municipal page verifies closure without renewing archive freshness",{skip:process.env.IS_HEIDARBORG_NOTICE_LIVE!=="1"},async()=>{
 const result=await fetchIcelandOfficialClosure(heidarborgNotice,now.toISOString());
 assert.deepEqual(result.closure,heidarborgClosure());assert.deepEqual(result.status,heidarborgStatus());
 const later=await fetchIcelandOfficialClosure(heidarborgNotice,"2027-01-31T00:00:00Z");
 assert.deepEqual(later.status,result.status);
});
