import test from "node:test";
import assert from "node:assert/strict";
import {municipalSpring2027Route} from "../scripts/fi-municipal-spring-2027.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {readFileSync as read} from "node:fs";
const now="2026-12-31T12:15:00Z";
const html="<html><head><title>Reviewed municipal edition</title></head><body><main><h1>Reviewed municipal edition</h1><p>Deterministic parser test body.</p></main></body></html>";
const fixture=JSON.parse(read(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
const ids=["fi-wintterin-uimahalli","fi-tammisaaren-uimahalli"];
const get=(p,d,k)=>p.exceptions.find(e=>e.from===d&&e.kind===k);
for(const id of ids)test(id+" current spring edition preserves explicitly unknown dates and fails closed",()=>{
  const f=structuredClone(fixture.facilities.find(f=>f.id===id)),s=f.sections[0];
  const r=municipalSpring2027Route({id},now,{[id]:winterDocument(html).digest}),source={url:r.url,checkedAt:now};
  assert.ok(r.matches(f,s));
  const result=r.parse(html,source,id);
  assert.throws(()=>r.parse(html.replace("Deterministic","Changed"),source,id));
  assert.equal(get(result,"2027-01-01","swim").intervals.length,0);
  assert.equal(get(result,"2027-05-01","entry").intervals.length,0);
  if(id===ids[0]){
    assert.equal(r.through,"2027-08-09");
    assert.deepEqual(get(result,"2027-01-05","swim").intervals,[{start:360,end:1020}]);
    assert.equal(get(result,"2027-01-05","entry").unconfirmed,true);
    assert.deepEqual(get(result,"2027-06-30","swim").intervals,[{start:720,end:1020}]);
    assert.deepEqual(get(result,"2027-07-03","swim").intervals,[]);
    assert.deepEqual(get(result,"2027-08-09","swim").intervals,[]);
  }else{
    assert.equal(r.through,"2027-06-18");
    assert.equal(get(result,"2027-03-26","swim").unconfirmed,true);
    assert.deepEqual(get(result,"2027-03-27","swim").intervals,[{start:660,end:1065}]);
    assert.deepEqual(get(result,"2027-05-06","entry").intervals,[{start:660,end:1020}]);
    assert.deepEqual(get(result,"2027-06-05","swim").intervals,[]);
  }
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source}});
  assert.equal(r.ownsPrevious(s,r.parse(html,source,id),now),true);
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  s.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(r.ownsPrevious(s,result,now),false);
});
test("Pori municipal holiday page supplies distinct public periods for the two named halls",()=>{
  const extra=html.replace("Deterministic parser","Municipal holiday parser");
  const cases=[
    ["fi-porin-keskustan-uimahalli","2027-06-03",[{start:600,end:990}],[{start:600,end:990}]],
    ["fi-meri-porin-uimahalli","2027-04-29",[{start:360,end:810}],[]],
  ];
  for(const [id,through,endYear,epiphany] of cases){
    const f=structuredClone(fixture.facilities.find(f=>f.id===id)),s=f.sections[0];
    const r=municipalSpring2027Route({id},now,{[id]:winterDocument(html).digest,extra:winterDocument(extra).digest}),source={url:r.url,checkedAt:now};
    assert.ok(r.matches(f,s));
    assert.equal(r.through,through);
    const result=r.parse(html,source,id,extra);
    assert.deepEqual(get(result,"2026-12-31","swim").intervals,endYear);
    assert.deepEqual(get(result,"2027-01-06","swim").intervals,epiphany);
    assert.equal(get(result,"2027-03-26","entry").unconfirmed,true);
    assert.throws(()=>r.parse(html,source,id));
    assert.throws(()=>r.parse(html,source,id,extra.replace("Municipal","Unreviewed")));
    Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
    assert.equal(r.ownsPrevious(s,r.parse(html,source,id,extra),now),true);
    assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
  }
});
import {finnishYearEndEditions,finnishYearEndPool} from "../scripts/finnish-year-end-hours.mjs";
test("Virkku named autumn-to-April swim programme does not promote admission or holiday guesses",()=>{
  const id="fi-virkistysuimala-virkku";
  const extra=html.replace("Deterministic parser","Virkku pool detail test");
  const spec=finnishYearEndEditions.find(x=>x.id===id);
  const r=finnishYearEndPool({...spec,proof:winterDocument(html).digest,extraProof:winterDocument(extra).digest});
  const source={url:r.url,checkedAt:now},result=r.parse(html,source,id,extra);
  assert.equal(r.through,"2027-04-30");
  assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(get(result,"2027-04-30","swim").unconfirmed,true);
  assert.equal(get(result,"2027-04-30","entry").unconfirmed,true);
  assert.equal(get(result,"2027-01-06","swim").intervals.length,0);
  assert.throws(()=>r.parse(html,source,id));
});
test("Porvoo publishes exact spring holidays and summer closure, not unverified late-summer recurrence",()=>{
  const id="fi-porvoon-uimahalli",extra=html.replace("Deterministic parser","Porvoo holiday parser");
  const f=structuredClone(fixture.facilities.find(f=>f.id===id)),s=f.sections[0];
  const r=municipalSpring2027Route({id},now,{[id]:winterDocument(html).digest,extra:winterDocument(extra).digest}),source={url:r.url,checkedAt:now};
  assert.ok(r.matches(f,s));
  const result=r.parse(html,source,id,extra);
  assert.equal(r.through,"2027-08-02");
  assert.deepEqual(get(result,"2027-03-26","swim").intervals,[]);
  assert.deepEqual(get(result,"2027-03-27","swim").intervals,[{start:630,end:1060}]);
  assert.deepEqual(get(result,"2027-05-05","swim").intervals,[]);
  assert.equal(get(result,"2027-05-06","entry").unconfirmed,true);
  assert.deepEqual(get(result,"2027-06-28","swim").intervals,[]);
  assert.deepEqual(get(result,"2027-08-01","swim").intervals,[]);
  assert.deepEqual(get(result,"2027-08-02","entry").intervals,[]);
  assert.ok(result.hours.find(h=>h.kind==="entry").week.every(d=>d===null));
  assert.throws(()=>r.parse(html,source,id));
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
  assert.equal(r.ownsPrevious(s,r.parse(html,source,id,extra),now),true);
  assert.equal(isCatalogue({version:1,generatedAt:now,directories:[],facilities:[f]}),true);
});
test("Porvoo exact legacy gate rows are superseded and cannot return from December seed",async()=>{
  const {finnishPreviousProgramme}=await import("../scripts/finnish-year-end-hours.mjs");
  const {applyDecemberReview}=await import("../scripts/fi-december-review.mjs");
  const id="fi-porvoon-uimahalli",f=structuredClone(fixture.facilities.find(f=>f.id===id)),s=f.sections[0];
  const extra=html.replace("Deterministic parser","Municipal holiday parser");
  const r=municipalSpring2027Route({id},now,{[id]:winterDocument(html).digest,extra:winterDocument(extra).digest}),source={url:r.url,checkedAt:now};
  const result=r.parse(html,source,id,extra);
  const known=[{from:"2026-12-31",to:"2026-12-31",kind:"entry",intervals:[{start:375,end:900}]},{from:"2027-01-06",to:"2027-01-06",kind:"entry",intervals:[{start:630,end:1020}]}];
  const legacy={...result,exceptions:[...result.exceptions.filter(e=>!(e.kind==="entry"&&known.some(k=>k.from===e.from))),...known]};
  Object.assign(s,legacy,{sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
  assert.equal(finnishPreviousProgramme(s),"0732c749d7a8f56f6bb00a9677194fd69d7ea46f25ecb06008b5647fe9b8081d");
  assert.equal(r.ownsPrevious(s,result,new Date(now)),true);
  const bad=structuredClone(s);
  bad.exceptions.at(-1).intervals[0].end=1019;
  assert.equal(r.ownsPrevious(bad,result,new Date(now)),false);
  Object.assign(s,result,{sources:{...s.sources,hours:source,hoursSupplement:result.hoursSupplement}});
  const candidate={...fixture,facilities:[f]};
  applyDecemberReview(candidate,fixture,now);
  assert.equal(get(s,"2026-12-31","entry").unconfirmed,true);
  assert.equal(get(s,"2027-01-06","entry").unconfirmed,true);
});
