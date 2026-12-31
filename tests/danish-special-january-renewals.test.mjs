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

test("Roskilde current main-page holiday accordion replaces removed December event without inventing later ordinary hours",()=>{
  const id="dk-roskildebadet", f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0];
  const before=new Date("2026-12-31T05:46:00Z"), after=new Date("2026-12-31T13:14:00Z");
  const old=danishSpecialJanuaryRoute(f,before),source={url:old.url,checkedAt:before.toISOString()};
  const oldParsed=old.parse(fixtures("roskilde"),source,id,[fixtures("roskildedec")]);
  Object.assign(s,{hours:oldParsed.hours,exceptions:oldParsed.exceptions,sources:{...s.sources,hours:source,hoursSupplement:oldParsed.hoursSupplement}});
  s.schedules.push(oldParsed.laneSchedule);
  const route=danishSpecialJanuaryRoute(f,after),fresh={url:route.url,checkedAt:after.toISOString()};
  assert.equal(route.extraUrl,undefined);
  assert.ok(route.matches(f,s));
  const rows=[
    "Juleferie 2026 (19. december til og med den 3. januar 2027)",
    "Lørdag den 19. december 8.00 - 18.00","Søndag den 20. december 8.00 - 18.00",
    "Mandag den 21.december 8.00 – 18.00","Tirsdag 22. december 8.00 – 18.00","Onsdag den 23. december 8.00 - 16.00",
    "Torsdag den 24. december Lukket","Fredag den 25. december Lukket","Lørdag den 26. december Lukket",
    "Søndag den 27. december 8.00 – 16.00","Mandag den 28. december 8.00 – 18.00","Tirsdag den 29. december 8.00 – 18.00",
    "Onsdag den 30. december 8.00 – 18.00","Torsdag den 31. december Lukket","Fredag den 1. januar 2027 Lukket",
    "Lørdag den 2. januar 8.00-18.00","Søndag den 3. januar 8.00-18.00",
    "Vinterferie 2027 hele uge 8 (22. februar til og med den 28. februar)","Mandag den 22. februar - søndag den 28. februar 8.00 - 18.00",
    "Påskeferie 2027 (22. marts til og med 29. marts)","Mandag den 22. marts - mandag den 29. marts 8.00 - 18.00",
    "Kristi Himmelfartsferie (6. maj til og med 9. maj 2027","Torsdag den 6. maj - søndag den 9. maj 8.00 - 18.00",
    "Pinseferie 2027 (15. maj - 17. maj 2027)","Lørdag den 15. maj - søndag den 17. maj 8.00 - 18.00",
    "Sommerferie 2027 (26. juni - 8. august 2027)","Afventer"
  ];
  const panel='<div><button id="r1" aria-controls="r2">Åbningstider i ferie- og helligdage</button>'+
      '<div id="r2" class="c-accordion-panel" role="region" style="display:none;">'+rows.map(x=>'<p>'+x+'</p>').join("")+'</div></div>';
  const doc=fixtures("roskilde").replace("Den 28., 29. og 30. december er 25m bassinet optaget mellem kl. 8:00-9:00. Åbningstider i ferie- og helligdage ","</p>"+panel+"<p>");
  const parsed=route.parse(doc,fresh,id);
  assert.throws(()=>route.parse(doc.replace("Fredag den 1. januar 2027 Lukket","Fredag den 1. januar 2027 8.00-18.00"),fresh,id),/holiday accordion/u);
  assert.throws(()=>route.parse(doc.replace('id="r2" class=', 'id="r2" hidden class='),fresh,id),/holiday accordion/u);
  assert.throws(()=>route.parse(doc.replace("Afventer","08.00–18.00"),fresh,id),/holiday accordion/u);
  Object.assign(s,{hours:parsed.hours,exceptions:parsed.exceptions,sources:{...s.sources,hours:fresh}});
  s.schedules=[parsed.laneSchedule];route.applyDetails(f,s,parsed);
  assert.equal(s.sources.hoursSupplement,undefined);
  assert.ok(route.matches(f,s));
  assert.deepEqual(h(s,"Offentlig svømning","2027-01-01"),[]);
  assert.deepEqual(h(s,"Offentlig svømning","2027-01-02"),[span(480,1050)]);
  assert.deepEqual(h(s,"Ferieåbningstider – offentlig svømning","2027-02-22"),[span(480,1050)]);
  assert.equal(h(s,"Ferieåbningstider – offentlig svømning","2027-03-10"),null);
  assert.equal(h(s,"Ferieåbningstider – offentlig svømning","2027-06-26"),null);
  assert.equal(isCatalogue({version:1,generatedAt:fresh.checkedAt,directories:[],facilities:[f]}),true);
});
