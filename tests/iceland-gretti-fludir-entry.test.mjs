import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {fludirPoolForRefresh,fludirDestination} from "../scripts/fludir-pool-hours.mjs";
import {grettislaugForRefresh,grettislaugDestination} from "../scripts/grettislaug-pool-hours.mjs";
import {availability,hoursFor,plannedSwimWindows} from "../src/availability.ts";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const specs=[
  ["is-grettislaug",grettislaugForRefresh(),grettislaugDestination],
  ["is-sundlaugin-a-fludum",fludirPoolForRefresh(),fludirDestination],
];
test("exact incumbent destination including the Flúðir public directory migration only",()=>{
  for(const [id,adapter,guard] of specs){
    const original=seed.facilities.find(f=>f.id===id);
    assert.equal(adapter.destination,guard);
    assert.equal(guard(original,original.sections[0]),true,id);
    for(const edit of [
      (f,s)=>{f.name=s.name="Replacement aquatics";},
      (_f,s)=>{s.location=[64,-20];},
      (_f,s)=>{s.pools=[{name:"New basin",kind:"lap",length:12}];},
      (_f,s)=>{s.website="https://example.test/other/";},
      (_f,s)=>{s.sources.hours.url="https://example.test/other/";},
      (_f,s)=>{s.sources.specialHours={url:"https://example.test/other/",checkedAt:s.sources.hours.checkedAt};},
      (_f,s)=>{s.reservationOnly=true;},
    ]) {
      const updated=structuredClone(original);
      edit(updated,updated.sections[0]);
      assert.equal(guard(updated,updated.sections[0]),false,id);
    }
    const clean=structuredClone(original),s=clean.sections[0];
    s.hours=[];
    delete s.sources.specialHours;
    if(id.endsWith("fludum")) s.website="https://laug.is/laug/sundlaugin-a-fludum";
    s.sources.hours={url:s.website,checkedAt:""};
    assert.equal(guard(clean,s),true,id);
  }
});
test("native programmes remain visible but have no proven arrival or timed 25m Planner windows",{skip:!process.env.IS_GRETTI_FLUDIR_LIVE},async t=>{
  const immutable="https://voltura.se/swim/data/is/releases/20261211T141633279Z/catalog.v1.json";
  const raw=await fetch(immutable),live=await raw.json();
  assert.equal(raw.status,200);
  const now=new Date("2026-12-11T14:10:00Z");
  const fetchImpl=async (url,options)=>{
    const res=await fetch(url,options);
    assert.equal(res.url,url,"canonical official witness");
    assert.equal(res.status,200);
    return res;
  };
  for(const [id,p,guard] of specs){
    const facility=live.facilities.find(x=>x.id===id),old=facility.sections[0];
    assert.equal(guard(facility,old),true,id);
    const source={url:p.url,checkedAt:now.toISOString()};
    const result=p.collect?await p.collect(source,p.slug,{fetchImpl}):
      p.parse(await(await fetchImpl(p.url)).text(),source,p.slug,await(await fetchImpl(p.extraUrl)).text());
    const section={...old,...result,sources:{...old.sources,hours:source,specialHours:result.specialHours}};
    assert.equal(guard(facility,section),true,id);
    const swim=section.hours.find(g=>g.kind==="swim"),gate=section.hours.find(g=>g.kind==="entry");
    assert.equal(swim.facilityOnly,true);
    assert.equal(hoursFor(section,gate,"2026-12-14"),null);
    assert.deepEqual(hoursFor(section,swim,"2026-12-14"),[id==="is-grettislaug"?{start:900,end:1140}:{start:960,end:1230}]);
    if(id==="is-grettislaug") assert.deepEqual(hoursFor(section,swim,"2026-12-21"),[{start:1020,end:1260}]);
    else assert.deepEqual(hoursFor(section,swim,"2026-12-26"),[{start:780,end:1080}]);
    const q={date:"2026-12-14",minute:970,duration:20,length:25};
    assert.equal(availability(facility,now,true,[section],q).kind,"unconfirmed");
    assert.deepEqual(plannedSwimWindows(section,swim,now,q),[]);
    assert.deepEqual(section.photos,old.photos);
    t.diagnostic(id+": safe actual native programme, unknown gate, no Planner confirmation.");
  }
});
