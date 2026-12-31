import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { vikHoursUrl } from "../scripts/vik-winter-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { hoursFor } from "../src/availability.ts";
const snapshot=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const seed={...snapshot,facilities:snapshot.facilities.filter(f=>f.id==="is-sundlaugin-vik")};
const now=new Date("2026-12-31T10:00:00Z");
const page='<title>Sundlaug | Mýrdalshreppur</title><h1>Sundlaug</h1><div class="entryContent"><p>Sundlaugin í Vík í Mýrdal er staðsett að Mánabraut 3.</p><h2>Opnunartímar</h2><table><tr><th>Dagar</th><th>Sundlaug</th></tr><tr><td>Mán.–fös.</td><td>08:30–20:00</td></tr><tr><td>Lau.–sun.</td><td>09:30–18:00</td></tr></table><p>Tímabundnar breytingar eða lokanir eru auglýstar á Facebook.</p></div>';
const section=d=>d.facilities[0].sections[0];
const fetchPage=html=>async url=>url===vikHoursUrl?new Response(html,{headers:{"content-type":"text/html"}}):new Response(null,{status:404});
function check(d) {
  const s=section(d), [g]=s.hours;
  assert.equal(g.kind,"swim");
  assert.equal(g.validTo,"2027-01-31");
  assert.equal(hoursFor(s,g,"2026-12-31"),null);
  assert.equal(hoursFor(s,g,"2027-01-01"),null);
  assert.deepEqual(hoursFor(s,g,"2027-01-02"),[{start:570,end:1080}]);
  assert.deepEqual(hoursFor(s,g,"2027-01-04"),[{start:510,end:1200}]);
  assert.equal(hoursFor(s,g,"2027-02-01"),null);
}
test("Vík municipality winter timetable confirms only public swimming, not year-end holiday hours",async()=>{
  const result=await refreshNordicCatalogue(seed,{now,report:()=>{},fetchImpl:fetchPage(page)});
  check(result);
  const next=await refreshNordicCatalogue(result,{now:new Date("2027-01-02T10:00:00Z"),report:()=>{},fetchImpl:fetchPage(page)});
  assert.equal(section(next).sources.hours.checkedAt,"2027-01-02T10:00:00.000Z");
  check(next);
  const bad=await refreshNordicCatalogue(result,{now:new Date("2027-01-02T10:00:00Z"),report:()=>{},fetchImpl:fetchPage(page.replace("08:30","09:30"))});
  assert.deepEqual(section(bad).hours,section(result).hours);
  const wrong=structuredClone(seed);
  section(wrong).address="Wrong place";
  assert.equal(icelandPools.find(e=>e.id==="is-sundlaugin-vik").destination(wrong.facilities[0],section(wrong)),false);
  const other=structuredClone(seed);
  section(other).hours=[{...section(result).hours[0],label:"Other programme"}];
  const retained=await refreshNordicCatalogue(other,{now,report:()=>{},fetchImpl:fetchPage(page)});
  assert.deepEqual(section(retained).hours,section(other).hours);
});
test("Current Vík municipal page has the exact winter ordinary swimming table",{skip:process.env.IS_VIK_LIVE!=="1"},async()=>{
  const actual=await refreshNordicCatalogue(seed,{now,report:()=>{}});
  check(actual);
});
