import test from "node:test";
import assert from "node:assert/strict";
import { holbaekGriffenPools } from "../scripts/holbaek-griffen-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { statusTimetables } from "../src/status-timetable.ts";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";

const [hol,spa]=holbaekGriffenPools;
const get=(d,id)=>d.facilities.find(x=>x.id===id);
const section=(d,id)=>get(d,id).sections[0];
const times=(section,index,date)=>hoursFor(section,section.hours[index],date);
const span=(start,end)=>({start,end});
const now=new Date("2026-12-11T11:15:00Z");
const next=new Date("2026-12-11T11:20:00Z");

test("Holbæk and Griffen adapters each bind to exactly one Danish registration",()=>{
  for(const entry of holbaekGriffenPools) assert.equal(danishPools.filter(e=>e.id===entry.id).length,1);
});

test("Holbæk current PDF, Griffen day-spa, exact identity, prior proof and healthy sibling", {skip:process.env.DK_HOLBAEK_GRIFFEN_LIVE!=="1"},async()=>{
  const base="https://voltura.se/swim/data/dk/";
  const {release}=await (await fetch(base+"current.v1.json")).json();
  const response=await fetch(base+"releases/"+release+"/catalog.v1.json");
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/immutable/u);
  const original=await response.json(), sibling="dk-vig-svoemmehal";
  const initial={...original,cardThumbnails:undefined,facilities:original.facilities.filter(f=>[hol.id,spa.id,sibling].includes(f.id))};
  const seen=new Map(), reports=[];
  const official=(url,options)=>{
    if(!seen.has(url))seen.set(url,fetch(url,options));
    return seen.get(url).then(r=>r.clone());
  };
  const run=(snapshot,stamp,fetchImpl=official)=>refreshNordicCatalogue(snapshot,{now:stamp,fetchImpl,report:m=>reports.push(m)});
  const first=await run(initial,now), steady=await run(first,next);
  assert.equal(reports.length,0,reports.join("\n"));
  assert.equal(seen.size,9);
  assert.ok((await Promise.all(seen.values())).every(r=>r.status===200));
  for (const v of holbaekGriffenPools){
    const firstSection=section(first,v.id), nextSection=section(steady,v.id);
    assert.equal(firstSection.sources.hours.checkedAt,now.toISOString());
    assert.equal(nextSection.sources.hours.checkedAt,next.toISOString());
    assert.deepEqual(nextSection.photos,section(initial,v.id).photos);
    assert.deepEqual(nextSection.booking,section(initial,v.id).booking);
    assert.ok(nextSection.visit.links.length>1);
    assert.equal(nextSection.admission.length,1);
  }
  assert.deepEqual(get(steady,sibling),get(initial,sibling));
  const h=section(steady,hol.id), g=section(steady,spa.id);
  assert.equal(h.pools.length,5);
  assert.deepEqual(h.pools.map(p=>p.length),[50,15,7.9,15,11.7]);
  assert.match(h.visit.notes[0],/Mobil lift til terapi- og familiebassin, ikke bekræftet til de øvrige bassiner/u);
  assert.match(h.admission[0].terms[0],/50 DKK i depositum pr. person/u);
  assert.equal(h.hours[0].facilityOnly,true);
  assert.deepEqual(times(h,0,"2026-12-15"),[span(360,900)]);
  assert.deepEqual(times(h,1,"2026-12-15"),[span(360,870)]);
  assert.equal(times(h,1,"2026-12-23"),null);
  assert.deepEqual(times(h,2,"2026-12-23"),[span(360,480),span(480,1140)]);
  assert.deepEqual(times(h,2,"2026-12-28"),[span(360,480),span(480,1140)]);
  assert.deepEqual(times(h,2,"2026-12-25"),[span(480,960)]);
  assert.deepEqual(times(h,2,"2026-12-24"),[span(480,720)]);
  assert.deepEqual(times(h,2,"2027-01-01"),[span(600,960)]);
  assert.equal(times(h,0,"2027-01-04"),null);
  assert.ok(plannedSwimWindows(h,h.hours[0],next,{date:"2026-12-15",minute:800,duration:20}).length>0);
  assert.deepEqual(plannedSwimWindows(h,h.hours[0],next,{date:"2026-12-15",minute:875,duration:20}),[]);
  assert.deepEqual(plannedSwimWindows(h,h.hours[2],next,{date:"2026-12-28",minute:600,duration:20}),[]);
  assert.equal(g.reservationOnly,true);
  assert.equal(g.exceptions.length,0);
  assert.deepEqual(statusTimetables(get(steady,spa.id),[g],next,true,"2026-12-15").map(x=>x.access),["booking"]);
  assert.deepEqual(statusTimetables(get(steady,hol.id),[h],next,true,"2026-12-23").map(x=>x.access),["unconfirmed"]);
  assert.deepEqual(times(g,0,"2026-12-15"),[span(420,600),span(900,1200)]);
  assert.equal(times(g,0,"2026-12-20"),null);
  assert.deepEqual(plannedSwimWindows(g,g.hours[0],next,{date:"2026-12-15",minute:450,duration:20}),[]);
  assert.notEqual(availability(get(steady,spa.id),next,true,[g],{date:"2026-12-15",minute:450,duration:20}).kind,"open");
  const mutate=(changedUrl,change)=>async(url,options)=>{
    const original=await official(url,options);
    if(url!==changedUrl)return original;
    const body=await change(original), result=new Response(body,{headers:original.headers});
    Object.defineProperty(result,"url",{value:url});
    return result;
  };
  for (const [v,peer] of [[hol,spa],[spa,hol]]){
    const remap=structuredClone(first), altered=section(remap,v.id);
    altered.location=[59,12]; altered.pools=[{name:"12 m bassin",kind:"lap",length:12}];
    const newer=structuredClone(first);
    section(newer,v.id).exceptions.push({from:"2026-12-15",to:"2026-12-15",kind:"swim",label:section(newer,v.id).hours[0].label,intervals:[]});
    for(const input of [remap,newer]){
      const withheld=await run(input,next);
      assert.deepEqual(get(withheld,v.id),get(input,v.id));
      assert.equal(section(withheld,peer.id).sources.hours.checkedAt,next.toISOString());
    }
    const blocked=await run(first,next,mutate(v.url,async res=>(await res.text()).replace(/<\/body>/iu,
      '<article><h3>15. december</h3><div><p>Ingen offentlig svømning.</p></div></article></body>')));
    assert.deepEqual(get(blocked,v.id),get(first,v.id));
    assert.equal(section(blocked,peer.id).sources.hours.checkedAt,next.toISOString());
  }
  for(const url of [...seen.keys()].filter(x=>x.includes("opdateret-november-30"))){
    const output=await run(first,next,mutate(url,async res=>{
      const bytes=new Uint8Array(await res.arrayBuffer());bytes[bytes.length-1]^=1;return bytes;
    }));
    assert.deepEqual(get(output,hol.id),get(first,hol.id));
    assert.equal(section(output,spa.id).sources.hours.checkedAt,next.toISOString());
  }
  console.log("Holbæk / Griffen immutable Denmark",release);
});
