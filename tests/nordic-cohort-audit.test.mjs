import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { buildNordicCohortReport, cohortCsv } from "../scripts/nordic-cohort-audit.mjs";
const at="2026-12-10T23:30:00Z";
const live={url:"https://city.example/swim",checkedAt:"2026-12-10T23:00:00Z"};
const stale={...live,checkedAt:"2026-12-10T12:00:00Z"};
const all=slots=>Array.from({length:7},()=>slots);
const g=(week=all([{start:360,end:1080}]),source=live,rest={})=>({kind:"swim",label:"Pool",week,source,...rest});
const entry=week=>({kind:"entry",label:"Entry",week,source:live});
const s=(id,config={})=>({id,sources:{hours:live},hours:[g()],pools:[],exceptions:[],holidays:[],...config});
const f=(id,sections,extra={})=>({id,name:id,municipality:"Metro",municipalityCode:"1",operator:"City",directory:"https://list.example/",sections,...extra});
const catalogue={generatedAt:live.checkedAt,facilities:[
  f("one",[s("main",{pools:[{length:25},{length:12,kind:"teaching"}]}),s("wing",{hours:[]})]),
  f("stale",[s("main",{sources:{hours:stale},hours:[g(undefined,stale)]})]),
  f("gate",[s("main",{hours:[g(),entry(all(null))]})]),
  f("booking",[s("main",{reservationOnly:true,hours:[]})]),
  f("outdoor",[s("main",{outdoorStatusRequired:true})]),
  f("expired",[s("main",{hours:[g(undefined,live,{validTo:"2026-12-10"})]})]),
  f("closed",[s("main",{closure:{from:"2026-12-11",to:"2026-12-11",url:live.url}})]),
  f("dated",[s("main",{hours:[g(all(null))],exceptions:[{from:"2026-12-13",to:"2026-12-13",kind:"swim",intervals:[{start:600,end:660}]}]})]),
  f("restricted",[s("main",{hours:[g(all([{start:360,end:1080,restricted:true}]))]})]),
  f("tenant",[s("main",{hours:[],sources:{hours:{url:"https://tenant.halbooking.dk/newlook?omr=3&token=no",checkedAt:""}}})]),
  f("directory",[s("main",{hours:[],sources:{hours:{url:"https://www.svomning.dk/",checkedAt:""}},visit:{links:[{url:"https://creativecommons.org/licenses/by/4.0/"}]}})],{operator:""}),
]};
test("cohorts use local dates and app windows without turning reported source leads into new data",()=>{
  const stateBefore=JSON.stringify(catalogue);
  const a=buildNordicCohortReport("fi",catalogue,{at,snapshot:"fixture"});
  assert.equal(a.localDate,"2026-12-11");
  assert.equal(buildNordicCohortReport("is",catalogue,{at,snapshot:"fixture"}).localDate,"2026-12-10");
  assert.deepEqual(Object.fromEntries(a.rows.filter(r=>r.sectionId==="main").map(r=>[r.facilityId,r.state])),{
    booking:"reservation_only",closed:"confirmed_closure",dated:"dated_only",directory:"missing_public_schedule",
    expired:"out_of_period",gate:"admission_unconfirmed",one:"fresh_regular",outdoor:"prerequisite_stale",
    restricted:"restricted_only",stale:"stale_regular",tenant:"missing_public_schedule",
  });
  const city=a.cohorts.find(r=>r.ownerKey==="city.example");
  assert.equal(city.facilities,9);
  assert.equal(city.scopeReviewLeads,1);
  assert.equal(city.byState.missing_public_schedule,1);
  assert.equal(city.byState.fresh_regular,1);
  assert.equal(city.byState.stale_regular,1);
  assert.equal(city.repairLeads,4);
  assert.equal(city.refreshLeads,2);
  // The card reports the next pool opening even when the arrival window is unknown.
  assert.equal(a.rows.find(r=>r.facilityId==="gate").app,"opens");
  assert.ok(a.rows.find(r=>r.facilityId==="dated").hasThirtyMinuteEvidence);
  assert.equal(a.rows.find(r=>r.facilityId==="tenant").ownerUrl,"https://tenant.halbooking.dk/newlook?omr=3");
  assert.equal(a.cohorts.at(-1).ownerKey,"unresolved:1");
  assert.equal(JSON.stringify(catalogue),stateBefore);
});

test("CSV output includes provenance and defensive escaping",()=>{
  const a=buildNordicCohortReport("dk",{...catalogue,facilities:[f("quoted",[s("main")],{name:'=1,"x"'})]},
    {at,snapshot:"test"});
  assert.match(cohortCsv(a), /"market","snapshot","generatedAt","auditAt","localDate","days"/);
  assert.match(cohortCsv(a,true), /"'=1,""x"""/);
  assert.doesNotMatch(cohortCsv(a), /"'=1/);
});

test("command can replay a frozen local snapshot, with stable hash and JSON/CSV provenance",async()=>{
    const path="public/pilots/ax/catalog.v1.json";
    const args=["scripts/audit-nordic-cohorts.mjs","--market","ax","--at",at,"--snapshot",path];
    const command=(...extra)=>execFileSync(process.execPath,[...args,...extra],{encoding:"utf8"});
    const report=JSON.parse(command());
    assert.match(report.snapshot,/^sha256:[0-9a-f]{64}$/u);
    assert.deepEqual(JSON.parse(command()),report);
    assert.match(command("--format","csv"),new RegExp(report.snapshot,"u"));
});
