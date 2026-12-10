import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { naestvedId, naestvedRulesUrl, naestvedUrl, parseNaestvedPool } from "../scripts/naestved-pool-hours.mjs";
registerHooks({resolve(specifier,context,next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier+".ts" : specifier,context);
}});
const {findFacilities,initialFilters} = await import("../src/directory.ts");
const now = new Date("2026-12-10T22:43:00Z");
const source = {url:naestvedUrl,checkedAt:now.toISOString()};
const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
seed.facilities=seed.facilities.filter(f=>f.id===naestvedId);
const days="Mandag Tirsdag Onsdag Torsdag Fredag Lørdag Søndag".split(" ");
const table='<h2>Normal åbningstid / Skoleferier</h2><table class="js-table-hours"><tbody>'+
  days.map((d,i)=>'<tr><th class="day">'+d+'</th><td>'+Object.entries({
    open:i<5?"06:00":"08:00",close:i<4?"21:00":i===4?"17:00":"16:00",
    openTwo:i<5?"07:00":"08:00",closeTwo:i<5?"18:00":"16:00",
  }).map(([k,v])=>'<span class="'+k+'">'+v+'</span>').join("")+'</td></tr>').join("")+"</tbody></table>";
const html="<main><div>"+table+"</div></main>";
const rules='<main><p>Plaskelandet er altid åbent for offentlige gæster.</p>'+
  '<p>Det betyder, at du skal have købt din billet og være gået ind senest én time før vi lukker.</p>'+
  '<ul><li>Bassiner lukker 30 minutter før, og billetsalg lukker 60 minutter før annonceret lukketid.</li></ul>'+
  '<div>'+table+'</div></main>';

test("Næstved normal public leisure hours never imply 25m/50m, school holidays, or a late entry",()=>{
  const venue=structuredClone(seed.facilities[0]);
  const section=venue.sections[0];
  Object.assign(section,parseNaestvedPool(html,source,naestvedId,rules));
  section.sources.hours=source;
  const [swim,entry]=section.hours;
  for(const [day,start,waterOut,gate] of [[14,360,1230,1200],[15,360,1230,1200],[16,360,1230,1200],
    [17,360,1230,1200],[18,360,990,960]]) {
    const date="2026-12-"+day;
    assert.deepEqual(hoursFor(section,swim,date),[{start,end:waterOut}]);
    assert.deepEqual(hoursFor(section,entry,date),[{start,end:gate}]);
    const plan={date,minute:gate-1,duration:20,startWindow:0};
    assert.equal(findFacilities([venue],{...initialFilters(),plan},"name",undefined,now,true).length,1);
    for(const length of [25,50]) assert.equal(findFacilities([venue],{...initialFilters(),length,plan},"name",undefined,now,true).length,0);
    assert.deepEqual(plannedSwimWindows(section,swim,now,{...plan,minute:gate}),[]);
  }
  for(const date of ["2026-12-19","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-03","2027-02-01"]) {
    assert.equal(hoursFor(section,swim,date),null);
    assert.equal(hoursFor(section,entry,date),null);
  }
  for(const date of ["2027-01-09","2027-01-10"]) {
    assert.deepEqual(hoursFor(section,swim,date),[{start:480,end:930}]);
    assert.deepEqual(hoursFor(section,entry,date),[{start:480,end:900}]);
  }
  assert.throws(()=>parseNaestvedPool(html,{...source,checkedAt:"2027-01-31T23:00:00Z"},naestvedId,rules),/edition/u);
});

test("Næstved partial source change retains last good swim and entry data",async()=>{
  const latest=await refreshNordicCatalogue(seed,{now,report:assert.fail,fetchImpl:async url=>{
    assert.ok([naestvedUrl,naestvedRulesUrl].includes(url));
    return new Response(url===naestvedUrl?html:rules);
  }});
  for(const changed of [null,rules.replace("Bassiner lukker 30","Bassiner lukker 20"),rules.replace("21:00","20:00")]){
    const reports=[];
    const result=await refreshNordicCatalogue(latest,{now:new Date("2026-12-10T22:50:00Z"),report:r=>reports.push(r),
      fetchImpl:async url=>url===naestvedUrl?new Response(html):changed===null?new Response("",{status:404}):new Response(changed)});
    assert.equal(reports.length,1);
    assert.deepEqual(result,latest);
  }
});
