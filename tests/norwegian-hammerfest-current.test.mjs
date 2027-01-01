import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { applyHammerfest,hammerfestVenue,hammerfestInEdition } from "../scripts/norwegian-hammerfest-pair.mjs";
import fixture from "./fixtures/hammerfest-current-2026-12-31/facilities.json" with {type:"json"};
const html=k=>read(new URL("./fixtures/hammerfest-current-2026-12-31/"+k+".html",import.meta.url),"utf8");
const at="2026-12-31T04:54:00Z";
test("Hammerfest municipal holiday programmes renew the ordinary weeks without guessing the contradictory Jan4/5 reopening",()=>{
  assert.equal(hammerfestInEdition(at),true);
  assert.equal(hammerfestInEdition("2027-02-01T04:54:00Z"),false);
  const fs=structuredClone(fixture);
  for(const f of fs){const s=f.sections[0],k=hammerfestVenue("no",f,s),prior=structuredClone(s),pages={index:html("index"),venue:html(k)};
    assert.ok(k);assert.equal(applyHammerfest(k,pages,s,at),true);
    assert.deepEqual(s.pools,prior.pools);assert.deepEqual(s.admission,prior.admission);
    assert.equal(s.hours[0].validTo,"2027-01-31");
    const h=(d,n=0)=>hoursFor(s,s.hours[n],d,"no");
    assert.deepEqual(h("2026-12-31"),[]);
    if(k==="b"){
      assert.deepEqual(h("2027-01-03"),[]);
      assert.deepEqual(h("2027-01-04"),[{start:1020,end:1260}]);
      assert.equal(h("2027-01-04",1)[1].end,1200);
    }else{
      assert.equal(h("2027-01-04"),null);assert.equal(h("2027-01-05"),null);
      assert.equal(h("2027-01-06")[0].restricted,true);
      assert.equal(h("2026-12-29")[0].start,1020);
      assert.equal(h("2026-12-29",1),null);
    }
    assert.throws(()=>applyHammerfest(k,{...pages,venue:pages.venue.replace("Juleferien 2026","Juleferien 2027")},s,"2027-01-01T04:54:00Z"),/edition changed/u);
    assert.equal(applyHammerfest(k,pages,s,"2027-01-01T04:54:00Z"),true);
    s.exceptions.push({from:"2027-01-10",to:"2027-01-10",kind:"swim",intervals:[]});
    assert.equal(applyHammerfest(k,pages,s,"2027-01-02T04:54:00Z"),false);
    s.exceptions.pop();
  }
  assert.equal(isCatalogue({version:1,generatedAt:at,directories:[],facilities:fs}),true);
});

test("Isbjørnhallen exact independent nominal temperature retains municipal hours identity",()=>{
  const f=structuredClone(fixture.find(f=>f.id==="no-isbjornhallen")),s=f.sections[0];
  const proof={url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HammerfestSLKIsbjOrnsvOmI.pdf",checkedAt:"2027-01-01T13:29:03.787Z"};
  assert.equal(hammerfestVenue("no",f,s),"i");
  Object.assign(s.pools[0],{temperatureApproximate:27,temperatureSource:proof});
  assert.equal(hammerfestVenue("no",f,s),"i");
  const pool=structuredClone(s.pools);
  assert.equal(applyHammerfest("i",{index:html("index"),venue:html("i")},s,"2027-01-01T13:47:00Z"),true);
  assert.deepEqual(s.pools,pool);
  assert.equal(hammerfestInEdition("2027-02-01T00:00:00Z"),false);
  for(const change of [p=>p[0].temperatureApproximate=28,p=>p[0].temperatureSource.url="https://other.invalid/",p=>p[0].length=50,p=>p[1].length=12.5,p=>p[0].temperatureSource.checkedAt="2026-12-31T00:00:00Z"]){
    s.pools=structuredClone(pool);change(s.pools);assert.equal(hammerfestVenue("no",f,s),undefined);
  }
  s.pools=structuredClone(pool);s.pools[0].temperatureSource.checkedAt="2027-01-02T00:00:00Z";
  assert.equal(hammerfestVenue("no",f,s),"i");
});
