import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { norwegianPools } from "../scripts/norwegian-municipal-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor,publicHoursFor } from "../src/availability.ts";
const ids=["no-gaustadbadet","no-kongstenbadet"];
const [gaustad,kongsten]=ids.map(id=>norwegianPools.find(p=>p.id===id));
const time=new Date("2026-12-31T01:52:00Z");
const pages=new Map(ids.map(id=>[norwegianPools.find(p=>p.id===id).url(id),
  read(new URL("./fixtures/fredrikstad-"+id.slice(3)+"-svoemmehall-2026-12-31.html",import.meta.url),"utf8")]));
const seed=JSON.parse(read(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const input={...seed,facilities:seed.facilities.filter(f=>ids.includes(f.id)),cardThumbnails:undefined};
const at=(result,id)=>result.facilities.find(f=>f.id===id).sections[0];
const parse=(pool,body=pages.get(pool.url(pool.id)),now=time)=>pool.parse(body,{url:pool.url(pool.id),checkedAt:now.toISOString()},pool.id);
test("Updated Fredrikstad municipal pages reconfirm the distinct January swim and entry schedules",()=>{
  const g=parse(gaustad),k=parse(kongsten);
  for(const s of [g,k]){
    assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31","no"),[]);
    assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-01","no"),[]);
    assert.equal(hoursFor(s,s.hours[0],"2027-02-01","no"),null);
  }
  assert.deepEqual(hoursFor(g,g.hours[0],"2027-01-07","no"),[{start:900,end:1140}]);
  assert.deepEqual(publicHoursFor(g,g.hours[0],"2027-01-07"),[{start:900,end:1110}]);
  assert.deepEqual(hoursFor(k,k.hours[0],"2027-01-04","no"),[]);
  assert.deepEqual(hoursFor(k,k.hours[0],"2027-01-05","no"),[{start:390,end:465},{start:720,end:1230}]);
  assert.deepEqual(hoursFor(k,k.hours[1],"2027-01-05","no"),[{start:390,end:450},{start:720,end:1200}]);
  for(const pool of [gaustad,kongsten]){
    assert.throws(()=>parse(pool,pages.get(pool.url(pool.id)).replace("Vi holder åpent med vanlige åpningstider ellers.","Stengt i januar.")));
    assert.throws(()=>parse(pool,pages.get(pool.url(pool.id)).replace("</body>","<aside role='alert'>Stengt.</aside></body>")));
  }
});
test("Fredrikstad collector independently updates the two facilities and preserves last-good on changed pages",async()=>{
  const run=(snapshot,now,fixtures)=>refreshNordicCatalogue(snapshot,{now,report(){},fetchImpl:async address=>{
    if(!fixtures.has(address))throw Error("unrelated fixture");
    return new Response(fixtures.get(address),{headers:{"content-type":"text/html"}});
  }});
  const result=await run(input,time,pages);
  for(const id of ids)assert.equal(at(result,id).sources.hours.checkedAt,time.toISOString());
  const later=new Date("2027-01-02T10:00:00Z"),bad=new Map(pages);
  bad.set(gaustad.url(gaustad.id),pages.get(gaustad.url(gaustad.id)).replace("15:00-18:30","15:00-18:15"));
  const changed=await run(result,later,bad);
  assert.deepEqual(at(changed,gaustad.id),at(result,gaustad.id));
  assert.equal(at(changed,kongsten.id).sources.hours.checkedAt,later.toISOString());
});
