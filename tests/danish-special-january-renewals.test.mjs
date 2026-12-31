import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { availability,hoursFor } from "../src/availability.ts";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { preserveVerifiedClosures,retainsNamedVerifiedClosures } from "../scripts/nordic-reviewed-sections.mjs";
import { danishSpecialJanuaryRoute,parseDanishSpecialJanuaryRenewal } from "../scripts/danish-special-january-renewals.mjs";
import facilities from "./fixtures/danish-special-january-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/danish-special-january-2026-12-31/"+f+".html",import.meta.url),"utf8");
const now=new Date("2026-12-31T05:46:00Z");
const h=(s,label,date)=>hoursFor(s,s.hours.find(g=>g.label===label),date,"dk");
const span=(start,end)=>({start,end});
const cases=[
  ["dk-taastrup-svoemmehal",["taastrup","taastrupclosure","taastrupholiday","taastrupquiet"],s=>{
    assert.deepEqual(h(s,"Ferieåbningstider – offentlig svømning","2026-12-31"),[span(450,810)]);
    assert.deepEqual(h(s,"50 m bassin hal2","2027-01-01"),[]);
    assert.equal(h(s,"50 m bassin hal2","2027-01-02"),null);
    assert.deepEqual(h(s,"50 m bassin hal2","2027-01-04"),[span(360,1230)]);
    assert.equal(h(s,"25 m bassin hal1","2027-01-06").at(-1).restricted,true);
    assert.equal(h(s,"50 m bassin hal2","2027-01-06").at(-1).restricted,undefined);
    assert.deepEqual(h(s,"50 m bassin hal2","2027-01-08"),[span(360,480),span(900,1080)]);
    assert.equal(s.sources.hoursSupplement.url,"https://taastrupsv.dk/aabningstider-og-priser/ferie-og-lukkedage");
  }],
  ["dk-roskildebadet",["roskilde","roskildedec"],s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"50 meter bassin","2027-01-02"),[span(480,1050)]);
    assert.deepEqual(h(s,"50 meter bassin","2027-01-04"),[span(360,1230)]);
    assert.equal(s.hours.find(g=>g.label==="50 meter bassin").poolLength,50);
    const lanes=s.schedules.find(p=>p.title==="50 m – baner til motionssvømning");
    assert.equal(lanes.windows.find(w=>w.date==="2027-01-02").publicLanes,2);
    assert.equal(lanes.windows.find(w=>w.date==="2027-01-03").end,960);
    assert.equal(lanes.windows.find(w=>w.date==="2027-01-04").publicLanes,3);
  }],
  ["dk-greve-svoemmehal",["greve"],s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-02"),[span(480,870)]);
    assert.equal(h(s,"Offentlig svømning","2027-01-04"),null);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-05"),[span(510,1200)]);
    assert.equal(h(s,"Tidlig svømning – kun med klippe- eller periodekort","2027-01-05")[0].restricted,true);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-16"),[span(480,690)]);
    assert.deepEqual(h(s,"Sidste indgang","2027-01-16"),[span(480,660)]);
  }],
  ["dk-oelstykke-svoemmehal",["oelstykke"],s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-05"),[span(900,1065)]);
    const adult=h(s,"Voksensvømning +16 år","2027-01-05")[0];
    assert.deepEqual([adult.start,adult.end,adult.restricted],[1200,1305,true]);
    const entry=h(s,"Seneste indgang","2027-01-05").at(-1);
    assert.deepEqual([entry.start,entry.end,entry.restricted],[1200,1275,true]);
  }],
  ["dk-vadum-svoemmehal",["vadumhome","vadummorning","vadumclosed"],(s,f)=>{
    assert.deepEqual(h(s,"Morgensvømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Morgensvømning","2027-01-04"),[]);
    assert.equal(h(s,"Øvrige offentlige åbningstider ikke bekræftet","2027-01-04"),null);
    assert.deepEqual(h(s,"Morgensvømning","2027-01-05"),[span(480,580)]);
    assert.equal(h(s,"Sidste indgang ikke bekræftet","2027-01-05"),null);
    assert.equal(s.hours.find(g=>g.label==="Morgensvømning").source.url,"https://www.vadumsvoemmehal.dk/morgensvomning");
    assert.equal(s.notices[0].from,"2027-01-04");assert.equal(s.notices[0].to,"2027-01-04");
    assert.match(s.notices[0].text,/morgensvømningen aflyst/u);
    assert.equal(s.closure,undefined);
    const state=availability(f,now,true,f.sections,{date:"2027-01-04",minute:600,localToday:"2026-12-31"});
    assert.equal(state.kind,"unconfirmed");
  }]
];
for(const [id,files,check] of cases)test(id+": January continuation checks precise sources and scope, and retains independent evidence",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0];
  const r=danishSpecialJanuaryRoute(f,now),source={url:r.url,checkedAt:now.toISOString()},docs=files.map(fixtures);
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.parse,parseDanishSpecialJanuaryRenewal);
  assert.equal(r.matches({...f,municipalityCode:"999"},s),false);
  assert.throws(()=>r.parse(docs[0].replace("</main>","<p>Closed today</p></main>"),source,id,docs.slice(1)),/needs review/u);
  if(docs.length>1){
    assert.throws(()=>r.parse(docs[0],source,id),/supporting pages/u);
    assert.throws(()=>r.parse(docs[0],source,id,docs.slice(1).map((doc,i)=>i===0?doc.replace("</main>","<p>Changed</p></main>"):doc)),/changed official programme/u);
  }
  if(id==="dk-vadum-svoemmehal")assert.throws(()=>r.parse(docs[0].replace('href="/morgensvomning"','href="/other"'),source,id,docs.slice(1)),/linked official source/u);
  if(id==="dk-taastrup-svoemmehal")assert.throws(()=>r.parse(docs[0].replace("Parkvej 78A","Wrong road"),source,id,docs.slice(1)),/venue contact/u);
  assert.throws(()=>r.parse(docs[0],{...source,checkedAt:"2027-02-01T04:00:00Z"},id,docs.slice(1)),/needs review/u);
  const old=structuredClone(s);
  s.exceptions.push({from:"2027-01-21",to:"2027-01-21",intervals:[]});assert.equal(r.matches(f,s),false);
  s.exceptions=old.exceptions;
  const parsed=r.parse(docs[0],source,id,docs.slice(1));
  if(id==="dk-taastrup-svoemmehal")assert.equal(retainsNamedVerifiedClosures(s,parsed.hours),true);
  const exceptions=id==="dk-taastrup-svoemmehal"?preserveVerifiedClosures(s.exceptions,parsed.exceptions,parsed.hours):parsed.exceptions;
  Object.assign(s,{hours:parsed.hours,exceptions,sources:{...s.sources,hours:source,...(parsed.hoursSupplement&&{hoursSupplement:parsed.hoursSupplement})}});
  if(parsed.laneSchedule)s.schedules.push(parsed.laneSchedule);
  r.applyDetails(f,s,parsed);
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(r.matches(f,s),true);
  assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);
  check(s,f);
  assert.ok(s.hours.every(g=>h(s,g.label,"2027-02-01")===null));
});
