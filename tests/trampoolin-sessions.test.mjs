import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  collectTrampoolinSessions, parseTrampoolinSessions, trampoolinFacilitiesUrl, trampoolinScheduleUrl, trampoolinSourceUrl,
} from "../scripts/trampoolin-sessions.mjs";

const fixture=JSON.parse(await readFile(new URL("./fixtures/trampoolin-public-sample.json",import.meta.url),"utf8"));
const at="2026-12-11T13:05:00Z";
const get=(input=fixture,stamp=at)=>parseTrampoolinSessions(input.schedule,input.facilities,stamp);
const ids=(x,venue)=>x.get(venue).sessions.map(row=>row.id);
const edit=(change,input=fixture)=>{const copy=structuredClone(input);change(copy);return copy;};
const row=(x,id=90117)=>x.schedule[0].find(r=>r.course_no===id);

test("only exact dated family products are promoted; mixed categories are not schedules",()=>{
  const x=get();
  assert.deepEqual(ids(x,120),[90117,90514]);
  assert.deepEqual(ids(x,49),[90897,90896]);
  for(const id of [120,49]) assert.equal(x.get(id).sourceUrl,"https://trampoolin.on-courze.app/sv/schedule?facilities="+id);
  assert.deepEqual(x.get(120).sessions[0],{id:90117,date:"2026-12-13",start:780,end:840,kind:"family",
    label:"Familjesim",restricted:true,publicBookable:true});
  assert.deepEqual(x.get(49).sessions.map(({date,start,end})=>[date,start,end]),[
    ["2026-12-16",960,1020],["2026-12-17",900,960],
  ]);
});

test("dynamically verifies Stockholm local time, before sales cutoff; no same-day booking promised",()=>{
  assert.equal(ids(get(fixture,"2026-12-12T22:59:59Z"),120).includes(90117),true);
  assert.equal(ids(get(fixture,"2026-12-12T23:00:00Z"),120).includes(90117),false);
  assert.equal(ids(get(fixture,"2026-12-13T10:00:00Z"),120).includes(90117),false);
  const summer=edit(x=>{
    const f=row(x);
    f.course_start=f.course_end=f.web_end="2027-07-04T22:00:00.000Z";
    f.web_start="2027-06-30T22:00:00.000Z";
    f.first_timeslot_start="2027-07-05T07:15:00.000Z";
    f.first_timeslot_end="2027-07-05T08:15:00.000Z";
    f.first_week_timeslots=[{start:f.first_timeslot_start,end:f.first_timeslot_end}];
  });
  const result=get(summer,"2027-07-03T11:00:00Z").get(120).sessions;
  assert.deepEqual(result.map(({date,start,end})=>[date,start,end]),[["2027-07-05",555,615]]);
});

test("excludes sold-out, wait-list, memberships, course-age limits, missing slots and recurring enrollment",()=>{
  for(const values of [
    {regs:"12"},{total_quantity:"12"},{wait_list:"1"},{total_wait_quantity:"1"},{wait_only:true},
    {group_current_cust_only:true},{prerequisites:[4]},{course_age_min:{years:3}}, {group_is_product:true},
    {course_end:"2026-12-20T23:00:00.000Z"},
    {first_timeslot_start:null,first_timeslot_end:null,first_week_timeslots:null},
    {course:"Familjesim Öppen simning 0-2 år 30 minuter"},
    {group_no:300,group:"Vattengymnastik Skåne"},
  ]) assert.equal(ids(get(edit(x=>Object.assign(row(x),values))),120).includes(90117),false,JSON.stringify(values));
});

test("invalid identity, partial snapshots or ambiguous rows fail without returning a replacement",()=>{
  for(const [mutate,reason] of [
    [x=>x.facilities[0].splice(x.facilities[0].findIndex(x=>x.facility_no===120),1),/missing from inventory/],
    [x=>x.facilities[0].find(x=>x.facility_no===49).facility_address1="Friisgatan 99",/venue identity changed/],
    [x=>x.facilities[0].find(x=>x.facility_no===120).facility_lat_lng="(59,18)",/venue identity changed/],
    [x=>x.schedule[0]=x.schedule[0].filter(x=>x.facility!=="Kungsholmstorg"),/schedules missing from inventory/],
    [x=>x.schedule[0]=[row(x)],/schedules missing from inventory/],
    [x=>x.schedule[2]=[],/partial schedule envelope/],
    [x=>delete row(x).first_timeslot_start,/lacks required fields/],
    [x=>row(x).facility_city="Malmö",/activity venue identity changed/],
    [x=>row(x).group="Hyr hela poolen",/group identity changed/],
    [x=>row(x).web_info="Öppen simtid; boka plats för samma tid varje vecka i 8 veckor.",/disclosure changed/],
    [x=>x.schedule[0]=x.schedule[0].filter(r=>r.facility!=="Kungsholmstorg"||r.course!=="Familjesim Öppen simning 1 timme"),/family activities missing/],
    [x=>x.schedule[0]=x.schedule[0].map(r=>r.facility==="Friskis & Svettis Malmö"&&r.course==="Familjesim Öppen simning 1 timme"
      ? {...r,first_timeslot_start:null,first_timeslot_end:null,first_week_timeslots:null}:r),/family activities missing/],
    [x=>row(x).first_timeslot_end="2026-12-13T18:00:00.000Z",/conflicting family time slot/],
    [x=>row(x).regs="",/invalid family capacity fields/],
    [x=>x.schedule[0].push(structuredClone(row(x))),/duplicate family activity identifier/],
  ]) assert.throws(()=>get(edit(mutate)),reason);
  for(const value of get(edit(x=>{for(const r of x.schedule[0]) if(r.course==="Familjesim Öppen simning 1 timme") r.wait_only=true;})).values()) {
    assert.deepEqual(value.sessions,[]);
  }
});

function restrictionsFromReviewer(input) {
  const closedParty="OBS: Detta pass är endast för slutna sällskap och är inte öppet för allmänheten.";
  return [
    [x=>{const r=row(x,90897);r.web_info=closedParty+" "+r.web_info;},/disclosure changed/],
    [x=>{const r=row(x,90897);r.web_info+=" "+closedParty;},/disclosure changed/],
    [x=>Object.assign(row(x,90897),{age_min:{years:3},age_max:{years:8}}),/category ages changed/],
  ].map(([change,reason])=>[edit(change,input),reason]);
}
test("native family disclosure and group defaults must remain exact; prices are neither fixed nor published",()=>{
  for(const [input,reason] of restrictionsFromReviewer(fixture)) assert.throws(()=>get(input),reason);
  const changed=edit(x=>{const r=row(x,90897);r.web_info=r.web_info.replace("175 kr","185,50 kr");});
  assert.deepEqual(get(changed),get());
});

test("collector makes one public identity and one exact UI-equivalent read; upstream failure is not empty success",async()=>{
  const seen=[];
  const fetchOfficial=async (...args)=>{seen.push(args);return args[0]===trampoolinFacilitiesUrl?fixture.facilities:fixture.schedule;};
  assert.deepEqual(await collectTrampoolinSessions(fetchOfficial,at),get());
  assert.deepEqual(seen,[[trampoolinFacilitiesUrl,"json"],[trampoolinScheduleUrl,"json",{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({database:"trampoolin",facilities:new URL(trampoolinSourceUrl).searchParams.get("facilities")}),
  }]]);
  await assert.rejects(collectTrampoolinSessions(async url=>{
    if(url===trampoolinFacilitiesUrl) return fixture.facilities;
    throw Error("HTTP 429");
  },at),/HTTP 429/);
});

test("opt-in exact public anonymous native schedule and facility identity",{
  skip:!process.env.TRAMPOOLIN_LIVE_REPLAY,
},async t=>{
  const native={};
  const result=await collectTrampoolinSessions(async (url,format,options)=>{
    assert.equal(format,"json");
    const r=await fetch(url,{...options,redirect:"manual"});
    assert.equal(r.status,options?201:200);
    assert.equal(r.url,url);
    assert.match(r.headers.get("content-type"),/^application\/json/u);
    const body=await r.json();
    native[options?"schedule":"facilities"]=body;
    return body;
  },at);
  for(const [input,reason] of restrictionsFromReviewer(native)) assert.throws(()=>get(input),reason);
  assert.throws(()=>get(edit(x=>{
    x.schedule[0]=x.schedule[0].filter(r=>r.facility!=="Friskis & Svettis Malmö"||r.course!=="Familjesim Öppen simning 1 timme");
  },native)),/family activities missing/);
  const soldOut=edit(x=>{for(const r of x.schedule[0]) if(r.course==="Familjesim Öppen simning 1 timme") r.regs=String(r.max_participants);},native);
  assert.deepEqual([...get(soldOut)].map(([id,e])=>[id,e.sessions.length]),[[49,0],[120,0]]);
  for(const [id,entry] of result) t.diagnostic(id+": "+entry.sessions.length+" vetted upcoming sessions at the historical replay stamp");
  if(process.env.TRAMPOOLIN_VERIFY_COUNTS==="1") assert.deepEqual([...result].map(([id,x])=>[id,x.sessions.length]),[[49,8],[120,33]]);
});

function lapFixture() {
  const x=structuredClone(fixture);
  const title="Motionssimning 1 lektion";
  for(const [id,date,start,end,midnight] of [
    [90895,"2026-12-19","14:00","15:00","2026-12-18T23:00:00.000Z"],
    [90894,"2026-12-20","08:00","09:00","2026-12-19T23:00:00.000Z"],
  ]){
    const first=date+"T"+start+":00.000Z",last=date+"T"+end+":00.000Z";
    x.schedule[0]=x.schedule[0].filter(r=>r.course_no!==id);
    x.schedule[0].push({...row(x,90897),course_no:id,course:title,
      group_no:238,group:"Motionssimning - Friskis & Svettis Parkmöllan ",area:"Friskis & Svettis 2",
      course_start:midnight,course_end:midnight,web_end:midnight,web_start:"2026-10-18T22:00:00.000Z",
      first_timeslot_start:first,first_timeslot_end:last,first_week_timeslots:[{start:first,end:last}],
      group_header_no:null,group_header:null,age_min:null,age_max:null,age_flex:false,
      wait_only:false,timetable:true,group_current_cust_only:false,group_is_product:false,prerequisites:[],
      course_age_min:null,course_age_max:null,price:"175.00",
      regs:"1",total_quantity:"1",max_participants:7,wait_list:"0",total_wait_quantity:"0",
      web_info:"Simma i lugn miljö – max 7 personer i poolen samtidigt. Du bokar en fast tid varje vecka under 8 veckor. Ordinarie pris 175kr. Pensionär 150 kr."});
  }
  return x;
}

test("only Parkmöllan one-off lap rows qualify; a bad lap lane does not poison family",()=>{
  const x=lapFixture(), base=get(x);
  assert.deepEqual(base.get(49).lapSessions.map(({id,date,start,end,label})=>[id,date,start,end,label]),
    [[90895,"2026-12-19",900,960,"Motionssim"],[90894,"2026-12-20",540,600,"Motionssim"]]);
  assert.equal(base.get(120).lapSessions,undefined);
  assert.deepEqual(ids(base,49),ids(get(),49));
  for(const change of [
    {area:"Different site"},
    {course_end:"2026-12-20T23:00:00.000Z"},
    {group_no:300},
    {price:"0.00"},
    {web_info:"Simma i lugn miljö. Ordinarie pris 175kr. Endast för medlemmar."},
    {age_min:{years:3}},
    {web_end:"2026-12-19T06:00:00.000Z"},
  ]){
    const mixed=get(edit(y=>Object.assign(row(y,90895),change),x));
    assert.deepEqual(ids(mixed,49),ids(base,49));
    assert.equal(mixed.get(49).lapSessions,undefined);
  }
  assert.equal(get(edit(y=>{row(y,90895).course="Motionssimning";},x)).get(49).lapSessions.length,1);
  assert.equal(get(edit(y=>{row(y,90895).wait_only=true;},x)).get(49).lapSessions.length,1);
  assert.deepEqual(get(x,"2026-12-18T23:00:00.000Z").get(49).lapSessions.map(r=>r.id),[90894]);
  assert.deepEqual(get(x,"2026-12-19T23:00:00.000Z").get(49).lapSessions,[]);
});
