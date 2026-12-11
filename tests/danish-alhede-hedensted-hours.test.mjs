import test from "node:test";
import assert from "node:assert/strict";
import { alhedeHedenstedPools, alhedeHedenstedSources as src } from "../scripts/danish-alhede-hedensted-hours.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";
const [a,h]=alhedeHedenstedPools;
const get=(c,v)=>c.facilities.find(f=>f.id===v.id);
const section=(c,v)=>get(c,v).sections[0];
const time=(s,i,date)=>hoursFor(s,s.hours[i],date);
const range=(start,end)=>[{start,end}];
const at=new Date("2026-12-11T12:05:00Z"),next=new Date("2026-12-11T12:08:00Z");

test("Alhede and Hedensted are uniquely wired",()=>{
  for(const entry of alhedeHedenstedPools)assert.equal(danishPools.filter(row=>row.id===entry.id).length,1);
});
test("official 2026/27 posters replace only the precise known programme and preserve peer last good",
  {skip:process.env.DK_ALHEDE_HEDENSTED_LIVE!=="1"},async t=>{
  const base="https://voltura.se/swim/data/dk/";
  const p=await(await fetch(base+"current.v1.json")).json();
  const response=await fetch(base+"releases/"+p.release+"/catalog.v1.json");
  assert.equal(response.status,200);
  const input=await response.json();
  t.diagnostic("Immutable DK "+p.release);
  const native=new Map(await Promise.all(Object.values(src).map(async url=>{
    const accept=url.endsWith(".png")?"image/png":url.endsWith(".jpg")?"image/jpeg":"text/html";
    const r=await fetch(url,{headers:{accept}});
    assert.equal(r.status,200,url); assert.equal(r.url,url);
    const type=r.headers.get("content-type");
    return [url,{type,payload:type.startsWith("text/html")?await r.text():new Uint8Array(await r.arrayBuffer())}];
  })));
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async()=>undefined,fetchImpl:async url=>{
    const cell=rows.get(url);
    if(!cell)return new Response("",{status:404});
    const result=new Response(cell.payload,{headers:{"content-type":cell.type}});
    Object.defineProperty(result,"url",{value:url});
    return result;
  }});
  const baseline=await run(input,at,new Map()), output=await run(input,at,native);
  assert.deepEqual(output.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id),[a.id,h.id]);
  const al=section(output,a), he=section(output,h);
  for(const v of [a,h]){
    const old=section(baseline,v), updated=section(output,v);
    const protectedFields=({hours:_hours,exceptions:_exceptions,sources:_sources,...everything})=>everything;
    assert.deepEqual(protectedFields(updated),protectedFields(old));
    assert.deepEqual(updated.sources,{...old.sources,hours:updated.sources.hours,hoursSupplement:updated.sources.hoursSupplement});
    assert.equal(updated.sources.hours.checkedAt,at.toISOString(),v.id);
    assert.deepEqual(plannedSwimWindows(updated,updated.hours[1],at,{date:"2026-12-28",minute:965,duration:20}),[]);
  }
  assert.deepEqual(time(al,0,"2026-12-14"),range(420,525));
  assert.deepEqual(time(he,0,"2026-12-19"),range(720,945));
  assert.deepEqual(time(he,0,"2026-12-20"),range(600,825));
  assert.deepEqual(time(he,0,"2026-12-15").at(-1),{start:960,end:1065});
  assert.equal(time(he,0,"2026-12-16").at(-1).end,1245);
  assert.equal(time(he,0,"2026-12-17").at(-1).end,1065);
  assert.deepEqual(time(he,0,"2026-12-14"),[{start:360,end:480,note:"Baneopdelt morgensvømning uden brug af vipper."}]);
  for (const [venue,date,expected] of [
    [a,"2026-12-14",range(420,525)], [a,"2026-12-26",range(540,780)],
    [h,"2026-12-19",range(720,945)], [h,"2027-01-02",range(720,960)],
  ]) {
    const pool=section(output,venue);
    const cards=statusTimetables(get(output,venue),[pool],at,true,date);
    assert.deepEqual(cards.map(x=>[x.windows,x.access,x.stale]),[[expected,"unconfirmed",false]]);
    assert.equal(availability(get(output,venue),at,true,[pool],{date,minute:expected[0].start+5,duration:20}).kind,"unconfirmed");
    assert.ok(pool.hours[2].notes.some(note=>note.includes("særskilt sluttid")));
    assert.equal(time(pool,2,date),null);
  }
  assert.deepEqual(statusTimetables(get(output,h),[he],at,true,"2026-12-26"),[]);
  assert.deepEqual(statusTimetables(get(output,h),[he],at,true,"2026-12-16"),[]);
  assert.deepEqual(statusTimetables(get(output,a),[al],at,true,"2026-12-16")[0].windows,range(480,585));
  assert.deepEqual(time(al,1,"2026-12-21"),[...range(420,540),...range(900,1080)]);
  assert.deepEqual(time(al,1,"2026-12-26"),range(540,780));
  assert.deepEqual(time(al,1,"2026-12-31"),range(480,660));
  assert.deepEqual(time(al,1,"2027-01-01"),[]);
  assert.deepEqual(time(section(input,h),0,"2026-12-26"),range(720,960));
  assert.deepEqual(time(he,1,"2026-12-26"),[]);
  assert.equal(availability(get(output,h),at,true,[he],{date:"2026-12-26",minute:780,duration:20}).kind,"closed");
  assert.equal(time(he,1,"2026-12-21"),null);
  assert.deepEqual(time(he,1,"2027-01-02"),range(720,960));
  assert.equal(time(he,1,"2026-12-23").at(-1).restricted,true);
  assert.equal(time(he,2,"2027-01-02"),null);
  assert.equal(time(he,1,"2027-01-04"),null);
  const steady=await run(output,next,native);
  for(const v of [a,h])assert.equal(section(steady,v).sources.hours.checkedAt,next.toISOString());
  for(const [v,peer,page,poster] of [[a,h,src.ah,src.ap],[h,a,src.hc,src.hp],[h,a,src.hh,src.hp]]){
    const announcement=new Map(native), cell=announcement.get(page);
    announcement.set(page,{...cell,payload:cell.payload.replace(/<\/body>/iu,'<aside role="alert"><h2>27. december</h2><p>Svømmehallen er lukket.</p></aside></body>')});
    assert.notEqual(announcement.get(page).payload,cell.payload);
    const alteredPoster=new Map(native), picture=alteredPoster.get(poster);
    alteredPoster.set(poster,{...picture,payload:Uint8Array.of(1,2,3)});
    const unproved=structuredClone(output); section(unproved,v).exceptions.push({from:"2026-12-28",to:"2026-12-28",intervals:[]});
    const remap=structuredClone(output); section(remap,v).pools[0].length=12;
    for(const [fixture,rows] of [[output,announcement],[output,alteredPoster],[unproved,native],[remap,native]]){
      const after=await run(fixture,next,rows);
      assert.deepEqual(get(after,v),get(fixture,v));
      assert.equal(section(after,peer).sources.hours.checkedAt,next.toISOString());
    }
  }
});
