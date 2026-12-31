import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import {parseLambertseterCurrent,lambertseterCurrentRoute} from "../scripts/norwegian-lambertseter-current.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";
import facility from "./fixtures/lambertseter-current-2026-12-31/facility.json" with {type:"json"};
const id=facility.id, source={url:"https://www.lsvk.no/publikumsbading-2/",checkedAt:"2026-12-31T03:54:00Z"};
const html=read(new URL("./fixtures/lambertseter-current-2026-12-31/hours.html",import.meta.url),"utf8");
test("Lambertseter public weekends continue with its exact January holiday and closed competition weekend",()=>{
  const result=parseLambertseterCurrent(html,source,id),[h]=result.hours;
  assert.equal(h.validFrom,"2026-12-31");assert.equal(h.validTo,"2027-01-31");
  assert.deepEqual(h.week[5],[{start:660,end:1020}]);assert.deepEqual(h.week[6],[{start:600,end:930}]);
  assert.deepEqual(result.exceptions,[{kind:"swim",from:"2027-01-02",to:"2027-01-03",intervals:[{start:660,end:900}]},
    {kind:"swim",from:"2027-01-16",to:"2027-01-17",intervals:[]}]);
  assert.throws(()=>parseLambertseterCurrent(html.replace("11.00-15.00","12.00-15.00"),source,id),/changed/u);
  assert.throws(()=>parseLambertseterCurrent(html.replace("16.-17. januar 2027","23.-24. januar 2027"),source,id),/changed/u);
});
test("Lambertseter January renewal is pinned to the original public venue and last-reviewed schedule",()=>{
  const f=structuredClone(facility),s=f.sections[0],now=new Date(source.checkedAt),route=lambertseterCurrentRoute(f,now);
  assert.equal(route.matches(f,s),true);assert.equal(nordicRoute("no",f,now,false).norwegian.parse,parseLambertseterCurrent);
  const updated=parseLambertseterCurrent(html,source,id);s.hours=updated.hours;s.exceptions=updated.exceptions;s.sources.hours=source;
  assert.equal(route.matches(f,s),true);s.exceptions.push({from:"2027-01-24",to:"2027-01-24",intervals:[]});assert.equal(route.matches(f,s),false);
  assert.equal(lambertseterCurrentRoute(f,new Date("2027-02-01T04:00:00Z")),undefined);
});
