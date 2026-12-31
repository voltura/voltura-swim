import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
test("Jetsmark accepts reviewed December 31 script revision with unchanged current public JSON",async()=>{
  const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const f=seed.facilities.find(i=>i.id==="dk-jetsmark-svoemmehal"),s=f.sections[0];
  const now=new Date("2026-12-31T02:36:00Z"),{danish:route,url}=nordicRoute("dk",f,now),source={url,checkedAt:now.toISOString()};
  const html=await readFile(new URL("./fixtures/jetsmark-hours-dec31.html",import.meta.url),"utf8");
  const calendar=await readFile(new URL("./fixtures/jetsmark-calendar-dec31.json",import.meta.url),"utf8");
  let reads=0;
  const fetchImpl=async url=>{
    assert.equal(String(url),route.extraUrl);reads++;
    return new Response(calendar,{headers:{"content-type":"application/json"}});
  };
  const data=await route.extra({fetchImpl,html,section:s,facility:f});
  assert.equal(reads,1);
  const result=route.parse(html,source,f.id,data);
  assert.equal(route.retainRegular(s,result),result);
  const fest=result.hours.find(h=>h.label==="Offentlig svømning");
  assert.deepEqual(hoursFor({...s,...result},fest,"2026-12-31","dk"),[{start:600,end:705}]);
  assert.deepEqual(hoursFor({...s,...result},fest,"2027-01-01","dk"),[]);
  assert.equal(result.hours.find(h=>h.label==="Morgensvømning").week[2][0].restricted,true);
  assert.throws(()=>route.extra({fetchImpl,html:html.replace("561e5c0d","unknown"),section:s,facility:f}),/current hours page/u);
  assert.throws(()=>route.extra({fetchImpl,html:html.replace("uden støj","lukket"),section:s,facility:f}),/current hours page/u);
  assert.equal(reads,1);
});
