import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { preserveVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
import { danishFinalLocalRoute,parseDanishFinalLocalRenewal,verifyVardeSchoolCalendar } from "../scripts/danish-final-local-renewals.mjs";
import facilities from "./fixtures/danish-final-local-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/danish-final-local-2026-12-31/"+f+".html",import.meta.url),"utf8");
const now=new Date("2026-12-31T05:55:00Z");
const h=(s,label,date)=>hoursFor(s,s.hours.find(g=>g.label===label),date,"dk");
const span=(start,end)=>({start,end});
const cases=[
  ["dk-solbjerg-svoemmehal","solbjerg",fixtures("solbjergcalendar"),"2027-05-29",s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-02"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-09"),[span(630,720)]);
    for(const date of ["2027-02-20","2027-03-27","2027-05-01","2027-05-15"])assert.deepEqual(h(s,"Offentlig svømning",date),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-05-29"),[span(630,720)]);
    assert.equal(h(s,"Offentlig svømning","2027-06-05"),null);
  }],
  ["dk-oelgod-svoemmehal","oelgod",true,"2027-01-31",s=>{
    assert.equal(h(s,"Morgensvømning","2026-12-31"),null);
    assert.deepEqual(h(s,"Morgensvømning","2027-01-04"),[span(360,465)]);
    assert.deepEqual(h(s,"Morgensvømning","2027-01-09"),[span(420,525)]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-09"),[span(810,940)]);
    const adult=h(s,"Offentlig svømning (19:40-20:30 kun voksne)","2027-01-05");
    assert.deepEqual(adult[0],span(1080,1180));
    assert.deepEqual([adult[1].start,adult[1].end,adult[1].restricted],[1180,1230,true]);
    assert.equal(h(s,"Billetsalg – sidste adgang ikke oplyst","2027-01-05"),null);
    assert.equal(h(s,"Morgensvømning","2027-02-01"),null);
  }]
];
for(const [id,file,extra,through,check] of cases)test(id+": official local source and school calendar gate currently reviewed timetable",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0];
  const r=danishFinalLocalRoute(f,now),source={url:r.url,checkedAt:now.toISOString()},html=fixtures(file);
  assert.equal(r.through,through);
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.parse,parseDanishFinalLocalRenewal);
  assert.equal(r.matches({...f,municipalityCode:"999"},s),false);
  assert.throws(()=>r.parse(html.replace("</main>","<p>Closed today</p></main>"),source,id,extra),/changed official programme/u);
  if(id==="dk-solbjerg-svoemmehal"){
    assert.throws(()=>r.parse(html,source,id,extra.replace("29.05.2027","28.05.2027")),/changed official programme/u);
    assert.throws(()=>r.parse(html.replace("Kærgårdsvej 4","Wrong road"),source,id,extra),/venue identification/u);
  }else assert.throws(()=>r.parse(html,source,id,false),/school calendar/u);
  const old=structuredClone(s);
  s.exceptions.push({from:"2027-01-21",to:"2027-01-21",intervals:[]});assert.equal(r.matches(f,s),false);
  s.exceptions=old.exceptions;
  const parsed=r.parse(html,source,id,extra);
  const exceptions=id==="dk-oelgod-svoemmehal"?preserveVerifiedClosures(s.exceptions,parsed.exceptions,parsed.hours):parsed.exceptions;
  Object.assign(s,{hours:parsed.hours,exceptions,sources:{...s.sources,hours:source,hoursSupplement:parsed.hoursSupplement}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(r.matches(f,s),true);
  assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);
  check(s);
});
test("Varde school-calendar proof rejects a missing official link or different PDF bytes",async()=>{
  const url="https://vardekommune.dk/wp-content/uploads/2025/08/Skolernes-ferieplan-2026-2027.pdf";
  let calls=0;
  const fetchImpl=async destination=>{
    assert.equal(String(destination),url);calls++;
    const response=new Response(new Uint8Array([37,80,68,70]),{headers:{"content-type":"application/pdf"}});
    Object.defineProperty(response,"url",{value:url});
    return response;
  };
  await assert.rejects(verifyVardeSchoolCalendar(async()=>"<a href='https://example.invalid/'>Skolernes ferieplan | 2026-2027</a>",fetchImpl),/no longer linked/u);
  assert.equal(calls,0);
  await assert.rejects(verifyVardeSchoolCalendar(async()=>"<a href='"+url+"'>Skolernes ferieplan | 2026-2027</a>",fetchImpl),/calendar changed/u);
  assert.equal(calls,1);
});
