import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {danishSpaBookableHoursRoute,spaBookableProgramme} from "../scripts/danish-spa-bookable-hours.mjs";

test("Sofiebadet ordinary opening hours do not establish ticket availability or mix women-only hours",async()=>{
  const f=structuredClone(denmark.facilities.find(f=>f.id==="dk-sofiebadet")),s=f.sections[0];
  const now=new Date("2026-12-31T11:00:00Z"),route=danishSpaBookableHoursRoute(f,now);
  s.hours=[];s.exceptions=[];s.sources.hours={url:s.website,checkedAt:""};
  const source={url:route.url,checkedAt:now.toISOString()},p=spaBookableProgramme(s.id,source);
  assert.equal(route.matches(f,s),true);
  assert.equal(p.hours[0].facilityOnly,true);
  assert.ok(p.hours[0].week.every(day=>day.every(span=>span.restricted)));
  assert.deepEqual(p.hours[0].week[3].map(({start,end})=>[start,end]),[[660,960],[960,1200]]);
  assert.match(p.hours[0].week[3][1].note,/Kun kvinder/);
  assert.deepEqual(p.exceptions,[{kind:"swim",from:"2026-12-31",to:"2027-01-01",unconfirmed:true}]);
  Object.assign(s,p);s.sources.hours=source;
  assert.equal(route.matches(f,s),true);
  s.hours[0].week[3][1].note="Alle";
  assert.equal(route.matches(f,s),false);
  Object.assign(s,spaBookableProgramme(s.id,source));
  s.closure={text:"Unknown current closure",url:"https://example.org"};
  assert.equal(route.matches(f,s),false);
});
