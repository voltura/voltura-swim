
import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {danishPools} from "../scripts/danish-pool-hours-registry.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {furesoeEdition,furesoePools} from "../scripts/furesoe-pool-hours.mjs";

const now=new Date("2026-12-11T05:10:00Z");
const fixtureSpec={title:"Public timetable",url:"https://example.test/public-swim",edition:"2026-12-01 11.47"};
const fixture=`<!doctype html><link rel="canonical" href="${fixtureSpec.url}">
<meta name="cmspageupdated" content="${fixtureSpec.edition}">
<main id="hovedindhold"><h1>Public timetable</h1><table><tr><td>Wed</td><td>13:00 to 15:00</td></tr></table></main>`;
test("Furesø projection detects visible dated notices, duplicate rows and hidden replacement",()=>{
  const read=html=>furesoeEdition(html,fixtureSpec);
  const proof=read(fixture);
  for(const injection of [
    '<article><h3>24. december</h3><p>Ingen offentlig svømning.</p></article>',
    '<div class="notice-banner"><h3>24. december</h3><p>Svømmehallen er åben 12 til 16.</p></div>',
    '<aside>Svømmehallen er lukket på grund af en teknisk fejl.</aside>',
  ]) assert.notEqual(read(fixture.replace("</main>",injection+"</main>")),proof);
  assert.notEqual(read(fixture.replace("</table>","<tr><td>Wed</td><td>13:00 to 15:00</td></tr></table>")),proof);
  assert.notEqual(read(fixture.replace("<table>","<table hidden>")),proof);
  assert.equal(read(fixture.replace("</main>",'<aside hidden>Hidden conflicting notice</aside></main>')),proof);
  assert.throws(()=>read(fixture.replace(fixtureSpec.edition,"2026-12-02 11.47")),/identity or edition/);
});

const reviewedRelease="20261211T044638312Z";
test("reviewed Furesø actual sources + immutable DK replay, no admission claim or notice restamp",
  {skip:!process.env.FURESOE_OFFICIAL_REPLAY},async()=>{
    const [farum,vaerloese]=furesoePools;
    const sourceFetch=async u=>{
      const r=await fetch(u,{headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(14000)});
      assert.equal(r.status,200,u);return r;
    };
    const [snapshot,sourceHtml]=await Promise.all([
      sourceFetch("https://voltura.se/swim/data/dk/releases/"+reviewedRelease+"/catalog.v1.json").then(r=>r.json()),
      Promise.all(furesoePools.map(async p=>[p.url,await sourceFetch(p.url).then(r=>r.text())])).then(rows=>new Map(rows)),
    ]);
    const get=(s,p)=>s.facilities.find(f=>f.id===p.id)?.sections[0];
    const unchanged=snapshot.facilities.filter(f=>!furesoePools.some(p=>p.id===f.id));
    const replay=async (base,stamp,mutations=new Map())=>await refreshNordicCatalogue(base,{
      now:stamp,report(){},fetchImpl:async uri=>{
        const url=String(uri);
        if(!sourceHtml.has(url))return new Response(null,{status:404});
        return new Response(mutations.get(url)??sourceHtml.get(url),{headers:{"content-type":"text/html; charset=utf-8"}});
      },download:async()=>{throw Error("source outside Furesø replay");},
    });
    // Wiring is held for an independent integration. Simulate it only within this test.
    danishPools.push(...furesoePools);
    try {
      const first=await replay(snapshot,now);
      for(const p of furesoePools) {
        const before=get(snapshot,p),after=get(first,p);
        assert.equal(before.hours.length,0);
        assert.equal(after.sources.hours.checkedAt,now.toISOString(),p.id);
        for(const field of ["booking","photos","admission","visit","pools","amenities","holidays"]) assert.deepEqual(after[field],before[field]);
      }
      assert.deepEqual(first.facilities.filter(f=>!furesoePools.some(p=>p.id===f.id)),unchanged);
      const f=get(first,farum),v=get(first,vaerloese);
      const span=(section,i,d)=>hoursFor(section,section.hours[i],d)?.map(({start,end})=>[start,end]);
      assert.deepEqual(span(f,0,"2026-12-19"),[[420,530],[780,960]]);
      assert.deepEqual(span(f,0,"2026-12-20"),[[420,530],[720,960]]);
      assert.deepEqual(span(f,0,"2027-01-03"),[]);
      assert.deepEqual(span(f,0,"2027-01-04"),[[360,530]]);
      assert.deepEqual(span(f,1,"2027-01-05"),[]);
      assert.deepEqual(span(f,1,"2027-01-06"),[[780,900]]);
      assert.equal(span(f,2,"2027-01-06"),undefined);
      assert.deepEqual(span(v,0,"2026-12-23"),[[420,900]]);
      assert.deepEqual(span(v,0,"2026-12-29"),[[540,900]]);
      assert.deepEqual(span(v,0,"2027-01-02"),[[540,900]]);
      assert.deepEqual(span(v,0,"2027-01-01"),[]);
      assert.equal(span(v,0,"2027-01-11"),undefined);
      assert.equal(span(v,1,"2026-12-23"),undefined);
      assert.equal(v.hours.some(g=>g.kind==="spa"),false);
      for(const s of [f,v])assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-20",minute:800,duration:25}),[]);
      const later=new Date("2026-12-11T05:15:00Z");
      const notice='<aside><h3>24. december</h3><p>Svømmehallen er åben 12 til 16.</p></aside>';
      for(const [p,sibling] of [[farum,vaerloese],[vaerloese,farum]]) {
        const a=sourceHtml.get(p.url);
        const mutated=a.replace("</main>",notice+"</main>");
        assert.notEqual(mutated,a);
        const draft=await replay(first,later,new Map([[p.url,mutated]]));
        assert.deepEqual(get(draft,p),get(first,p));
        assert.equal(get(draft,sibling).sources.hours.checkedAt,later.toISOString());
        assert.throws(()=>p.parse(a,{url:p.url,checkedAt:"2027-01-10T23:00:00Z"},p.id),/review window/);
      }
    } finally { danishPools.splice(-furesoePools.length); }
  });
