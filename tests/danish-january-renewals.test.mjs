import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { danishJanuaryRenewalRoute,parseDanishJanuaryRenewal } from "../scripts/danish-january-renewals.mjs";
import facilities from "./fixtures/danish-january-renewals-2026-12-31/facilities.json" with {type:"json"};
const fixtures=f=>read(new URL("./fixtures/danish-january-renewals-2026-12-31/"+f+".html",import.meta.url),"utf8");
const now=new Date("2026-12-31T05:35:00Z");
const h=(s,label,date)=>hoursFor(s,s.hours.find(g=>g.label===label),date,"dk");
const span=(start,end)=>({start,end});
const cases=[
  ["dk-svoemmecenter-nordvest","nordvest",s=>{
    assert.deepEqual(h(s,"Juleferiens åbningstider – hele svømmehallen","2026-12-31"),[span(420,600)]);
    assert.deepEqual(h(s,"Juleferiens åbningstider – hele svømmehallen","2027-01-02"),[span(480,720),span(780,960)]);
    assert.equal(h(s,"Det store og det lille bassin","2027-01-02"),null);
    assert.deepEqual(h(s,"Det store og det lille bassin","2027-01-04")[0],span(360,480));
    assert.equal(h(s,"Det store og det lille bassin","2027-01-04")[1].restricted,true);
    assert.deepEqual(h(s,"Varmtvandsbassinet","2027-01-01"),[]);
  }],
  ["dk-gribskov-svoemmehal","gribskov",s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-02"),[span(540,870)]);
    assert.deepEqual(h(s,"Sidste indgang","2027-01-02"),[span(540,840)]);
    assert.equal(h(s,"Offentlig svømning","2027-01-04"),null);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-05"),[span(330,1230)]);
  }],
  ["dk-roenne-svoemmehal","roenne",s=>{
    assert.deepEqual(h(s,"Morgensvømning","2027-01-02"),[span(480,600)]);
    assert.deepEqual(h(s,"Familie / svømning og leg","2027-01-04"),[span(540,885)]);
    assert.deepEqual(h(s,"Pensionistsvømning","2027-01-04"),[]);
    assert.deepEqual(h(s,"Morgensvømning","2027-01-09"),[span(480,600)]);
    assert.equal(h(s,"Pensionistsvømning","2027-01-05")[0].restricted,true);
    assert.deepEqual(h(s,"Motionssvømning","2027-01-05"),[span(1200,1245)]);
  }],
  ["dk-vaerloese-svoemmehal","vaerloese",s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-02"),[span(540,900)]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-04"),[span(420,1200)]);
    assert.equal(h(s,"Sidste indgang","2027-01-04"),null);
  }],
  ["dk-gudskov-svoemmehal-fyzfit","gudskov",s=>{
    assert.equal(h(s,"Motionssvømning","2026-12-31"),null);
    assert.equal(h(s,"Motionssvømning","2027-01-02"),null);
    assert.deepEqual(h(s,"Motionssvømning","2027-01-04"),[span(600,900)]);
    assert.deepEqual(h(s,"Motionssvømning","2027-01-09"),[span(480,660)]);
    assert.deepEqual(h(s,"Leg med børn","2027-01-09"),[span(660,780)]);
  }],
  ["dk-svoemmestadion-danmark","esbjerg",s=>{
    assert.deepEqual(h(s,"Offentlig svømning","2026-12-31"),[span(360,760)]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-01"),[span(660,1060)]);
    assert.deepEqual(h(s,"Offentlig svømning","2027-01-04"),[span(360,1240)]);
  }]
];
for(const [id,file,check] of cases)test(id+": reviewed January schedule preserves exact venue, source edition and independently reviewed facts",()=>{
  const f=structuredClone(facilities.find(f=>f.id===id)),s=f.sections[0];
  const r=danishJanuaryRenewalRoute(f,now),source={url:r.url,checkedAt:now.toISOString()},html=fixtures(file);
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.parse,parseDanishJanuaryRenewal);
  assert.equal(r.matches({...f,municipalityCode:"999"},s),false);
  assert.throws(()=>r.parse(html.replace("</main>","<p>Closed today</p></main>"),source,id),/needs review/u);
  if(html.includes("<td>")) {
    // Change the tabular witness, not visible article text; a moved empty
    // cell can shift a time to another weekday even when text is unchanged.
    assert.throws(()=>r.parse(html.replace("<td>","<td colspan=\"2\">"),source,id),/changed official programme/u);
  }
  assert.throws(()=>r.parse(html,{...source,checkedAt:"2027-02-01T04:00:00Z"},id),/needs review/u);
  const old=structuredClone(s);
  s.exceptions.push({from:"2027-01-04",to:"2027-01-04",intervals:[]});
  assert.equal(r.matches(f,s),false);
  s.exceptions=old.exceptions;
  const parsed=r.parse(html,source,id);
  Object.assign(s,{hours:parsed.hours,exceptions:parsed.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(r.matches(f,s),true);
  assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);
  check(s);
  assert.ok(s.hours.every(g=>h(s,g.label,"2027-02-01")===null));
});
