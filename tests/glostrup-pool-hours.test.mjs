import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { glostrupPool as pool, glostrupProgramme } from "../scripts/glostrup-pool-hours.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";

const sibling = "dk-oelstykke-svoemmehal";
const special = "https://fritid-glostrup.glostrup.dk/aabningstider/saerlige-aabningstider";
const selected = (data,id=pool.id) => data.facilities.find(f => f.id === id);
const section = (data,id) => selected(data,id).sections[0];
const now = new Date("2026-12-11T09:30:00Z");
const later = new Date("2026-12-11T10:00:00Z");

test("Glostrup rejects missing source or identity before downloading holiday evidence", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url),"utf8"));
  const old = selected(seed);
  const source = {url:pool.url,checkedAt:now.toISOString()};
  const args = {html:"<h1>Wrong facility</h1>",source,facility:old,section:old.sections[0],
    fetchImpl:() => assert.fail("no supplemental request expected")};
  await assert.rejects(pool.extra(args), /page identity/u);
  await assert.rejects(pool.extra({...args,facility:{...old,operator:"Unrelated"}}), /catalogue identity/u);
  assert.throws(() => pool.parse("",source,pool.id), /combined evidence/u);
});

function checks(data) {
  const f=selected(data), s=f.sections[0], [swim,gate]=s.hours;
  assert.equal(swim.facilityOnly,true);
  assert.equal(swim.poolLength,undefined);
  assert.deepEqual(gate.week,Array(7).fill(null));
  assert.match(gate.notes.join(" "),/AquaShop.*servicevært/u);
  assert.deepEqual(hoursFor(s,swim,"2026-12-14"), [
    {start:390,end:1080}, {start:1080,end:1290,note:"Kun 16+",restricted:true},
  ]);
  assert.deepEqual(hoursFor(s,swim,"2026-12-15"),[{start:390,end:1080}]);
  for(const [d,start,end] of [["2026-12-24",420,780],["2026-12-26",480,930],["2026-12-31",420,780]]) {
    assert.deepEqual(hoursFor(s,swim,d),[{start,end}]);
    assert.equal(hoursFor(s,gate,d),null);
    assert.equal(availability(f,now,true,[s],{date:d,minute:start+10}).kind,"unconfirmed");
    assert.deepEqual(plannedSwimWindows(s,swim,now,{date:d,minute:start+10,duration:20}),[]);
  }
  for(const d of ["2026-12-25","2027-01-01"]) {
    assert.deepEqual(hoursFor(s,swim,d),[]);
    assert.deepEqual(hoursFor(s,gate,d),[]);
  }
  for(const [d,minute] of [["2026-12-14",500],["2026-12-14",1120],["2026-12-15",800]]) {
    assert.equal(availability(f,now,true,[s],{date:d,minute}).kind,"unconfirmed");
    assert.deepEqual(plannedSwimWindows(s,swim,now,{date:d,minute,duration:20}),[]);
  }
  assert.equal(hoursFor(s,swim,"2027-01-02"),null);
}

test("Real Glostrup ordinary and Christmas sources replay from immutable DK with healthy sibling",
  {skip:!process.env.GLOSTRUP_LIVE},async()=>{
    const base="https://voltura.se/swim/data/dk/";
    const release=process.env.GLOSTRUP_REPLAY_RELEASE ?? (await(await fetch(base+"current.v1.json")).json()).release;
    const response=await fetch(base+"releases/"+release+"/catalog.v1.json");
    assert.equal(response.status,200,release);
    const full=await response.json();
    const prior={...full,cardThumbnails:undefined,facilities:full.facilities.filter(f=>[pool.id,sibling].includes(f.id))};
    const cache=new Map(), reports=[];
    const real=async(url,opts)=>{
      if(!cache.has(url)) cache.set(url,fetch(url,opts));
      return (await cache.get(url)).clone();
    };
    const run=(snapshot,stamp,fetchImpl=real)=>refreshNordicCatalogue(snapshot,{now:stamp,fetchImpl,report:x=>reports.push(x)});
    const first=await run(prior,now);
    const current=section(first);
    assert.equal(current.sources.hours.checkedAt,now.toISOString(),JSON.stringify(reports));
    assert.deepEqual(current.sources.hoursSupplement,{url:special,checkedAt:now.toISOString()});
    assert.equal(section(first,sibling).sources.hours.checkedAt,now.toISOString());
    for(const k of ["photos","visit","booking","amenities","pools","admission","schedules","website"]){
      assert.deepEqual(current[k],section(prior)[k],k);
    }
    validateMarketCatalogue("dk",first);
    checks(first);
    for(const u of [pool.url,special]){
      const raw=await (await cache.get(u)).clone().text();
      for(const mutated of [
        raw.replace(/<\/body>/iu,'<aside role="alert"><h3>24. december</h3><div><p>Lukket hele dagen.</p></div></aside></body>'),
        raw.replace(/<\/body>/iu,'<article><h3>24. december</h3><p>Kun medlemmer.</p></article></body>'),
        raw.replace(/<\/head>/iu,'<link rel="canonical" href="https://fritid-glostrup.glostrup.dk/other"></head>'),
      ]){
        assert.notEqual(mutated,raw);
        const changed=await run(first,later,async(url,opts)=>{
          if(url!==u) return real(url,opts);
          const r=new Response(mutated,{headers:{"content-type":"text/html"}});
          Object.defineProperty(r,"url",{value:u});
          return r;
        });
        assert.deepEqual(selected(changed),selected(first));
        assert.equal(section(changed,sibling).sources.hours.checkedAt,later.toISOString());
      }
    }
    const redirect=await run(first,later,(u,opts)=>u===special?
      new Response(null,{status:302,headers:{location:"/another-calendar"}}):real(u,opts));
    assert.deepEqual(selected(redirect),selected(first));
    assert.equal(section(redirect,sibling).sources.hours.checkedAt,later.toISOString());
    for(const mutate of [
      f=>{f.operator="Different operator";},
      f=>{f.sections[0].pools=[{name:"Replacement",kind:"lap",length:12}];},
      f=>{f.sections[0].hours[1].source={...f.sections[0].hours[1].source,checkedAt:"2026-12-11T09:55:00.000Z"};},
      f=>{f.sections[0].exceptions.push({from:"2026-12-22",to:"2026-12-22",kind:"swim",intervals:[]});},
    ]){
      for(const baseline of [prior,first]){
        const collision=structuredClone(baseline);mutate(selected(collision));
        const calls=[];
        const out=await run(collision,later,(u,opts)=>{calls.push(u);return real(u,opts)});
        assert.deepEqual(selected(out),selected(collision));
        assert.equal(section(out,sibling).sources.hours.checkedAt,later.toISOString());
        assert.ok(!calls.includes(special));
      }
    }
    const second=await run(first,later);
    assert.equal(section(second).sources.hours.checkedAt,later.toISOString(),JSON.stringify(reports));
    console.log("Glostrup immutable release:",release);
  });

test("Glostrup keeps the adult Monday session after the final New Year closure", () => {
  const data = glostrupProgramme({url:pool.url,checkedAt:"2026-12-30T14:00:00Z"});
  const [swim,entry] = data.hours;
  const read = (group, date) => hoursFor({...data,holidays:[]},group,date,"dk");
  assert.deepEqual(read(swim,"2026-12-31"),[{start:420,end:780}]);
  assert.deepEqual(read(swim,"2027-01-01"),[]);
  assert.deepEqual(read(swim,"2027-01-02"),[{start:480,end:930}]);
  assert.equal(read(swim,"2027-01-04")[1].restricted,true);
  assert.equal(read(entry,"2027-01-04"),null);
  assert.equal(read(swim,"2027-02-01"),null);
});
