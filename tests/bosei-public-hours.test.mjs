import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {boseiUrl,boseiEmbed,boseiPublicHoursRoute,boseiProgramme,collectBosei} from "../scripts/bosei-public-hours.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-bosei-svoemmehal");
const time=new Date("2026-12-31T00:49:00Z");
const source={url:boseiUrl,checkedAt:time.toISOString()};
const records=JSON.parse(readFileSync(new URL("./fixtures/bosei-hours-2026-12-31.json",import.meta.url),"utf8"));
const host="https://tezgxtovggiamutmuxvs.supabase.co";
const key="eyJhbGciOiJub25lIn0."+Buffer.from(JSON.stringify({role:"anon",ref:"tezgxtovggiamutmuxvs"})).toString("base64url")+".signature";
const official='<html><head><link rel="canonical" href="'+boseiUrl+'"></head><body><main><h1>Offentlig svømning på Idrætshøjskolen Bosei</h1><h2>Åbningstider</h2>'+
  '<iframe id="bosei-status" src="about:blank" data-rocket-lazyload="fitvidscompatible" data-lazy-src="'+boseiEmbed+'"></iframe>'+
  '<p>Særlige åbningstider 2026: Vi holder lukket i ugerne: 28, 29, 30, 31, 52 og 53.</p></main></body></html>';
const bundleUrl=new URL("/assets/index-fixture.js",boseiEmbed).href;
const embed='<html><head><title>Bosei Svømmehal - Åbningstider</title><script type="module" src="/assets/index-fixture.js"></script></head></html>';
const bundle='const a="'+host+'",b="'+key+'"; publicClient.from("opening_hours").select("day_of_week, open_time, close_time, is_closed");'+
  'publicClient.from("holiday_hours").select("*");publicClient.from("closure_periods").select("*");publicClient.from("pool_status").select("*");';
const response=(body,type,url)=>Object.defineProperty(new Response(body,{headers:{"content-type":type}}),"url",{value:url});
function mock(data,overrides={}){
  return async(address,options={})=>{
    if(address===boseiUrl||address===boseiEmbed||address===bundleUrl){
      assert.equal(options.headers?.Authorization,undefined);
      if(address===boseiUrl)return response(overrides.official??official,"text/html",address);
      if(address===boseiEmbed)return response(embed,"text/html",address);
      return response(overrides.bundle??bundle,"text/javascript",address);
    }
    const u=new URL(address);
    if(u.origin!==host)throw Error("unrelated");
    assert.equal(options.headers.apikey,key);assert.equal(options.headers.Authorization,"Bearer "+key);
    assert.ok(!options.method||options.method==="GET");
    const table=u.pathname.split("/").pop();
    if(overrides.fail===table)return new Response("failed",{status:503});
    return response(JSON.stringify(data[table]),"application/json",address);
  };
}
test("Bosei parent embed and anonymous read-only status restore full current ordinary and holiday programmes",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,api,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("fixture only");},fetchImpl:api});
  const result=await run(snapshot,mock(records),time), s=result.facilities[0].sections[0],[swim,entry]=s.hours;
  assert.equal(s.sources.hours.url,boseiUrl);assert.equal(s.sources.hoursSupplement.url,boseiEmbed);
  assert.deepEqual(hoursFor(s,swim,"2026-12-31","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-03","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-04","dk"),[]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-05","dk"),[{start:600,end:720}]);
  assert.deepEqual(hoursFor(s,swim,"2027-01-10","dk"),[{start:480,end:780}]);
  assert.equal(hoursFor(s,entry,"2027-01-10","dk"),null);
  assert.ok(boseiPublicHoursRoute(result.facilities[0],time).matches(result.facilities[0],s));
  const failed=await run(result,mock(records,{fail:"holiday_hours"}),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,s.sources.hours);
});
test("Bosei manual live override leaves today's complete interval unknown and conflicting partial data fails closed",async()=>{
  const changed=structuredClone(records);changed.pool_status[0].is_manually_overridden=true;changed.pool_status[0].manual_status="open";
  const r=boseiProgramme(source,changed,true);
  const s={hours:r.hours,exceptions:r.exceptions,holidays:[]};
  assert.equal(hoursFor(s,r.hours[0],"2026-12-31","dk"),null);
  assert.deepEqual(hoursFor(s,r.hours[0],"2027-01-01","dk"),[]);
  const conflict=structuredClone(records);conflict.holiday_hours[0]={holiday_date:"2026-12-24",open_time:"08:00",close_time:"12:00",is_closed:false};
  assert.throws(()=>boseiProgramme(source,conflict,true),/Conflicting/u);
  const missing=structuredClone(records);missing.opening_hours.pop();
  assert.throws(()=>boseiProgramme(source,missing,true),/Incomplete/u);
  await assert.rejects(collectBosei({source,fetchImpl:mock(records,{official:official.replace(boseiEmbed,"https://wrong.example")})}),/embed/u);
  await assert.rejects(collectBosei({source,fetchImpl:mock(records,{bundle:bundle.replace(key,"eyJhbGciOiJub25lIn0."+Buffer.from(JSON.stringify({role:"service_role",ref:"tezgxtovggiamutmuxvs"})).toString("base64url")+".signature")})}),/anonymous/u);
});
