import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,next){return next(c.parentURL?.includes("/src/")&&/^\.[/][a-z-]+$/u.test(s)?s+".ts":s,c);}});
const {findFacilities,initialFilters}=await import("../src/directory.ts");

const id="no-tromsobadet", pool=norwegianPools.find(x=>x.id===id), url=pool.url(id), holiday=pool.extraUrl;
const [ordinary,christmas,catalogue]=await Promise.all([
  ...["ordinary","christmas"].map(x=>readFile(new URL("./fixtures/tromso-christmas-"+x+".html",import.meta.url),"utf8")),
  readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8").then(JSON.parse),
]);
const at=new Date("2026-12-11T09:00:00Z");
const next=new Date("2026-12-11T09:10:00Z");
const seed=()=>{const x=structuredClone(catalogue);x.facilities=x.facilities.filter(f=>f.id===id);delete x.cardThumbnails;return x;};
const section=x=>x.facilities[0].sections[0];
const read=(a=ordinary,b=christmas)=>pool.parse(a,{url,checkedAt:at.toISOString()},id,b);
const run=(x,a=ordinary,b=christmas,now=at,status=200)=>refreshNordicCatalogue(x,{now,report(){},fetchImpl:async input=>{
  const wanted=String(input); assert.ok([url,holiday].includes(wanted),wanted);
  return new Response(wanted===url?a:b,{status:wanted===url?200:status,headers:{"content-type":"text/html"}});
}});

test("dated Tromsø water windows stay visible; holiday arrival and 50m Planner do not become confirmed",async()=>{
  const base=seed(), result=await run(base), s=section(result), [swim,entry]=s.hours;
  const times = {
    "2026-12-21":[600,1200],"2026-12-22":[600,1200],"2026-12-23":[600,1200],
    "2026-12-24":[],"2026-12-25":[],"2026-12-26":[600,1200],"2026-12-30":[600,1200],
    "2026-12-31":[540,900],"2027-01-01":[540,1080],"2027-01-02":[600,1200],"2027-01-03":[600,1200],
  };
  assert.equal(s.sources.hoursSupplement.url,holiday);
  for(const [date,expected] of Object.entries(times)) {
    const water=hoursFor(s,swim,date);
    assert.deepEqual(water.flatMap(i=>[i.start,i.end]),expected,date);
    assert.deepEqual(hoursFor(s,entry,date),expected.length?null:[],date);
    if(expected.length) {
      assert.match(water[0].note,/50-metersbanene er ikke åpne for publikum/u);
      const plan={date,minute:expected[0]+30,duration:20,length:50};
      assert.deepEqual(plannedSwimWindows(s,swim,at,plan),[],date);
      assert.equal(availability(result.facilities[0],at,true,[s],plan).kind,"unconfirmed");
      assert.deepEqual(findFacilities(result.facilities,{...initialFilters(),plan},"name",undefined,at,true),[]);
    }
  }
  for(const [date,start,end] of [["2026-12-20",540,1080],["2027-01-04",375,1260]]) {
    assert.deepEqual(hoursFor(s,swim,date),[{start,end}]);
    assert.deepEqual(hoursFor(s,entry,date),[{start,end:end-60}]);
    assert.ok(plannedSwimWindows(s,swim,at,{date,minute:start+60,duration:20}).length);
  }
  for(const field of ["pools","admission","photos","holidays","amenities","booking","contact","closure","notices","schedules"]) assert.deepEqual(s[field],section(base)[field]);
});

test("strict Christmas heading, explicit date rows, admission, 50m scope and visible conflicts fail closed",async()=>{
  const live=await run(seed());
  const insert=(html,markup)=>html.replace(/<\/main>/u,markup+"</main>");
  const mutations=[
    [ordinary,insert(christmas,"<section><div><h2>23. desember</h2></div><div><p>Stengt hele dagen.</p></div></section>")],
    [ordinary,christmas.replace("<main>","<aside role=alert><div><h3>23. desember</h3></div><div><p>Stengt hele dagen.</p></div></aside><main>")],

    [ordinary,christmas.replace("26.-30. desember 2026","26.-30. desember 2027")],
    [ordinary,christmas.replace("2-3. januar 2027","2-3. januar 2028")],
    [ordinary,christmas.replace("50-metersbaner ikke er åpne","50-metersbaner er åpne")],
    [ordinary,insert(christmas,"<section><h2>23. desember</h2><p>Stengt hele dagen.</p></section>")],
    [ordinary,insert(christmas,"<section><h2>23. desember</h2><p>Ingen publikumsbading.</p></section>")],
    [ordinary,insert(christmas,"<section><h2>23. desember</h2><p>Alle må opp av bassengene kl. 16.</p></section>")],
    [ordinary,insert(christmas,"<aside><h3>Jul på Tromsøbadet</h3><div><p>Siste innslipp er kl. 18.</p></div></aside>")],
    [insert(ordinary,"<section><h3>23. desember</h3><p>Ingen bading.</p></section>"),christmas],
    [ordinary.replace("én time før stengetid","to timer før stengetid"),christmas],
  ];
  for (const [index,[a,b]] of mutations.entries()) {
    assert.ok(a!==ordinary||b!==christmas);
    assert.throws(()=>read(a,b),/Tromsøbadet .*changed/u,"mutation " + index);
    assert.deepEqual(await run(live,a,b,next),live);
  }
  assert.deepEqual(await run(live,ordinary,"missing",next,404),live);
  const benign=insert(christmas,"<aside><h3>Puls treningssenter 23. desember</h3><p>Stengt hele dagen.</p></aside><aside hidden><h3>23. desember</h3><p>Stengt hele dagen.</p></aside>");
  const outsideBenign = benign.replace("<main>","<div role=alert><div><h3>Puls treningssenter 23. desember</h3></div><div><p>Stengt hele dagen.</p></div></div><div role=alert hidden><h3>23. desember</h3><p>Stengt.</p></div><main>");
  assert.equal(section(await run(seed(),ordinary,outsideBenign)).sources.hoursSupplement.url,holiday);
});
