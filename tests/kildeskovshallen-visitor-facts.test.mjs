
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const id="dk-kildeskovshallen";
const venue=c=>c.facilities.find(f=>f.id===id);
const first=c=>venue(c).sections[0];
const review={...seed,facilities:[venue(seed)],cardThumbnails:undefined};
const at=new Date("2026-12-11T07:10:00Z");
const run=(base,now=at)=>refreshNordicCatalogue(base,{reviewedSeed:review,now,
  report(){},canStartSource:()=>false});
const keep=["hours","exceptions","holidays","notices","photos","booking","admission","amenities","schedules","closure","reservationOnly"];
test("Kildeskovshallen official visit evidence is narrow, physical and monotonic",async()=>{
  const base=structuredClone(review);
  const old=first(base);
  old.pools=[];
  old.visit={notes:["Existing reviewed notes"],links:[{title:"Existing official info",url:old.website}]};
  delete old.sources.poolMeasurements;
  delete old.sources.visit;
  const result=first(await run(base));
  assert.deepEqual(result.pools.map(p=>[p.name,p.length,p.lanes]),[["25 m bassin",25,6],["Børnebassin",undefined,undefined],["Springbassin",undefined,undefined]]);
  assert.ok(result.visit.notes.includes("Existing reviewed notes"));
  assert.match(result.visit.notes.join(" "),/genåbningsdato er ikke bekræftet/);
  assert.match(result.visit.notes.join(" "),/ikke bekræfter et bestemt antal baner/);
  assert.match(result.visit.notes.join(" "),/handicapindgang og handicapomklædning er lukket/);
  for(const field of keep)assert.deepEqual(result[field],old[field]);
  const advanced=structuredClone(base);
  const newest=first(advanced);
  newest.pools=[{name:"Newer official measurements",kind:"lap",length:25}];
  newest.sources.poolMeasurements={url:newest.website,checkedAt:"2026-12-11T07:08:00.000Z"};
  newest.sources.visit={...newest.sources.poolMeasurements};
  assert.deepEqual(first(await run(advanced)),newest);
});

test("Kildeskovshallen reviewed visit facts replay from the actual DK immutable release only",
  {skip:!process.env.KILDESKOV_VISITOR_REPLAY},async()=>{
    const r=await fetch("https://voltura.se/swim/data/dk/releases/20261211T071600847Z/catalog.v1.json",{signal:AbortSignal.timeout(14000)});
    assert.equal(r.status,200);
    const base=await r.json(), result=await run(base);
    assert.deepEqual(result.facilities.filter(f=>f.id!==id),base.facilities.filter(f=>f.id!==id));
    const s=first(result),before=first(base);
    assert.equal(before.pools.length,0);
    assert.equal(s.pools[0].lanes,6);
    assert.equal(s.visit.links.length,5);
    for(const field of keep)assert.deepEqual(s[field],before[field]);
    for(const mutate of [
      cat=>{const x=first(cat);x.website="https://example.test/successor";x.pools=[{name:"New pool",kind:"lap",length:12}];},
      cat=>{first(cat).pools=[{name:"New pool",kind:"lap",length:12}];},
      cat=>{venue(cat).operator="Successor operator";},
      cat=>{venue(cat).municipalityCode="159";},
      cat=>{first(cat).environment="outdoor";},
      cat=>{first(cat).memberSwimming=true;},
      cat=>{first(cat).reservationOnly=true;},
    ]) {
      const altered=structuredClone(base);
      mutate(altered);
      assert.deepEqual((await run(altered)).facilities,altered.facilities);
    }
    const earlier=await run(base,new Date("2026-12-11T07:02:59.999Z"));
    assert.deepEqual(earlier.facilities,base.facilities);
    assert.deepEqual(earlier.generatedAt,base.generatedAt);
  });
