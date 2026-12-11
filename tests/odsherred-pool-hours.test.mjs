import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { odsherredPools } from "../scripts/odsherred-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

registerHooks({ resolve: (s,c,next) => next(c.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(s) ? s + ".ts" : s,c) });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const [a,n] = odsherredPools;
const vig = "dk-vig-svoemmehal", sibling = "dk-oelstykke-svoemmehal";
const find = (data,id) => data.facilities.find(f => f.id === id);
const pool = (data,id) => find(data,id).sections[0];
const now = new Date("2026-12-11T10:30:00Z"), later = new Date("2026-12-11T11:00:00Z");

test("Odsherred targets only two exact paths and rejects missing prior records before requesting", async () => {
  assert.deepEqual(odsherredPools.map(p => p.id), ["dk-asnaes-svoemmehal","dk-nykoebing-sjaelland-svoemmehal"]);
  for (const p of odsherredPools) await assert.rejects(p.collect({
    source: { url: p.url, checkedAt: now.toISOString() }, fetchImpl: () => assert.fail("must not request"),
  }), /prior programme/u);
});

test("Official Odsherred replay: precise gate and water-out only, unchanged limits and per-venue failure isolation",
  {skip:!process.env.ODSHERRED_LIVE}, async () => {
    const base = "https://voltura.se/swim/data/dk/";
    const release = process.env.ODSHERRED_REPLAY_RELEASE ?? (await (await fetch(base+"current.v1.json")).json()).release;
    const r = await fetch(base+"releases/"+release+"/catalog.v1.json");
    assert.equal(r.status,200,release);
    const full = await r.json();
    const input = {...full,cardThumbnails:undefined,facilities:full.facilities.filter(f =>
      [a.id,n.id,vig,sibling].includes(f.id))};
    assert.equal(input.facilities.length,4);
    const cache = new Map(), reports = [];
    const official = async (u, opts) => {
      if (!cache.has(u)) cache.set(u,fetch(u,opts));
      return (await cache.get(u)).clone();
    };
    const replay = (snapshot, stamp, fetchImpl=official) =>
      refreshNordicCatalogue(snapshot,{now:stamp,fetchImpl,report:x=>reports.push(x)});
    const first = await replay(input,now);
    validateMarketCatalogue("dk",first);
    for (const {id} of odsherredPools) {
      const s = pool(first,id), source = s.sources.hours;
      assert.equal(source.checkedAt,now.toISOString(),reports.join("\n"));
      assert.deepEqual({...find(first,id),sections:[]},{...find(input,id),sections:[]});
      for (const key of Object.keys(s).filter(k=>k!=="hours"&&k!=="sources")) assert.deepEqual(s[key],pool(input,id)[key],key);
      assert.deepEqual({...s.sources,hours:undefined},{...pool(input,id).sources,hours:undefined});
      assert.deepEqual(s.exceptions,[]);
      for (const h of s.hours) {
        assert.deepEqual(h.source,source);
        assert.equal(h.validFrom,"2026-12-07");
        assert.equal(h.validTo,"2026-12-20");
        for (const d of ["2026-12-21","2026-12-24","2026-12-26","2027-01-02"]) assert.equal(hoursFor(s,h,d),null);
      }
    }
    assert.deepEqual(find(first,vig),find(input,vig));
    assert.equal(pool(first,sibling).sources.hours.checkedAt,now.toISOString());
    const as = pool(first,a.id), ns = pool(first,n.id), weekday="2026-12-15";
    assert.ok([as,ns].every(s => s.hours[0].facilityOnly === true && s.hours[1].facilityOnly === undefined));
    assert.equal(hoursFor(as,as.hours[0],weekday),null);
    assert.match(as.hours[0].notes[0],/ca\. 30 minutter/u);
    assert.deepEqual(hoursFor(as,as.hours[1],weekday),[{start:900,end:1080}]);
    assert.deepEqual(hoursFor(ns,ns.hours[0],weekday),[{start:900,end:1170}]);
    assert.deepEqual(hoursFor(ns,ns.hours[1],weekday),[{start:900,end:1140}]);
    assert.deepEqual(hoursFor(ns,ns.hours[0],"2026-12-20"),[{start:600,end:930}]);
    const plan = {date:weekday,minute:920,duration:20};
    assert.equal(availability(find(first,a.id),now,true,[as],plan).kind,"unconfirmed");
    assert.deepEqual(plannedSwimWindows(as,as.hours[0],now,plan),[]);
    assert.equal(plannedSwimWindows(ns,ns.hours[0],now,plan).length,1);
    assert.deepEqual(plannedSwimWindows(ns,ns.hours[0],now,{...plan,minute:1141}),[]);
    assert.deepEqual(plannedSwimWindows(ns,ns.hours[0],now,{...plan,minute:450}),[]);
    const eveningPlan = {date:weekday,minute:1090,duration:30};
    const directory = (filters = {}) => findFacilities([find(first,n.id)],
      {...initialFilters(),plan:eveningPlan,...filters},"name",undefined,now,true);
    const ordinary = directory();
    assert.equal(ordinary.length,1,"ordinary facility swim is verified");
    assert.equal(ordinary[0].status.kind,"open");
    assert.equal(ordinary[0].plannedLength,0);
    for (const [field,value] of [["length",25],["temperature",27],["temperature",32]]) {
      assert.equal(directory({plan:undefined,[field]:value}).length,1,"physical filter stays available without time");
      assert.deepEqual(directory({[field]:value}),[],"generic timetable cannot certify matching basin");
      assert.deepEqual(directory({plan:{...eveningPlan,[field]:value}}),[],"shared plan cannot certify matching basin");
    }

    const check = async (base, target, source) => {
      const other = target === a ? n : a;
      const changed = await replay(base,later,source);
      assert.deepEqual(find(changed,target.id),find(base,target.id));
      assert.equal(pool(changed,other.id).sources.hours.checkedAt,later.toISOString());
      assert.equal(pool(changed,sibling).sources.hours.checkedAt,later.toISOString());
      assert.deepEqual(find(changed,vig),find(base,vig));
    };
    for (const p of odsherredPools) {
      const raw = await (await cache.get(p.url)).clone().text();
      for (const altered of [
        raw.replace("</main>",'<article><h3>19. december</h3><p>Ingen offentlig svømning.</p></article></main>'),
        raw.replace("</main>",'</main><aside role="alert"><h3>20. december</h3><p>Sidste indgang kl. 11.</p></aside>'),
        raw.replace("</head>",'<link rel="canonical" href="https://www.odsherred.dk/svoemmehal/"></head>'),
      ]) {
        assert.notEqual(altered,raw);
        await check(first,p,(u,o)=>{
          if (u!==p.url) return official(u,o);
          const r = new Response(altered,{headers:{"content-type":"text/html"}});
          Object.defineProperty(r,"url",{value:u});
          return r;
        });
      }
      await check(first,p,(u,o)=>u===p.url ?
        new Response(null,{status:302,headers:{location:"/other-edition/"}}) : official(u,o));
      for (const mutation of [
        f=>{ f.operator = "Different operator"; },
        f=>{ f.sections[0].pools[0].length = 12; },
        f=>{ f.sections[0].exceptions.push({from:"2026-12-19",to:"2026-12-19",kind:"swim",unconfirmed:true}); },
        f=>{ f.sections[0].hours[1].source.checkedAt = "2026-12-11T10:45:00Z"; },
      ]) {
        const collision = structuredClone(first);
        // Replace the reference instead of changing the shared aggregate stamp.
        const s = pool(collision,p.id);
        s.hours[1].source = {...s.hours[1].source};
        mutation(find(collision,p.id));
        const requested = [];
        await check(collision,p,(u,o)=>{ requested.push(u); return official(u,o); });
        assert.ok(!requested.includes(p.url),"record collision must not request");
      }
    }
    const requested = [];
    const expired = await replay(first,new Date("2026-12-20T23:30:00Z"),(u,o)=> {
      requested.push(u);
      return official(u,o);
    });
    for (const p of odsherredPools) {
      assert.ok(!requested.includes(p.url),"no retrospective fresh stamp after local Dec20");
      assert.deepEqual(find(expired,p.id),find(first,p.id));
    }
    console.log("Odsherred immutable release:",release);
  });
