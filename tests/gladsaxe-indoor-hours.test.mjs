import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { gladsaxeIndoorPools, gladsaxeIndoorProgramme } from "../scripts/gladsaxe-indoor-hours.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
const [glad, bags] = gladsaxeIndoorPools;
const sibling = "dk-kildeskovshallen";
const ids = [glad.id, bags.id, sibling];
const get = (snapshot, id) => snapshot.facilities.find(f => f.id === id);
const before = new Date("2026-12-11T08:40:00Z");
const now = new Date("2026-12-11T09:00:00Z");
const later = new Date("2026-12-11T09:30:00Z");

test("Only the two existing indoor rows are registered; fake pages and identity collisions fail safely", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  for (const pool of gladsaxeIndoorPools) {
    assert.equal(danishPools.filter(row => row.id === pool.id).length, 1);
    const facility = structuredClone(get(seed,pool.id)), section = facility.sections[0];
    const source = {url: pool.url, checkedAt: now.toISOString()};
    assert.throws(() => pool.extra({html:"",facility,section,source}), /page identity/);
    assert.throws(() => pool.parse("", source, pool.id), /not verified/);
    section.location[0] += 1;
    assert.throws(() => pool.extra({html:"",facility,section,source}), /venue identity/);
  }
  assert.equal(danishPools.some(pool => pool.id === "dk-gladsaxe-friluftsbad"), false);
});

function verify(snapshot) {
  function check(id) {
    const f = get(snapshot,id), s = f.sections[0], [water, gate] = s.hours;
    return {
      water: d => hoursFor(s,water,d), gate: d => hoursFor(s,gate,d),
      plan: (date, minute, duration = 20) => plannedSwimWindows(s,water,now,{date,minute,duration}),
    };
  }
  const g = check(glad.id), b = check(bags.id);
  assert.deepEqual(g.water("2026-12-16"), [{start:420,end:690}]);
  assert.deepEqual(g.gate("2026-12-16"), [{start:420,end:660}]);
  assert.equal(g.plan("2026-12-16",659,30)[0].end,690);
  assert.deepEqual(g.plan("2026-12-16",660), []);
  for (const d of ["2026-12-17","2026-12-18","2026-12-19","2026-12-20","2027-01-04"]) {
    assert.deepEqual(g.water(d), []);
    assert.deepEqual(g.gate(d), []);
  }
  assert.deepEqual(g.water("2026-12-28"), [{start:420,end:1230}]);
  assert.deepEqual(g.gate("2026-12-28"), [{start:420,end:1200}]);
  assert.deepEqual(b.water("2026-12-23"), [{start:480,end:990}]);
  assert.deepEqual(b.gate("2026-12-23"), [{start:480,end:960}]);
  assert.deepEqual(b.water("2026-12-26"), [{start:480,end:990}]);
  assert.equal(b.water("2026-12-28"), null);
  assert.equal(b.gate("2026-12-28"), null);
  assert.deepEqual(b.plan("2026-12-28",600), []);
  assert.equal(b.water("2027-01-02"), null);
  assert.equal(g.water("2027-01-02"), null);
  for (const d of ["2026-12-24","2026-12-25","2026-12-31","2027-01-01"]) {
    assert.deepEqual(g.water(d), []);
    assert.deepEqual(b.water(d), []);
  }
}

test("actual Gladsaxe/Bagsværd and an independently healthy Danish sibling replay from immutable production",
  {skip:!process.env.GLADSAXE_LIVE}, async () => {
    const base="https://voltura.se/swim/data/dk/";
    const release = process.env.GLADSAXE_REPLAY_RELEASE ?? (await (await fetch(base+"current.v1.json")).json()).release;
    const response=await fetch(base+"releases/"+release+"/catalog.v1.json");
    assert.equal(response.status,200,release); const catalogue=await response.json();
    const source={...catalogue,cardThumbnails:undefined,facilities:catalogue.facilities.filter(f=>ids.includes(f.id))};
    const stored=new Map(), reports=[];
    const real=async(url,opts)=>{
      if(!stored.has(url)) stored.set(url, fetch(url,opts));
      return (await stored.get(url)).clone();
    };
    const run=(snapshot,stamp,fetchImpl=real)=>refreshNordicCatalogue(snapshot,{now:stamp,fetchImpl,report:m=>reports.push(m)});
    const first=await run(source,now);
    for(const id of ids){
      const section=get(first,id).sections[0], old=get(source,id).sections[0];
      assert.equal(section.sources.hours.checkedAt,now.toISOString(),JSON.stringify(reports));
      for(const field of ["pools","booking","photos","admission","amenities","schedules","visit"]) assert.deepEqual(section[field],old[field]);
    }
    const original=get(source,bags.id);
    assert.equal(availability(original,before,true,original.sections,{date:"2026-12-11",minute:540}).kind,"unconfirmed");
    assert.equal(availability(get(first,bags.id),now,true,get(first,bags.id).sections,{date:"2026-12-11",minute:540}).kind,"open");
    assert.deepEqual(get(first,glad.id).sections[1],get(source,glad.id).sections[1]);
    verify(first);
    validateMarketCatalogue("dk",first);
    for(const pool of gladsaxeIndoorPools){
      const raw=await (await stored.get(pool.url)).clone().text();
      for(const altered of [
        raw.replace(/<\/main>/iu,"<article><h3>22. december</h3><div><p>Ingen offentlig svømning.</p></div></article></main>"),
        raw.replace(/<main\b/iu,'<aside role="alert"><h3>22. december</h3><p>Lukket hele dagen.</p></aside><main'),
        raw.replace(/<\/head>/iu,'<link rel="canonical" href="https://idraet.gladsaxe.dk/other-pool"></head>'),
      ]){
        assert.notEqual(altered,raw);
        const changed=await run(first,later,(url,opts)=>url===pool.url?new Response(altered,{headers:{"content-type":"text/html"}}):real(url,opts));
        assert.deepEqual(get(changed,pool.id),get(first,pool.id));
        for(const other of ids.filter(v=>v!==pool.id)) assert.equal(get(changed,other).sections[0].sources.hours.checkedAt,later.toISOString());
      }
      for (const baseline of [source, first]) {
        for (const modify of [
          s => { s.exceptions.push(...["swim","entry"].map(kind => ({
            from:"2026-12-22",to:"2026-12-22",kind,intervals:[],
          }))); },
          s => { s.exceptions.push({from:"2026-12-22",to:"2026-12-22",kind:"swim",unconfirmed:true}); },
          s => { s.hours[0].source = { ...s.hours[0].source, checkedAt: "2026-12-11T09:18:00.000Z" }; },
          s => { s.hours[1].source = { ...s.hours[1].source, checkedAt: "2026-12-11T09:18:00.000Z" }; },
        ]){
          const collision=structuredClone(baseline), f=get(collision,pool.id), s=f.sections[0];
          modify(s);
          const retained=await run(collision,later);
          assert.deepEqual(get(retained,pool.id),f);
          for (const id of ids.filter(v=>v!==pool.id)) assert.equal(get(retained,id).sections[0].sources.hours.checkedAt,later.toISOString());
          if (s.exceptions.some(e=>e.from==="2026-12-22")) {
            assert.deepEqual(plannedSwimWindows(s,s.hours[0],later,{date:"2026-12-22",minute:850,duration:20}),[]);
          }
        }
      }

      const wrong=structuredClone(first);
      get(wrong,pool.id).sections[0].pools=[{name:"Replacement",kind:"lap",length:12}];
      const retained=await run(wrong,later);
      assert.deepEqual(get(retained,pool.id),get(wrong,pool.id));
      for(const other of ids.filter(v=>v!==pool.id)) assert.equal(get(retained,other).sections[0].sources.hours.checkedAt,later.toISOString());
    }
    console.log("Gladsaxe / Bagsværd immutable release:",release);
  });

test("Gladsaxe and Bagsværd keep normal January hours separate from the closures and unknown Friday cutoffs", () => {
  const checkedAt = "2026-12-30T14:00:00Z";
  const read = (venue, date, index = 0) => {
    const data = gladsaxeIndoorProgramme({url:venue.url, checkedAt});
    return hoursFor({...data, holidays:[]}, data.hours[index], date, "dk");
  };
  assert.deepEqual(read(bags, "2027-01-01"), []);
  assert.deepEqual(read(bags, "2027-01-02"), [{start:480,end:990}]);
  assert.deepEqual(read(bags, "2027-01-05"), [{start:780,end:1170}]);
  assert.deepEqual(read(glad, "2027-01-02", 1), [{start:480,end:840}]);
  assert.deepEqual(read(glad, "2027-01-04"), []);
  assert.deepEqual(read(glad, "2027-01-05"), [{start:420,end:495},{start:510,end:930}]);
  assert.deepEqual(read(glad, "2027-01-05", 1), [{start:420,end:900}]);
  assert.equal(read(glad, "2027-01-08"), null);
  assert.equal(read(glad, "2027-01-08", 1), null);
  assert.equal(read(glad, "2027-02-01"), null);
});
