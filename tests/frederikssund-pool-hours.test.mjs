
import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {frederikssundPools as pools,frederikssundEdition as edition} from "../scripts/frederikssund-pool-hours.mjs";
import {danishPools} from "../scripts/danish-pool-hours-registry.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";

const [f,s]=pools;
const at=new Date("2026-12-11T05:55:00Z");
const later=new Date("2026-12-11T05:58:00Z");
const owner=(cat,p)=>cat.facilities.find(x=>x.id===p.id)?.sections[0];
const date=(section,i,d)=>hoursFor(section,section.hours[i],d)?.map(({start,end})=>[start,end]);
const note=inner=>"<aside>"+inner+"</aside>";

test("Frederikssund common edition and venue-scoped terse competing notice",()=>{
  const shell=`<main><div><h1>Åbningstider sæson 2026/27</h1>
   <h2>Frederikssund svømmehal (fra 10. august 2026)</h2><table><tr><td>12-15</td></tr></table>
   <h2>Slangerup Svømmehal (fra 10. august 2026)</h2><table><tr><td>15-20</td></tr></table>
   <h2>Ferier og helligdage</h2></div></main>`;
  const digest=p=>edition(shell,p);
  for(const [i,name] of ["Frederikssund svømmehal","Slangerup Svømmehal"].entries()){
    const mutated=shell.replace("</main>",note("<h3>"+name+" 24. december</h3><p>Ingen offentlig svømning.</p>")+"</main>");
    assert.notEqual(edition(mutated,i),digest(i));
    assert.equal(edition(mutated,1-i),digest(1-i));
  }
  const both=shell.replace("</main>",note("<h3>24. december</h3><p>12–16.</p>")+"</main>");
  for(const i of [0,1]) assert.notEqual(edition(both,i),digest(i));
});

test("actual Frederikssund immutable replay retains last-good per hall and verified arrival cutoffs",
  {skip:!process.env.FREDERIKSSUND_OFFICIAL_REPLAY},async()=>{
    const api="https://voltura.se/swim/data/dk/releases/20261211T054748083Z/catalog.v1.json";
    const source=async u=>{
      const r=await fetch(u,{headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(14000)});
      assert.equal(r.status,200,u);assert.equal(r.url,u);return r;
    };
    const [snapshot,main,holiday]=await Promise.all([
      source(api).then(r=>r.json()),source(f.url).then(r=>r.text()),source(f.extraUrl).then(r=>r.text()),
    ]);
    const replay=(cat,now,a=main,b=holiday)=>{
      const calls=new Set();
      return refreshNordicCatalogue(cat,{now,report(){},fetchImpl:async uri=>{
        const url=String(uri);
        if(![f.url,f.extraUrl].includes(url))return new Response(null,{status:404});
        assert.ok(!calls.has(url),"official evidence fetched twice within a run");
        calls.add(url);
        return new Response(url===f.url?a:b,{headers:{"content-type":"text/html; charset=utf-8"}});
      },download:async()=>{throw Error("outside verified pair");}});
    };
    for(const pool of pools)assert.deepEqual(danishPools.filter(row=>row.id===pool.id),[pool]);
    {
      const first=await replay(snapshot,at);
      for(const p of pools){
        assert.equal(owner(snapshot,p).hours.length,0);
        const row=owner(first,p);
        assert.equal(row.sources.hours.checkedAt,at.toISOString(),p.id);
        assert.equal(row.sources.hoursSupplement.url,p.extraUrl);
        for(const field of ["booking","photos","admission","visit","pools","amenities","holidays"]) assert.deepEqual(row[field],owner(snapshot,p)[field]);
      }
      const [fs,sl]=pools.map(p=>owner(first,p));
      assert.deepEqual(date(fs,0,"2026-12-16"),[[360,465],[720,870]]);
      assert.deepEqual(date(fs,1,"2026-12-16"),[[360,450],[720,855]]);
      assert.deepEqual(date(fs,0,"2026-12-21"),[[360,870]]);
      assert.deepEqual(date(fs,1,"2026-12-21"),[[360,855]]);
      assert.deepEqual(date(fs,0,"2026-12-24"),[[540,750]]);
      assert.deepEqual(date(fs,1,"2026-12-24"),[[540,735]]);
      assert.deepEqual(date(fs,0,"2027-01-01"),[]);
      assert.deepEqual(date(fs,0,"2027-01-03"),[[480,870]]);
      assert.equal(date(fs,0,"2027-01-11"),undefined);
      assert.deepEqual(date(sl,0,"2026-12-25"),[]);
      assert.deepEqual(date(sl,0,"2026-12-29"),[[450,720]]);
      assert.deepEqual(date(sl,1,"2026-12-29"),[[450,705]]);
      for(const d of ["2027-01-02","2027-01-03"]) for(const i of [0,1]) assert.equal(date(sl,i,d),undefined);
      assert.deepEqual(plannedSwimWindows(fs,fs.hours[0],at,{date:"2026-12-24",minute:740,duration:5}),[]);
      assert.ok(plannedSwimWindows(fs,fs.hours[0],at,{date:"2026-12-24",minute:720,duration:15}).length>0);
      assert.deepEqual(first.facilities.filter(x=>!pools.some(p=>x.id===p.id)),snapshot.facilities.filter(x=>!pools.some(p=>x.id===p.id)));
      for(const [i,p] of pools.entries()) {
        const sibling=pools[1-i];
        const city=i===0?"Frederikssund svømmehal":"Slangerup Svømmehal";
        const notices=[note("<h3>"+city+" 24. december</h3><p>Ingen offentlig svømning.</p>"),
          note("<h3>"+city+" 28. december</h3><p>12–16.</p>")];
        for(const notice of notices) for(const [where,html] of [[0,main],[1,holiday]]){
          const changed=html.replace("</main>",notice+"</main>");
          assert.notEqual(changed,html);
          const rerun=await replay(first,later,where===0?changed:main,where===1?changed:holiday);
          assert.deepEqual(owner(rerun,p),owner(first,p));
          assert.equal(owner(rerun,sibling).sources.hours.checkedAt,later.toISOString());
        }
      }
      for(const [where,html] of [[0,main],[1,holiday]]) {
        const insert=notice=>html.replace(/<main(?:\s[^>]*)?>/u,m=>notice+m);
        const common='<aside role="alert"><h3>28. december</h3><p>Lukket hele dagen.</p></aside>';
        const changed=insert(common);
        assert.notEqual(changed,html);
        const rerun=await replay(first,later,where===0?changed:main,where===1?changed:holiday);
        for(const p of pools) assert.deepEqual(owner(rerun,p),owner(first,p));
        for(const [target,sibling,city] of [[f,s,"Frederikssund svømmehal"],[s,f,"Slangerup Svømmehal"]]){
          const scoped=insert(common.replace("28. december",city+" 28. december"));
          const candidate=await replay(first,later,where===0?scoped:main,where===1?scoped:holiday);
          assert.deepEqual(owner(candidate,target),owner(first,target));
          assert.equal(owner(candidate,sibling).sources.hours.checkedAt,later.toISOString());
        }
        const unrelated=insert('<nav class="content-service"><p>Lukket hele dagen.</p></nav>');
        const control=await replay(first,later,where===0?unrelated:main,where===1?unrelated:holiday);
        for(const p of pools) assert.equal(owner(control,p).sources.hours.checkedAt,later.toISOString());
      }
      for(const [before,after,target,sibling] of [
        ["06:00-15:00","06:00-14:00",f,s],["07:30-12:30","07:30-11:30",s,f],
      ]){
        const changed=holiday.replace(before,after);
        assert.notEqual(changed,holiday);
        const rerun=await replay(first,later,main,changed);
        assert.deepEqual(owner(rerun,target),owner(first,target));
        assert.equal(owner(rerun,sibling).sources.hours.checkedAt,later.toISOString());
      }
    }
  });
