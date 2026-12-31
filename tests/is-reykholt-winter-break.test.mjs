import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandPools } from "../scripts/iceland-pool-hours-registry.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const id="is-fosshotel-reykholt-spa",f=seed.facilities.find(f=>f.id===id),p=icelandPools.find(p=>p.id===id);
const now="2026-12-31T14:13:38.378Z",source={url:p.url,checkedAt:now};
const page=nordicReviewedArticles("is",f,now,true).find(x=>x.url===p.extraUrl&&x.keys.includes("visitor"));
test("Reykholt parent winter break is not a confirmed spa closure",()=>{
  const s=structuredClone(f.sections[0]);
  assert.ok(p.destination(f,s));
  assert.ok(p.owns(s,source));
  assert.ok(page);
  const wrong=structuredClone(s);wrong.sources.specialHours={url:"https://example.com/independent",checkedAt:now};
  assert.equal(p.owns(wrong,source),false);
  assert.throws(()=>p.parse("Changed",source,id,"Changed"),/Missing or ambiguous|changed/);
});
test("Live spa and hotel parent evidence makes both access and swim unconfirmed only until Jan19",{skip:process.env.IS_REYKHOLT_BREAK_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),before=structuredClone(s),html=await fetchNordicSource(p.url,{timeoutMs:7000,retries:0}),parent=await fetchNordicSource(p.extraUrl,{timeoutMs:7000,retries:0});
  assert.throws(()=>p.parse(html,source,id,"Changed"),/Missing or ambiguous|changed/);
  const result=p.parse(html,source,id,parent);
  assert.deepEqual(result.hours[0].week,before.hours[0].week);
  assert.equal(result.hours[0].facilityOnly,true);
  assert.deepEqual(result.exceptions,[...["swim","entry"].map(kind=>({from:"2026-12-31",to:"2027-01-19",kind,unconfirmed:true})),
    ...["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})))]);
  assert.deepEqual(result.specialHours,{url:p.extraUrl,checkedAt:now});
  const replay={...s,hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,specialHours:result.specialHours}};
  assert.equal(p.owns(replay,source),true);
  const later={...source,checkedAt:"2026-12-31T18:45:00Z"};
  assert.equal(p.owns(replay,later),true);
  for(const exceptions of [replay.exceptions.slice(0,2),[...replay.exceptions].reverse()]){
    assert.equal(p.owns({...replay,exceptions},later),true);
  }
  for(const exceptions of [[...replay.exceptions,{from:"2027-01-20",to:"2027-01-20",kind:"swim",unconfirmed:true}],
    replay.exceptions.map((x,i)=>i===4?{...x,intervals:[],unconfirmed:false}:x),
    replay.exceptions.map((x,i)=>i===4?replay.exceptions[5]:x)]){
    assert.equal(p.owns({...replay,exceptions},later),false);
  }
  applyNordicReviewedArticle(page,s,parent,now);
  assert.ok(s.visit.notes.some(n=>n.includes("sérstök opnun heilsulindar í vetrarhléinu er óstaðfest")));
  assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.sources.visit,before.sources.visit);
});

test("Reykholt owns exactly the preserved union from its previous successful refresh",()=>{
  const s=structuredClone(f.sections[0]);
  const old={...source,checkedAt:"2026-12-31T15:15:35.813Z"};
  s.hours[0].source=old;
  s.hours=[s.hours[0],{label:"Aðgangur háður staðfestingu",kind:"entry",week:Array(7).fill(null),validFrom:"2026-12-31",validTo:"2027-01-31",source:old,notes:[]}];
  s.sources.hours=old;s.sources.specialHours={url:p.extraUrl,checkedAt:old.checkedAt};
  const breakDates=["swim","entry"].map(kind=>({from:"2026-12-31",to:"2027-01-19",kind,unconfirmed:true}));
  const holidays=["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})));
  s.exceptions=[...breakDates,...holidays];
  const next={...source,checkedAt:"2026-12-31T19:14:00Z"};
  assert.ok(p.owns(s,next));
  s.exceptions.push({from:"2027-01-20",to:"2027-01-20",kind:"swim",unconfirmed:true});
  assert.equal(p.owns(s,next),false);
});
