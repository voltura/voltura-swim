import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { danishSpaBookableHoursRoute, spaBookableProgramme } from "../scripts/danish-spa-bookable-hours.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews, recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
const now=new Date("2026-12-31T10:35:00Z"),at="2026-12-31T23:00:00Z";
const entry=id=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
  return {f,s};
};
test("Vejlefjord guest closure and Himmerland limited entry windows do not imply walk-up availability",()=>{
  const facilities=[];
  for(const id of ["dk-vejlefjord","dk-himmerland"]){
    const {f,s}=entry(id),route=danishSpaBookableHoursRoute(f,now),source={url:route.url,checkedAt:now.toISOString()};
    assert.equal(route.matches(f,s),true);
    const programme=spaBookableProgramme(id,source);
    assert.ok(programme.hours[0].week.every(d=>d.every(i=>i.restricted)));
    if(id==="dk-vejlefjord"){
      assert.deepEqual(programme.exceptions,[{from:"2026-12-13",to:"2027-01-01",kind:"swim",intervals:[]}]);
      assert.deepEqual(programme.hours[0].week[0].map(({start,end})=>[start,end]),[[540,780],[780,1020],[1020,1260]]);
    }else{
      assert.deepEqual(programme.exceptions,[{from:"2026-12-31",to:"2026-12-31",kind:"swim",unconfirmed:true}]);
      assert.equal(programme.hours[0].week[4][0].end,1260);
      assert.equal(programme.hours[0].week[6][0].end,1140);
    }
    Object.assign(s,programme);s.sources.hours=source;
    assert.equal(route.matches(f,s),true);
    assert.equal(plannedSwimWindows(s,s.hours[0],now,{date:"2027-01-02",minute:600,duration:30}).length,0);
    const independent=structuredClone(f);independent.sections[0].exceptions.push({from:"2027-02-01",to:"2027-02-01",kind:"swim",intervals:[]});
    assert.equal(route.matches(independent,independent.sections[0]),false);
    facilities.push(f);
  }
  assert.equal(isCatalogue({...seed,facilities}),true);
});
test("Spa timetable readers fail closed on unrelated operator content",async()=>{
  const {f,s}=entry("dk-vejlefjord"),r=danishSpaBookableHoursRoute(f,now);
  await assert.rejects(r.collect({facility:f,section:s,source:{url:r.url,checkedAt:now.toISOString()},
    fetchImpl:async()=>new Response("<html><main><h1>Other opening hours</h1><p>09–22</p></main></html>",{status:200})}),/wording changed|Missing or ambiguous venue article identity/);
});
test("Spa tariffs retain age, price and package conditions; Sydthy migration remains future-only",()=>{
  for(const id of ["dk-himmerland","dk-kurbad-limfjorden","dk-skodsborg","dk-vejlefjord","dk-sydthy"]){
    const {f,s}=entry(id),r=nordicTicketReviews.get(id).find(r=>r.checkedAt.startsWith("2026-12-31T10:30:"));
    assert.ok(r,id);delete s.admission;
    if(id==="dk-sydthy"){
      assert.equal(nordicReviewedArticles("dk",f,"2026-12-31T22:59:59Z",true).some(p=>p.rules.includes(r)),false);
      assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:now.toISOString()},true),false);
      s.admission=[{...r.previous,checkedAt:at}];
      assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:at},true),true);
      assert.ok(s.admission[0].terms.some(t=>t.includes("13 år")));
    }else{
      assert.equal(recordNordicTicket(s,r,{url:r.url,checkedAt:now.toISOString()},true),true);
      if(id==="dk-himmerland"){
        assert.ok(s.admission[0].terms.some(t=>t.includes("16 år")));
        assert.ok(s.admission[0].terms.some(t=>t.includes("familiespadage")));
      }
      if(id==="dk-kurbad-limfjorden")assert.ok(s.admission[0].terms.some(t=>t.includes("Søndag familieåbent for alle aldre")));
      if(id==="dk-skodsborg")assert.ok(s.admission[0].terms.some(t=>t.includes("15 år")));
      if(id==="dk-vejlefjord")assert.ok(s.admission[0].prices.every(t=>t.includes("fra")));
    }
  }
});
