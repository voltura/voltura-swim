import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { easternSchoolPools, replayEasternPoolEdition } from "../scripts/eastern-school-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor } from "../src/availability.ts";

registerHooks({resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
}});
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const { statusTimetables } = await import("../src/status-timetable.ts");
const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const [ish,horn] = easternSchoolPools;
const by = (s,p) => s.facilities.find(f=>f.id===p.id);
const src = p => ({url:p.url,checkedAt:"2026-12-11T11:57:00.000Z"});
const now = new Date("2026-12-11T11:57:00Z");
const get = (s,k,date) => hoursFor(s,s.hours.find(g=>g.kind===k),date);
const later = new Date("2026-12-11T12:00:00Z");
const v = {id:"dk-vig-svoemmehal"};

test("Eastern programmes publish actual water and separate unproven admission", () => {
  for (const p of easternSchoolPools) {
    const f = structuredClone(by(seed,p)), s = f.sections[0], source = src(p);
    Object.assign(s,replayEasternPoolEdition(s,source));
    s.sources.hours = source;
    assert.equal(s.hours[0].facilityOnly,true);
    const date=p===ish?"2026-12-11":"2026-12-12", minute=p===ish?700:790;
    assert.equal(get(s,"entry",date),null);
    assert.ok(statusTimetables(f,[s],now,true,date).some(t=>t.access==="unconfirmed" && !t.stale));
    assert.deepEqual(findFacilities([f],{...initialFilters(),plan:{date,minute,duration:30}},"name",undefined,now,true),[]);
    if(p===ish) {
      assert.deepEqual(get(s,"swim","2026-12-11"),[{start:390,end:1110}]);
      assert.deepEqual(get(s,"swim","2026-12-24"),[]);
      assert.deepEqual(get(s,"swim","2027-01-02"),[{start:480,end:930}]);
      assert.equal(get(s,"entry","2027-03-25"),null);
      assert.equal(get(s,"swim","2027-06-30"),null);
    } else {
      for (const date of ["2026-12-19","2026-12-26","2027-01-03","2027-01-04"]) {
        assert.equal(get(s,"swim",date),null);
        assert.equal(get(s,"entry",date),null);
      }
      assert.equal(get(s,"swim","2027-01-08")[0].end,1200);
      assert.equal(get(s,"swim","2027-01-15"),null);
    }
  }
});

test("Eastern adapter refuses venue replacements, newer groups and independently supplied dates before fetching", async () => {
  for(const p of easternSchoolPools) {
    const change = [
      f=>{f.operator="Administrator";}, f=>{f.sections[0].pools[0].length=12;},
      f=>{f.sections[0].hours[0].source.checkedAt=now.toISOString();},
      f=>{f.sections[0].exceptions.push({from:"2026-12-16",to:"2026-12-16",kind:"swim",intervals:[]});},
    ];
    for(const mutate of change) {
      const facility=structuredClone(by(seed,p)), section=facility.sections[0];mutate(facility);
      await assert.rejects(p.collect({source:src(p),facility,section,fetchImpl:()=>assert.fail("Unexpected source request")}),/need review/u);
    }
  }
});

const root="https://voltura.se/swim/data/dk/";
test("Eastern actual source transport, first and repeated immutable replay, failure keeps last-good with healthy sibling", {skip:!process.env.SWIM_EASTERN_LIVE}, async () => {
  const pointer = await fetch(root+"current.v1.json").then(r=>r.json());
  const live = await fetch(root+"releases/"+pointer.release+"/catalog.v1.json").then(r=>r.json());
  live.facilities = live.facilities.filter(f=>[ish.id,horn.id,v.id].includes(f.id));
  const refresh=(original,at,fetchImpl=fetch)=>refreshNordicCatalogue(original,{now:at,fetchImpl,report:()=>{}});
  const first=await refresh(live,now);
  const old=JSON.parse(JSON.stringify(first));
  const healthy=await refresh(old,later);
  for(const p of [ish,horn]) {
    const before=by(live,p).sections[0], after=by(first,p).sections[0];
    assert.equal(after.sources.hours.checkedAt,now.toISOString(),pointer.release);
    assert.equal(by(healthy,p).sections[0].sources.hours.checkedAt,later.toISOString());
    assert.deepEqual(after.photos,before.photos);
    assert.deepEqual(after.pools,before.pools);
  }
  const aside = body => body.replace(/<\/body>/iu,"<aside role='alert'><h2>24. december</h2><p>Ingen offentlig svømning.</p></aside></body>");
  const operatorHref = "https://www.syddjurs.dk/da/borger/skole-og-uddannelse/folkeskoler/skolernes-ferieplan/";
  const newCalendar = "https://www.syddjurs.dk/december-2026-updated-calendar/";
  const municipal = by(first,horn).sections[0].sources.hoursSupplement.url;
  for(const [target,mutate] of [
    [ish,aside],[horn,aside],[{...horn,url:municipal},aside],
    [horn,body=>body.replace(operatorHref,newCalendar)],
    [{...horn,url:"https://hornslet-skole.dk/praktisk/"},body=>body.replaceAll(municipal,newCalendar)],
  ]) {
    const changed = await refresh(old,later,async (url,options)=>{
      const r=await fetch(url,options);
      if(String(url)!==target.url)return r;
      const original=await r.text(), body=mutate(original);
      assert.notEqual(body,original);
      return Object.defineProperty(new Response(body,{status:r.status,headers:r.headers}),"url",{value:r.url});
    });
    assert.deepEqual(by(changed,target),by(old,target));
    const sibling=target.id===ish.id?horn:ish;
    assert.equal(by(changed,sibling).sections[0].sources.hours.checkedAt,later.toISOString());
    assert.deepEqual(by(changed,v),by(old,v));
  }
});

test("Current Eastern municipal source editions confirm closures and extend Hornslet through January",async()=>{
  const urls=new Map([[ish.url,"ishoej"],[horn.url,"hornslet"],
    ["https://hornslet-skole.dk/praktisk/","hornschool"],
    ["https://www.syddjurs.dk/borger/dagtilbud-skole-og-uddannelse/folkeskoler/skolernes-ferieplan","school"]]);
  const pages=new Map();
  for(const [url,name] of urls) pages.set(url,await readFile(new URL("./fixtures/eastern-"+name+"-dec31.html",import.meta.url),"utf8"));
  const at="2026-12-31T02:39:00Z";
  const getResponse=(url,body)=>Object.defineProperty(new Response(body,{status:200,headers:{"content-type":"text/html"}}),"url",{value:url});
  const fetching=async url=>getResponse(String(url),pages.get(String(url)));
  for(const p of [ish,horn]){
    const facility=structuredClone(by(seed,p)),section=facility.sections[0],prior=src(p);
    Object.assign(section,replayEasternPoolEdition(section,prior));
    section.sources.hours=prior;
    if(p===horn)section.sources.hoursSupplement={url:"https://www.syddjurs.dk/borger/dagtilbud-skole-og-uddannelse/folkeskoler/skolernes-ferieplan",checkedAt:prior.checkedAt};
    const source={url:p.url,checkedAt:at};
    const result=await p.collect({source,facility,section,fetchImpl:fetching});
    const old=structuredClone(section);
    if(p===horn){
      assert.equal(result.hours[0].validTo,"2027-01-31");
      assert.deepEqual(result.exceptions,old.exceptions);
      assert.equal(get({...section,...result},"swim","2027-01-04"),null);
      assert.deepEqual(get({...section,...result},"swim","2027-01-29"),[{start:1140,end:1200}]);
      assert.equal(get({...section,...result},"swim","2027-02-05"),null);
    }else{
      assert.deepEqual(get({...section,...result},"swim","2026-12-31"),[]);
      assert.deepEqual(get({...section,...result},"swim","2027-01-01"),[]);
      assert.deepEqual(get({...section,...result},"swim","2027-01-02"),[{start:480,end:930}]);
      assert.deepEqual(result.exceptions,old.exceptions);
    }
    Object.assign(section,result,{sources:{...section.sources,hours:source,...(result.hoursSupplement&&{hoursSupplement:result.hoursSupplement})}});
    const repeated=await p.collect({source,facility,section,fetchImpl:fetching});
    assert.deepEqual(repeated,result);
    const changed=async url=>{
      const key=String(url),html=pages.get(key);
      return getResponse(key,key===p.url?html.replace(/<\/body>/iu,"<aside>Ingen offentlig svømning.</aside></body>"):html);
    };
    await assert.rejects(p.collect({source,facility,section,fetchImpl:changed}),/changed/u);
  }
});
