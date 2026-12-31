import test from "node:test";
import assert from "node:assert/strict";
import ax from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { hoursFor,publicHoursFor,plannedSwimWindows } from "../src/availability.ts";

test("live Havsvidden seasonal source separates ordinary day access from guest package", {skip: process.env.AX_HAVSVIDDEN_LIVE!=="1"},async()=>{
  const now=new Date();
  const f=ax.facilities.find(candidate=>candidate.id==="ax-havsvidden-poolhus");
  const result=await refreshNordicCatalogue({...ax,facilities:[f]},{now,report:()=>{},canStartSource:()=>true});
  const [s]=result.facilities[0].sections;
  assert.equal(s.sources.hours.checkedAt,now.toISOString());
  assert.equal(s.hours.length,5);
  assert.equal(s.closure,undefined);
  assert.deepEqual(hoursFor(s,s.hours[2],"2027-01-05"),[]);
  assert.equal(publicHoursFor(s,s.hours[3],"2027-06-05"),null);
  assert.deepEqual(plannedSwimWindows(s,s.hours[3],now,{date:"2027-06-05",minute:700,duration:20}),[]);
  const health=await collectionHealth(result,now);
  assert.ok(!health.queue.some(x=>x.facility===f.id&&x.action==="missing-programme"));
});
