import test from "node:test";
import assert from "node:assert/strict";
import { greveHilleroedPools } from "../scripts/greve-hilleroed-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
const [greve,hill]=greveHilleroedPools;
const get=(d,id)=>d.facilities.find(f=>f.id===id);
const section=(d,id)=>get(d,id).sections[0];
const windows=(s,i,date)=>hoursFor(s,s.hours[i],date);
const range=(start,end)=>[{start,end}];
const firstTime=new Date("2026-12-11T11:38:00Z");
const nextTime=new Date("2026-12-11T11:42:00Z");
const plan=(s,i,date,minute)=>plannedSwimWindows(s,s.hours[i],nextTime,{date,minute,duration:20});

test("Greve and Hillerød get one registry slot apiece",()=>{
  for(const entry of greveHilleroedPools)assert.equal(danishPools.filter(p=>p.id===entry.id).length,1);
});

test("Greve and Hillerød real official programmes and source changes preserve scope", {skip:process.env.GREVE_HILLEROED_LIVE!=="1"},async()=>{
  const base="https://voltura.se/swim/data/dk/";
  const {release}=await (await fetch(base+"current.v1.json")).json();
  const response=await fetch(base+"releases/"+release+"/catalog.v1.json");
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/immutable/u);
  const original=await response.json(), sibling="dk-vig-svoemmehal";
  const initial={...original,cardThumbnails:undefined,facilities:original.facilities.filter(f=>[greve.id,hill.id,sibling].includes(f.id))};
  const seen=new Map(),reports=[];
  const official=(url,options)=>{
    if(!seen.has(url))seen.set(url,fetch(url,options));
    return seen.get(url).then(r=>r.clone());
  };
  const run=(s,now,fetchImpl=official)=>refreshNordicCatalogue(s,{now,fetchImpl,report:x=>reports.push(x)});
  const first=await run(initial,firstTime), steady=await run(JSON.parse(JSON.stringify(first)),nextTime);
  assert.equal(reports.length,0,reports.join("\n"));
  assert.equal(seen.size,11);
  assert.ok((await Promise.all(seen.values())).every(r=>r.status===200));
  for (const v of greveHilleroedPools){
    assert.equal(section(first,v.id).sources.hours.checkedAt,firstTime.toISOString());
    assert.equal(section(steady,v.id).sources.hours.checkedAt,nextTime.toISOString());
    assert.deepEqual(section(steady,v.id).photos,section(initial,v.id).photos);
    assert.deepEqual(section(steady,v.id).booking,section(initial,v.id).booking);
    assert.equal(section(steady,v.id).admission.length,1);
  }
  assert.deepEqual(get(steady,sibling),get(initial,sibling));
  const g=section(steady,greve.id), h=section(steady,hill.id);
  assert.deepEqual(g.pools.map(p=>p.temperatureApproximate),[26.8,29,31,33,33]);
  assert.equal(g.visit.links.filter(l=>l.title.startsWith("Officielt billede:")).length,3);
  assert.match(g.visit.notes.join("\n"),/ikke adgang til bassinerne via handicaplift/u);
  assert.deepEqual(windows(g,0,"2026-12-15"),range(510,1200));
  assert.deepEqual(windows(g,2,"2026-12-15"),range(510,1170));
  assert.equal(windows(g,1,"2026-12-15")[0].restricted,true);
  assert.deepEqual(plan(g,1,"2026-12-15",420),[]);
  assert.deepEqual(windows(g,0,"2026-12-23"),range(480,870));
  assert.deepEqual(windows(g,2,"2026-12-23"),range(480,840));
  assert.equal(windows(g,3,"2026-12-23")[0].restricted,true);
  assert.deepEqual(plan(g,3,"2026-12-23",440),[]);
  assert.equal(plan(g,0,"2026-12-23",825)[0].lastEntry,840);
  assert.deepEqual(plan(g,0,"2026-12-23",840),[]);
  assert.deepEqual(windows(g,0,"2026-12-24"),[]);
  for (const omitted of ["2026-12-19","2026-12-20","2027-01-04"]) {
    assert.equal(windows(g,0,omitted),null);
    assert.equal(windows(g,2,omitted),null);
    assert.deepEqual(plan(g,0,omitted,1080),[]);
    assert.equal(availability(get(steady,greve.id),nextTime,true,[g],{date:omitted,minute:1080,duration:20}).kind,"unconfirmed");
  }
  assert.deepEqual(windows(g,0,"2027-01-05"),range(510,1200));
  assert.deepEqual(windows(g,0,"2027-01-16"),range(480,690));
  assert.deepEqual(windows(g,2,"2027-01-16"),range(480,660));
  assert.deepEqual(h.pools.map(p=>p.length),[50]);
  assert.deepEqual(windows(h,0,"2026-12-24"),[]);
  assert.equal(availability(get(steady,hill.id),nextTime,true,[h],{date:"2026-12-24",minute:720,duration:20}).kind,"closed");
  assert.deepEqual(windows(h,0,"2027-01-02"),range(600,1020));
  assert.equal(windows(h,1,"2027-01-02")[0].restricted,true);
  assert.equal(windows(h,6,"2027-01-02"),null);
  assert.equal(windows(h,2,"2027-01-02"),null);
  assert.deepEqual(plan(h,0,"2027-01-02",650),[]);
  assert.equal(windows(h,6,"2027-01-05")[0].end,405);
  assert.deepEqual(plan(h,6,"2027-01-05",360),[]);
  assert.deepEqual(windows(h,3,"2027-01-06"),range(840,1080));
  assert.equal(windows(h,4,"2027-01-06").at(-1).end,1305);
  assert.deepEqual(windows(h,3,"2027-01-10"),range(600,945));
  assert.deepEqual(windows(h,7,"2027-01-10"),range(600,900));
  assert.equal(plan(h,3,"2027-01-10",885)[0].lastEntry,900);
  assert.deepEqual(plan(h,3,"2027-01-10",900),[]);
  for(const [v,peer] of [[greve,hill],[hill,greve]]){
    const remap=structuredClone(first), bad=section(remap,v.id);
    bad.location=[59,12];bad.pools=[{name:"12 m bassin",kind:"lap",length:12}];
    const newer=structuredClone(first), independent=section(newer,v.id);
    independent.exceptions.push({from:"2026-12-30",to:"2026-12-30",kind:"swim",label:independent.hours[0].label,intervals:[]});
    const group=structuredClone(first);
    section(group,v.id).hours[0].source.checkedAt=nextTime.toISOString();
    for(const collision of [remap,newer,group]){
      const withheld=await run(collision,nextTime);
      assert.deepEqual(get(withheld,v.id),get(collision,v.id));
      assert.equal(section(withheld,peer.id).sources.hours.checkedAt,nextTime.toISOString());
    }
    const blocked=await run(first,nextTime,async(url,options)=>{
      const r=await official(url,options);
      if(url!==v.url)return r;
      const body=await r.text(), next=body.replace(/<\/body>/iu,
        '<article><h3>23. december</h3><div><p>Svømmehallen holder lukket hele dagen.</p></div></article></body>');
      assert.notEqual(body,next);
      const altered=new Response(next,{headers:r.headers});Object.defineProperty(altered,"url",{value:url});return altered;
    });
    assert.deepEqual(get(blocked,v.id),get(first,v.id));
    assert.equal(section(blocked,peer.id).sources.hours.checkedAt,nextTime.toISOString());
  }
  const photos=s=>s.visit.links.filter(l=>l.title.startsWith("Officielt billede:"));
  const slide="https://gsh.dk/media/pwwjbchj/rutsjebane.jpg";
  const missing=(url,options)=>url===slide?new Response(null,{status:404}):official(url,options);
  const partial=await run(initial,firstTime,missing);
  const saved=section(partial,greve.id);
  assert.equal(photos(saved).length,2);
  assert.ok(!saved.visit.links.some(l=>l.url===slide));
  assert.deepEqual(saved.visit.notes,g.visit.notes);
  assert.deepEqual(saved.sources.visit,g.sources.visit);
  assert.equal(saved.sources.hours.checkedAt,firstTime.toISOString());
  const recovered=await run(partial,nextTime);
  const fixed=section(recovered,greve.id);
  assert.equal(photos(fixed).length,3);
  assert.deepEqual(fixed.visit.links.slice(0,saved.visit.links.length),saved.visit.links);
  assert.equal(fixed.visit.links.at(-1).url,slide);
  assert.deepEqual(fixed.sources.visit,saved.sources.visit);
  assert.deepEqual(fixed.photos,saved.photos);
  const stamp3=new Date("2026-12-11T11:46:00Z");
  const future=await run(recovered,stamp3,missing);
  assert.deepEqual(section(future,greve.id).visit,fixed.visit);
  assert.deepEqual(section(future,greve.id).sources.visit,fixed.sources.visit);
  assert.equal(section(future,greve.id).sources.hours.checkedAt,stamp3.toISOString());

  const independent=structuredClone(initial), own=section(independent,greve.id);
  const ownLink={title:"Separat valgt billede",url:slide};
  own.visit.links.push(ownLink);
  own.visit.notes.push("Separat godkendt besøgsnote.");
  own.sources.visit={url:"https://gsh.dk/gaester/adgangsforhold-for-handicappede",checkedAt:"2026-12-11T11:37:00.000Z"};
  const current=section(await run(independent,firstTime),greve.id);
  assert.deepEqual(current.visit.links.slice(0,own.visit.links.length),own.visit.links);
  assert.deepEqual(current.visit.notes,own.visit.notes);
  assert.deepEqual(current.sources.visit,own.sources.visit);
  assert.deepEqual(current.photos,own.photos);
  assert.deepEqual(current.visit.links.filter(l=>l.url===slide),[ownLink]);

  const invalidAsset=await run(initial,firstTime,async(url,options)=>{
    if(url!==slide)return official(url,options);
    const changed=new Response(Uint8Array.of(255,216,255,217),{headers:{"content-type":"image/jpeg"}});
    Object.defineProperty(changed,"url",{value:url});
    return changed;
  });
  assert.equal(photos(section(invalidAsset,greve.id)).length,2);
  assert.equal(section(invalidAsset,greve.id).sources.hours.checkedAt,firstTime.toISOString());
  console.log("Greve / Hillerød immutable Denmark",release);
});
