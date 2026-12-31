import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {norwegianPools,parseLangevagPool} from "../scripts/norwegian-municipal-pool-hours.mjs";

const id="no-langevag-rode-kors-basseng",spec=norwegianPools.find(s=>s.id===id);
const facility=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const until=new Date("2026-12-20T22:59:59Z"),expired=new Date("2026-12-20T23:00:00Z");
const fixture="<main><h2>Langevåg Røde Kors-basseng</h2>"+[
  ["Tirsdager",[["10.00 - 12.00","Familiebading"],["19.00 - 20.00","Familiebading"],["20.00 - 21.00","Kun voksne"]]],
  ["Torsdager",[["06.00 - 07.30","Morgenbading"],["17.00 - 18.00","Småbarnsbading (0-4 år)"],["18.00 - 20.00","Familiebading"],["20.00 - 21.00","Kun voksne"]]],
  ["Fredager",[["09.00 - 10.30","Pensjonistbading"]]],
  ["Priser",[["Barn/Pensjonist","kr 65"],["Voksen","kr 90"],["Familie","kr 250"]]]
].map(([label,rows])=>"<table><caption>"+label+"</caption><tbody>"+rows.map(([a,b])=>"<tr><td>"+a+"</td><td>"+b+"</td></tr>").join("")+"</tbody></table>").join("")+"</main>";

test("Langevåg exact reviewed edition remains discoverable and its expiry is local midnight",()=>{
  const f=facility();
  assert.equal(nordicRoute("no",f,until).norwegian,spec);
  assert.equal(spec.browser,true);
  assert.equal(spec.url(id),f.sections[0].website);
  assert.equal(nordicRoute("no",f,expired)?.norwegian,undefined);
  assert.equal(spec.through,"2026-12-20");
  assert.doesNotThrow(()=>parseLangevagPool(fixture,{url:spec.url(id),checkedAt:until.toISOString()},id));
  assert.throws(()=>parseLangevagPool(fixture,{url:spec.url(id),checkedAt:expired.toISOString()},id),/needs review for the next edition/u);
});
test("Expired Langevåg does not initiate network or browser; prior hours remain unverified",async()=>{
  const f=facility(),s=f.sections[0];
  const result=await refreshNordicCatalogue({...catalogue,facilities:[f]},{now:expired,fetchImpl:assert.fail,download:assert.fail,norwegianBrowser:assert.fail,report:assert.fail});
  assert.deepEqual(result.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(result.facilities[0].sections[0].exceptions,s.exceptions);
  assert.deepEqual(result.facilities[0].sections[0].sources.hours,s.sources.hours);
});
test("Langevåg earlier valid route still calls original source and parses exact verified timetable",async()=>{
  const f=facility();let calls=0;
  const result=await refreshNordicCatalogue({...catalogue,facilities:[f]},{now:until,fetchImpl:async url=>{
    assert.equal(String(url),spec.url(id));calls++;return new Response(fixture,{status:200,headers:{"content-type":"text/html"}});
  },download:assert.fail,norwegianBrowser:assert.fail,report:assert.fail});
  assert.equal(calls,1);
  assert.equal(result.facilities[0].sections[0].sources.hours.checkedAt,until.toISOString());
  assert.equal(result.facilities[0].sections[0].hours[0].validTo,"2026-12-20");
});
