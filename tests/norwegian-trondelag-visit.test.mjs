import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { availability,hoursFor,plannedSwimWindows } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyTrondelagHours,trondelagEvidence,trondelagProgramme,trondelagSources,trondelagVenue } from "../scripts/norwegian-trondelag-visit.mjs";

const ids = {d:"no-dampsaga-bad-gym",t:"no-tronderhallen",g:"no-gimse-svommehall"};
const base=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
delete base.cardThumbnails;
base.facilities=base.facilities.filter(f=>Object.values(ids).includes(f.id));
const source=key=>({url:trondelagSources[key],checkedAt:"2026-12-11T09:00:00.000Z"});
const section=key=>structuredClone(base.facilities.find(f=>f.id===ids[key]).sections[0]);
const make=key=>{
  const programme=trondelagProgramme(key,source(key));
  const s=section(key);
  return {...s,...programme,sources:{...s.sources,hours:source(key)}};
};
const day=(key,date,index=0)=>{const s=make(key);return hoursFor(s,s.hours[index],date);};
test("Reviewed water windows and exceptions are explicitly not admission windows",()=>{
  assert.equal(day("d","2026-12-22"),null);
  assert.deepEqual(day("d","2026-12-23"),[]);
  assert.deepEqual(day("d","2026-12-27"),[{start:600,end:990}]);
  assert.equal(day("d","2026-12-27",1),null);
  assert.deepEqual(day("d","2027-01-01",1),[]);
  assert.deepEqual(day("t","2026-12-18"),[{start:390,end:540},{start:780,end:1200}]);
  assert.deepEqual(day("t","2026-12-16"),[{start:720,end:1200}]);
  assert.deepEqual(day("t","2026-12-23"),[{start:540,end:1080}]);
  assert.deepEqual(day("t","2027-01-04"),[{start:540,end:1200}]);
  assert.deepEqual(day("g","2026-12-23"),[]);
  assert.deepEqual(day("g","2027-02-23"),[]);
  assert.deepEqual(day("g","2027-03-23"),[]);
  assert.deepEqual(day("g","2027-01-05").map(x=>[x.start,x.end,x.restricted??false]),
    [[1020,1065,false],[1080,1125,false],[1140,1185,true]]);
  for(const [key,date] of [["d","2026-12-27"],["t","2026-12-23"],["g","2026-12-15"]]){
    const f=base.facilities.find(f=>f.id===ids[key]),s=make(key), now=new Date(date+"T10:00:00Z");
    assert.equal(s.hours[0].facilityOnly,true);
    assert.deepEqual(s.hours[1].week,Array(7).fill(null));
    const plan={date,minute:key==="g"?1030:660};
    const fresh=new Date("2026-12-11T09:05:00Z");
    assert.equal(plannedSwimWindows(s,s.hours[0],fresh,plan).length,0);
    assert.equal(availability(f,fresh,true,[s],plan).kind,"unconfirmed");
    assert.equal(statusTimetables(f,[s],now,true)[0].access,"unconfirmed");
  }
});
test("Source edition fingerprint covers visible text in nested and adjacent notices, not hidden text",()=>{
  const text="<main><h1>Bad</h1><p>27. desember 10–17.</p></main>";
  const hidden=text.replace("</main>","<aside hidden>Stengt</aside></main>");
  assert.equal(trondelagEvidence(text,"d"),trondelagEvidence(hidden,"d"));
  for (const html of [
    text.replace("</main>","<section><div><h2>27. desember</h2></div><div><p>Stengt hele dagen</p></div></section></main>"),
    text+"<aside><h3>27. desember</h3><div>Stengt hele dagen</div></aside>",
    text.replace("10–17","11–17"),
  ]) assert.notEqual(trondelagEvidence(text,"d"),trondelagEvidence(html,"d"));
  const old=make("d");
  assert.throws(()=>applyTrondelagHours("d",{d:text},old,"2026-12-11T10:00:00Z"),/reviewed visible edition changed/);
  assert.deepEqual(old,make("d"));
});
test("Identity guards and failed exact sources preserve all last-good sections",async()=>{
  for(const [key,id] of Object.entries(ids)){
    const f=base.facilities.find(x=>x.id===id),s=f.sections[0];
    assert.equal(trondelagVenue("no",f,s),key);
    assert.equal(trondelagVenue("no",f,{...s,address:"Replacement address"}),undefined);
    assert.equal(trondelagVenue("dk",f,s),undefined);
    assert.equal(trondelagVenue("no",{...f,operator:"Replacement operator"},s),undefined);
    assert.equal(trondelagVenue("no",f,{...s,reservationOnly:true}),undefined);
    assert.equal(trondelagVenue("no",f,{...s,memberSwimming:true}),undefined);
    assert.equal(trondelagVenue("no",f,{...s,location:[59,12],pools:[{name:"Other basin",kind:"lap",length:12}]}),undefined);
  }
  const old=structuredClone(base);
  for(const [key,id] of Object.entries(ids))old.facilities.find(x=>x.id===id).sections[0]=make(key);
  const errors=[];
  const failed=await refreshNordicCatalogue(old,{now:new Date("2026-12-11T10:40:00Z"),
    report:m=>errors.push(m),fetchImpl:async()=>new Response("<main>Unrelated content</main>",{headers:{"content-type":"text/html"}})});
  assert.deepEqual(failed,old);
  assert.equal(errors.filter(line=>line.includes("· filters ·")).length,2);
  assert.equal(errors.filter(line=>!line.includes("· filters ·")).length,6);
});

const cafeUrl = "https://www.levangerarena.no/kafe/";
test("Trønderhallen checks classes and café independently of hours for both reviewed pool lists",async()=>{
  for (const pools of [[],section("t").pools]) {
    const venue=structuredClone(base.facilities.find(f=>f.id===ids.t)), s=venue.sections[0];
    s.pools=pools;
    assert.equal(trondelagVenue("no",venue,s),"t");
    const changed=structuredClone(venue);
    changed.sections[0].pools.push({kind:"lap",name:"Other basin",length:25});
    assert.equal(trondelagVenue("no",changed,changed.sections[0]),undefined);
    const calls=[];
    const result=await refreshNordicCatalogue({...base,facilities:[venue]},{
      now:new Date("2026-12-13T10:00:00Z"),report(){},fetchImpl:async url=>{
        calls.push(url);
        if(url===cafeUrl) return new Response("<title>Kafé &amp; butikk - Levanger Arena</title><main><h1>Kafé og butikk i Trønderhallen</h1></main>");
        if(url===trondelagSources.tp) return new Response("<title>Svømming - Levanger Arena</title><main>Babysvømming - videregående (8-12 måneder)</main>");
        return new Response("No evidence",{status:404});
      },
    });
    const updated=result.facilities[0].sections[0];
    assert.equal(updated.amenities.babysim?.available,true);
    assert.equal(updated.amenities.cafe?.available,true);
    assert.equal(calls.filter(url=>url===trondelagSources.tp).length,1);
    assert.deepEqual(updated.pools,s.pools);
    assert.deepEqual(updated.visit,s.visit);
    assert.deepEqual(updated.hours,s.hours);
  }
});

const officialFetcher = url => fetch(url, {
  headers: { "User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)" },
  signal: AbortSignal.timeout(16000),
});
test("Exact official Trøndelag replay isolates poster changes, contextual identity and supporting facts",
  {skip:!process.env.TRONDELAG_REPLAY}, async () => {
    const root = "https://voltura.se/swim/data/no/";
    const pointer = await officialFetcher(root+"current.v1.json");
    assert.equal(pointer.status,200);
    const release = process.env.TRONDELAG_REPLAY_RELEASE ?? (await pointer.json()).release;
    assert.match(release,/^\d{8}T\d{9}Z$/u);
    const immutable = await officialFetcher(root+"releases/"+release+"/catalog.v1.json");
    assert.equal(immutable.status,200);
    const all = await immutable.json();
    const snapshot = {...all,cardThumbnails:undefined,facilities:all.facilities.filter(f=>Object.values(ids).includes(f.id))};
    const pages = new Map(await Promise.all([...Object.values(trondelagSources),cafeUrl].map(async url=>{
      const response = await officialFetcher(url);
      assert.equal(response.status,200,url);
      assert.equal(response.url,url);
      return [url,await response.text()];
    })));
    const initial="2026-12-11T10:39:00.000Z", later="2026-12-11T10:41:00.000Z";
    const find=(b,key)=>b.facilities.find(f=>f.id===ids[key]);
    const keys=Object.keys(ids);
    const run=(b,stamp,altered=new Map())=>refreshNordicCatalogue(b,{
      now:new Date(stamp),report(){},fetchImpl:async url=>{
        assert.ok(pages.has(String(url)),String(url));
        return new Response(altered.get(String(url))??pages.get(String(url)),{headers:{"content-type":"text/html"}});
      },
    });
    const verified=await run(snapshot,initial);
    for(const key of keys) {
      const section=find(verified,key).sections[0], before=find(snapshot,key).sections[0];
      assert.equal(section.sources.hours.checkedAt,initial);
      assert.equal(section.sources.visit.checkedAt,initial);
      assert.deepEqual(section.photos,before.photos);
      assert.deepEqual(section.booking,before.booking);
      for(const mutate of [
        f=>{f.operator="Replacement operator";},
        (_f,s)=>{s.reservationOnly=true;},
        (_f,s)=>{s.memberSwimming=true;},
        (_f,s)=>{s.statusRequired=true;},
        (_f,s)=>{s.location=[59,12];},
        (_f,s)=>{s.pools=[{name:"Remapped 12 m basin",kind:"lap",length:12}];},
        (_f,s)=>{s.location=[59,12];s.pools=[{name:"Remapped 12 m basin",kind:"lap",length:12}];},
      ]) {
        const changed=structuredClone(snapshot), target=find(changed,key);
        mutate(target,target.sections[0]);
        const next=await run(changed,initial);
        assert.deepEqual(find(next,key),target);
        for(const sibling of keys.filter(x=>x!==key)) assert.equal(find(next,sibling).sections[0].sources.hours.checkedAt,initial);
      }
      const url=trondelagSources[key], html=pages.get(url);
      const poster='<aside role="alert"><img src="/jul-2026-endret-aapning.png" alt="Stengt 27. desember 2026"></aside>';
      const changedPage=html.replace(/<main[^>]*>|<div[^>]*id="fl-main-content"[^>]*>/iu,x=>x+poster);
      assert.notEqual(changedPage,html);
      const next=await run(verified,later,new Map([[url,changedPage]]));
      for(const sibling of keys.filter(x=>x!==key)) assert.equal(find(next,sibling).sections[0].sources.hours.checkedAt,later);
      const result=find(next,key).sections[0];
      assert.deepEqual(result.hours,section.hours);
      assert.deepEqual(result.exceptions,section.exceptions);
      assert.deepEqual(result.sources.hours,section.sources.hours);
      if(key!=="t") assert.deepEqual(find(next,key),find(verified,key));
    }
    const refreshedAt = "2026-12-11T10:45:00.000Z";
    const steady = await run(verified,refreshedAt);
    for (const key of keys) {
      const before = find(verified,key).sections[0], after = find(steady,key).sections[0];
      assert.equal(after.sources.hours.checkedAt,refreshedAt);
      assert.deepEqual(after.exceptions,before.exceptions);
      assert.deepEqual(after.hours,before.hours.map(group=>({...group,source:{...group.source,checkedAt:refreshedAt}})));
      for (const edit of ["group-and-closure","closure-only","group-only",...(key==="g"?["calendar-only"]:[])]) {
        const updated=structuredClone(verified), target=find(updated,key), s=target.sections[0];
        const date={d:"2026-12-27",t:"2026-12-23",g:"2026-12-15"}[key];
        if (edit==="group-and-closure" || edit==="group-only") s.hours[0].source={...s.hours[0].source,checkedAt:later};
        if (edit==="calendar-only") s.sources.hoursSupplement.checkedAt=later;
        if (edit==="group-and-closure" || edit==="closure-only") {
          const old=s.exceptions.find(rule=>rule.kind==="swim"&&rule.from<=date&&rule.to>=date);
          if (old) {
            if (old.from===date&&old.to===date) old.intervals=[];
            else s.exceptions.push({kind:"swim",label:s.hours[0].label,from:date,to:date,intervals:[]});
          } else s.exceptions.push({kind:"swim",label:s.hours[0].label,from:date,to:date,intervals:[]});
        }
        const result=await run(updated,refreshedAt);
        assert.deepEqual(find(result,key),target,key+" "+edit);
        for (const sibling of keys.filter(x=>x!==key)) assert.equal(find(result,sibling).sections[0].sources.hours.checkedAt,refreshedAt);
      }
    }
    // A failed secondary factual source must not contribute or re-stamp any new visitor claims.
    for(const [key,secondary] of [["d","dp"],["t","tp"]]) {
      const next=await run(snapshot,initial,new Map([[trondelagSources[secondary],"<main>Unreviewed visitor edition</main>"]]));
      const before=find(snapshot,key).sections[0], result=find(next,key).sections[0];
      assert.equal(result.sources.hours.checkedAt,initial);
      assert.deepEqual(result.sources.visit,before.sources.visit);
      assert.deepEqual(result.visit,before.visit);
      const expected=structuredClone(before.amenities);
      if(key==="t" && expected.cafe?.available==null) expected.cafe={available:true,source:{url:cafeUrl,checkedAt:initial}};
      assert.deepEqual(result.amenities,expected);
    }
    console.log("Trøndelag official replay against immutable NO:",release);
  });

test("Dampsaga keeps New Year closed and Jan 2–4 unconfirmed; only ordinary water windows from Jan 5",()=>{
  const stamp="2026-12-31T10:15:00Z";
  const s={...section("d"),...trondelagProgramme("d",{url:trondelagSources.d,checkedAt:stamp})};
  for(const date of ["2026-12-31","2027-01-01"]) assert.deepEqual(hoursFor(s,s.hours[0],date),[]);
  for(const date of ["2027-01-02","2027-01-03","2027-01-04"]) assert.equal(hoursFor(s,s.hours[0],date),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05"),[{start:390,end:1170}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06"),[{start:600,end:1170}]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-09"),[{start:600,end:990}]);
  assert.equal(hoursFor(s,s.hours[1],"2027-01-05"),null);
  assert.equal(hoursFor(s,s.hours[0],"2027-02-01"),null);
});

test("Dampsaga current exact footer is mandatory and cannot be supplied by hidden markup",async()=>{
  const {dampsagaFooterAccepts,trondelagParts}=await import("../scripts/norwegian-trondelag-visit.mjs");
  const footer="<footer><h4>ÅPNINGSTIDER:Gjelder utenfor ferie- og høytidsperioder – se egne åpningstider for ferie og høytider.</h4><p>BAD: Man, Ons og Tor: 10-20 Tir og Fre: 6:30-20 Lør og Søn: 10-17</p><p>Alle må opp av vannet 30 min. før stengetid.</p>Dampen Helse • Gym: Alle dager: 05-23 LILLE MY: Man: 10-17 Tir-Fre: 10-18 Lør: 11-15</footer>";
  assert.equal(dampsagaFooterAccepts(footer),true);
  assert.equal(dampsagaFooterAccepts(footer.replace("10-20","10-18")),false);
  assert.equal(dampsagaFooterAccepts(footer.replace("<p>BAD","<p hidden>BAD")),false);
  assert.deepEqual(trondelagParts("d","hours","2026-12-31"),["d","dn","ds"]);
  assert.deepEqual(trondelagParts("d","hours","2027-02-01"),[]);
});

test("Dampsaga route recognizes the exact reviewed seven-basin inventory, not changed geometry",()=>{
  const venue=structuredClone(base.facilities.find(f=>f.id===ids.d));
  const {sections:[s]}=venue;
  const source={url:trondelagSources.d+"vare-bassenger",checkedAt:"2026-12-30T04:35:07Z"};
  const basin=(name,kind,depth,temperature,length)=>({name,...(kind&&{kind}),depth,temperature:[temperature,temperature],...(length&&{length}),temperatureSource:source});
  s.pools=[
    basin("25 m svømmebasseng","lap",[0.9,3.6],28,25),
    basin("Opplæringsbasseng","teaching",[0.75,0.75],31),
    basin("Lekebasseng","leisure",[0,0.9],31),
    basin("Varmebasseng","leisure",[0.9,1.6],34),
    basin("Heve/senkebasseng",undefined,[0,1.6],34),
    basin("Babybasseng","leisure",[0.2,0.2],34),
    basin("Aktivitetsbasseng","leisure",[1.3,1.3],31),
  ];
  assert.equal(trondelagVenue("no",venue,s),"d");
  s.pools[0].length=50;
  assert.equal(trondelagVenue("no",venue,s),undefined);
});
