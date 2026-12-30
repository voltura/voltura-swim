
import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {kildeskovHolidayPool as p,kildeskovEdition,kildeskovProgramme,kildeskovRoute} from "../scripts/kildeskovshallen-holiday-hours.mjs";
import {rudersdalPools} from "../scripts/rudersdal-pool-hours.mjs";
import {danishPools} from "../scripts/danish-pool-hours-registry.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";

const now=new Date("2026-12-11T06:55:00Z");
const later=new Date("2026-12-11T06:59:00Z");
const by=(cat,id)=>cat.facilities.find(f=>f.id===id)?.sections[0];
test("Kildeskovshallen binds identity and visible whole main plus an adjacent alert",()=>{
  const shell=`<link rel="canonical" href="${p.url}"><main id="main"><h1>Svømmehallens åbningstider i juleferien</h1></main>`;
  const fingerprint=kildeskovEdition(shell,true);
  assert.throws(()=>kildeskovEdition(shell.replace("juleferie-2026","juleferie-2025"),true),/identity/);
  assert.notEqual(kildeskovEdition(shell.replace("</main>",'<div><h3>2. januar</h3><div><p>Lukket.</p></div></div></main>'),true),fingerprint);
  assert.notEqual(kildeskovEdition(shell.replace("<main",'<aside role="alert"><h3>2. januar</h3><p>12–16.</p></aside><main'),true),fingerprint);
  assert.equal(kildeskovEdition(shell.replace("<main",'<aside hidden><h3>2. januar</h3><p>12–16.</p></aside><main'),true),fingerprint);
});

test("Kildeskovshallen uses the corrected Christmas chart without replacing the three regular basin weeks",()=>{
  const parts={holidays:[],...kildeskovProgramme({url:p.url,checkedAt:"2026-12-30T10:00:00Z"})};
  const rows=(index,date)=>hoursFor(parts,parts.hours[index],date,"dk")?.map(({start,end})=>[start,end]);
  assert.deepEqual(rows(1,"2026-12-27"),[[420,960]]);
  assert.deepEqual(rows(1,"2026-12-28"),[[330,570],[780,1050]]);
  assert.equal(hoursFor(parts,parts.hours[1],"2026-12-29","dk")[0].restricted,true);
  for(const i of [0,1,2]) {
    assert.deepEqual(rows(i,"2026-12-30"),[[330,600],[840,1050]]);
    assert.deepEqual(rows(i,"2027-01-01"),[]);
    assert.deepEqual(rows(i,"2027-01-02"),[[600,1020]]);
    assert.deepEqual(rows(i,"2027-01-09"),[]);
    assert.equal(parts.hours[i].source.url,p.extraUrl);
  }
  assert.equal(rows(3,"2027-01-02"),undefined);
  assert.deepEqual(rows(3,"2027-01-04"),[[330,540]]);
  assert.deepEqual(rows(0,"2027-01-04"),[[420,570]]);
  assert.deepEqual(rows(3,"2027-01-05"),[[330,540],[840,930]]);
  assert.deepEqual(rows(0,"2027-01-08"),[[450,900]]);
  assert.deepEqual(rows(1,"2027-01-08"),[[330,660],[780,900]]);
  assert.deepEqual(rows(2,"2027-01-08"),[[330,570],[660,900]]);
  assert.equal(kildeskovRoute(p,new Date("2027-01-03T22:59:59Z")),p);
  const only=kildeskovRoute(p,new Date("2027-01-03T23:00:00Z"));
  assert.equal(only.url,p.extraUrl);
  assert.equal(only.extraUrl,undefined);
  const january=kildeskovProgramme({url:only.url,checkedAt:"2027-01-03T23:00:00Z"});
  assert.deepEqual(january.exceptions,[]);
  assert.deepEqual(january.hours.map(h=>h.week),parts.hours.map(h=>h.week));
  assert.throws(()=>kildeskovProgramme({url:only.url,checkedAt:"2027-01-31T23:00:00Z"}),/review window/);
});

test("real Kildeskovshallen pages + immutable DK replay: three separate basins, unknown entry, isolated last-good",
  {skip:!process.env.KILDESKOV_OFFICIAL_REPLAY},async()=>{
    const [sibling]=rudersdalPools;
    const fetchOne=async u=>{
      const r=await fetch(u,{headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(14000)});
      assert.equal(r.status,200,u);assert.equal(r.url,u);return r;
    };
    const [snapshot,holiday,ordinary,rud]=await Promise.all([
      (async()=>{const root="https://voltura.se/swim/data/dk"; const current=await fetchOne(root+"/current.v1.json").then(r=>r.json()); return fetchOne(root+"/releases/"+(process.env.KILDESKOV_REPLAY_RELEASE||current.release)+"/catalog.v1.json").then(r=>r.json());})(),
      ...[p.url,p.extraUrl,sibling.url].map(u=>fetchOne(u).then(r=>r.text())),
    ]);
    const run=(base,stamp,a=holiday,b=ordinary)=>refreshNordicCatalogue(base,{
      now:stamp,report(){},fetchImpl:async uri=>{
        const html=new Map([[p.url,a],[p.extraUrl,b],[sibling.url,rud]]).get(String(uri));
        return html===undefined?new Response(null,{status:404}):new Response(html,{headers:{"content-type":"text/html; charset=utf-8"}});
      },download:async()=>{throw Error("outside verified sources");},
    });
    assert.deepEqual(danishPools.filter(row=>row.id===p.id),[p]);
    {
      const first=await run(snapshot,now);
      const old=by(snapshot,p.id), result=by(first,p.id);
      assert.equal(old.hours.length,0);
      assert.equal(result.sources.hours.checkedAt,now.toISOString());
      assert.equal(by(first,sibling.id).sources.hours.checkedAt,now.toISOString());
      assert.equal(result.sources.hoursSupplement.url,p.extraUrl);
      for(const field of ["booking","photos","admission","visit","pools","amenities","holidays","closure"]) assert.deepEqual(result[field],old[field]);
      const ids=[p.id,sibling.id];
      assert.deepEqual(first.facilities.filter(f=>!ids.includes(f.id)),snapshot.facilities.filter(f=>!ids.includes(f.id)));
      const span=(i,d)=>hoursFor(result,result.hours[i],d)?.map(({start,end,restricted})=>[start,end,Boolean(restricted)]);
      for(const i of [0,1,2]){
        assert.deepEqual(span(i,"2027-01-02"),[[600,1020,false]]);
        assert.deepEqual(span(i,"2026-12-26"),[]);
        assert.equal(span(i,"2027-01-04"),undefined);
        assert.deepEqual(plannedSwimWindows(result,result.hours[i],now,{date:"2027-01-02",minute:720,duration:25}),[]);
      }
      assert.equal(span(3,"2027-01-02"),undefined);
      assert.deepEqual(span(0,"2026-12-27"),[[510,960,false]]);
      assert.deepEqual(span(2,"2026-12-27"),[[330,960,false]]);
      assert.deepEqual(span(1,"2026-12-21"),[[330,1050,true]]);
      assert.deepEqual(span(1,"2026-12-22"),[[330,660,true],[780,1020,false]]);
      assert.deepEqual(span(1,"2026-12-29"),[[330,660,true],[780,1050,false]]);
      for(const [which,html] of [[0,holiday],[1,ordinary]]){
        for(const mutated of [
          html.replace("</main>",'<section><div><h3>2. januar</h3></div><div><p>Svømmehallen er lukket.</p></div></section></main>'),
          html.replace(/<main\b/u,'<aside role="alert"><h3>2. januar</h3><p>12–16.</p></aside><main'),
        ]) {
          assert.notEqual(mutated,html);
          const changed=await run(first,later,which===0?mutated:holiday,which===1?mutated:ordinary);
          assert.deepEqual(by(changed,p.id),result);
          assert.equal(by(changed,sibling.id).sources.hours.checkedAt,later.toISOString());
        }
      }
      assert.throws(()=>p.parse(holiday,{url:p.url,checkedAt:"2027-01-03T23:00:00Z"},p.id,ordinary),/review window/);
    }
  });
