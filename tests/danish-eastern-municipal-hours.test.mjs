import test from "node:test";
import assert from "node:assert/strict";
import { easternMunicipalPages, easternMunicipalPools, easternMunicipalProgramme, easternMunicipalFingerprint } from "../scripts/danish-eastern-municipal-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";
const [dr,ka]=easternMunicipalPools;
const get=(c,v)=>c.facilities.find(f=>f.id===(v.id??v));
const section=(c,v)=>get(c,v).sections[0];
const time=(s,i,day)=>hoursFor(s,s.hours[i],day);
const at=new Date("2026-12-11T11:25:00Z"), next=new Date("2026-12-11T11:27:00Z");

test("Dragør and Kalundborg keep the normal week beneath Christmas and New Year overrides",()=>{
  const checkedAt="2026-12-30T14:00:00Z";
  const parts=v=>({holidays:[],...easternMunicipalProgramme(v.id,{url:v.url,checkedAt})});
  const d=parts(dr),k=parts(ka);
  for(const date of ["2026-12-21","2026-12-23","2026-12-30","2027-01-02","2027-01-03"]) {
    assert.deepEqual(time(d,0,date),[{start:480,end:930}]);
    assert.deepEqual(time(d,1,date),[{start:480,end:900}]);
    assert.equal(time(d,2,date)[0].restricted,true);
    assert.equal(time(d,2,date)[0].end,930);
  }
  for(const pool of [d,k]) for(const date of ["2026-12-24","2026-12-31","2027-01-01"]) {
    for(const group of pool.hours) assert.deepEqual(hoursFor(pool,group,date,"dk"),[]);
  }
  assert.deepEqual(time(d,0,"2027-01-04"),[{start:420,end:870}]);
  assert.deepEqual(time(d,1,"2027-01-05"),[{start:480,end:1200}]);
  assert.equal(time(d,2,"2027-01-04").length,2);
  assert.deepEqual(time(k,0,"2026-12-29"),[{start:540,end:885}]);
  assert.deepEqual(time(k,1,"2026-12-29"),[]);
  assert.deepEqual(time(k,2,"2026-12-29"),[]);
  assert.equal(time(k,2,"2026-12-30")[0].restricted,true);
  assert.equal(time(k,3,"2027-01-02"),null);
  assert.deepEqual(time(k,0,"2027-01-05"),[{start:810,end:945}]);
  assert.equal(time(k,1,"2027-01-05")[0].restricted,true);
  assert.deepEqual(time(k,0,"2027-01-07"),[{start:810,end:945},{start:1110,end:1275}]);
  assert.equal(time(k,0,"2027-02-01"),null);
  assert.throws(()=>easternMunicipalProgramme(ka.id,{url:dr.url,checkedAt}),/unknown programme/u);
});

test("exact page identity rejects detached and competing visible markup",()=>{
  const url=easternMunicipalPages.d;
  const html='<html><head><link rel="canonical" href="'+url+'"></head><body><main>Timer</main></body></html>';
  const before=easternMunicipalFingerprint(url,html);
  assert.notEqual(before,easternMunicipalFingerprint(url,html.replace("</main>","</main><aside><h3>26. december</h3><p>Lukket.</p></aside>")));
  assert.throws(()=>easternMunicipalFingerprint(url,html.replace("dragoer.dk","example.com")),/official page/u);
});
test("real Denmark immutable replay, calendar boundaries and independent failure",
 {skip: process.env.DK_EASTERN_MUNICIPAL_LIVE!=="1"},async t=>{
  const base="https://voltura.se/swim/data/dk/";
  const prior=await(await fetch(base+"current.v1.json")).json();
  const response=await fetch(base+"releases/"+prior.release+"/catalog.v1.json");
  assert.equal(response.status,200);
  const input=await response.json();
  t.diagnostic("Immutable DK "+prior.release);
  const sources=new Map();
  for(const url of Object.values(easternMunicipalPages)) {
    const response=await fetch(url,{headers:{accept:"text/html"}});
    assert.equal(response.status,200,url);
    assert.equal(response.url,url);
    sources.set(url,{html:await response.text(),type:response.headers.get("content-type")});
  }
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async()=>undefined,fetchImpl:async url=>{
    const row=rows.get(url);
    if(!row)return new Response("",{status:404});
    const result=new Response(row.html,{headers:{"content-type":row.type}});
    Object.defineProperty(result,"url",{value:url});
    return result;
  }});
  const baseline=await run(input,at,new Map());
  const output=await run(input,at,sources);
  assert.deepEqual(output.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id),[dr.id,ka.id]);
  const d=section(output,dr), k=section(output,ka);
  for(const v of [dr,ka]) {
    const a=section(baseline,v), b=section(output,v);
    for(const key of ["photos","booking","holidays","closure","notices","address","website"]) assert.deepEqual(b[key],a[key],key);
    assert.equal(b.sources.hours.checkedAt,at.toISOString(),v.id);
    assert.equal(b.pools[0].lanes,6);
    assert.deepEqual(b.pools[0].lanesSource,a.pools[0].lanesSource);
    assert.equal(b.admission?.length,1);
  }
  assert.deepEqual(d.pools.map(p=>p.temperature),[[27,27],[29,29],[33.5,33.5]]);
  assert.deepEqual(k.pools.map(p=>p.temperature),[[27,27],[27,27],[31,31]]);
  assert.deepEqual(time(d,0,"2026-12-15"),[{start:480,end:1230}]);
  assert.deepEqual(time(d,1,"2026-12-15"),[{start:480,end:1200}]);
  assert.ok(time(d,2,"2026-12-15").every(x=>x.restricted));
  assert.deepEqual(time(d,0,"2026-12-24"),[]);
  assert.deepEqual(time(d,0,"2027-01-01"),[]);
  assert.equal(time(d,0,"2027-01-02"),null);
  assert.equal(time(k,3,"2026-12-21"),null);
  assert.equal(time(k,4,"2026-12-21")[0].end,885);
  for (const [day, expected] of [["2026-12-15", [{start:810,end:945}]], ["2026-12-21", [{start:540,end:885}]]]) {
    assert.deepEqual(statusTimetables(get(output,ka),[k],at,true,day).map(({windows,access})=>({windows,access})),[{windows:expected,access:"unconfirmed"}]);
  }
  assert.match(k.hours[3].notes.join(" "),/09.00–14.15/u);
  assert.ok(time(k,2,"2026-12-21")[0].restricted);
  assert.deepEqual(time(k,2,"2026-12-29"),[]);
  assert.deepEqual(time(k,4,"2026-12-25"),[]);
  assert.equal(time(k,4,"2027-01-02")[0].start,540);
  assert.equal(time(k,4,"2027-01-04"),null);
  assert.deepEqual(plannedSwimWindows(k,k.hours[4],at,{date:"2026-12-21",minute:600,duration:20}),[]);
  assert.deepEqual(plannedSwimWindows(d,d.hours[2],at,{date:"2026-12-15",minute:870,duration:20}),[]);
  assert.ok(plannedSwimWindows(d,d.hours[0],at,{date:"2026-12-15",minute:610,duration:20}).length);
  for(const [v,peer] of [[dr,ka],[ka,dr]]) {
    const future=structuredClone(output);
    section(future,v).exceptions.push({from:"2026-12-28",to:"2026-12-28",intervals:[]});
    const mapped=structuredClone(output);
    Object.assign(section(mapped,v).pools[0],{length:12,swimLength:12});
    for(const fixture of [future,mapped]) {
      const after=await run(fixture,next,sources);
      assert.deepEqual(get(after,v),get(fixture,v));
      assert.equal(section(after,peer).sources.hours.checkedAt,next.toISOString());
    }
    const updated=new Map(sources), old=updated.get(v.url);
    updated.set(v.url,{...old,html:old.html.replace(/<\/body>/iu,'<aside role="alert"><h2>28. december</h2><p>Svømmehallen er lukket.</p></aside></body>')});
    assert.notEqual(updated.get(v.url).html,old.html);
    const after=await run(output,next,updated);
    assert.deepEqual(get(after,v),get(output,v));
    assert.equal(section(after,peer).sources.hours.checkedAt,next.toISOString());
  }
  for(const image of [...d.visit.links,...k.visit.links].filter(x=>x.title.includes("foto af"))) {
    const r=await fetch(image.url);
    assert.equal(r.status,200,image.url);
    assert.match(r.headers.get("content-type"),/^image\//u);
    await r.arrayBuffer();
  }
});
