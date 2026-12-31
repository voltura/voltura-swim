import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { parseJessheimCurrent,jessheimCurrentRoute } from "../scripts/norwegian-jessheim-current.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import facility from "./fixtures/jessheim-current-2026-12-31/facility.json" with {type:"json"};
const id=facility.id, source={url:"https://www.jessheimbadet.no/apningstider/",checkedAt:"2026-12-31T03:47:00Z"};
const fixture=name=>read(new URL("./fixtures/jessheim-current-2026-12-31/"+name+".html",import.meta.url),"utf8");
const parse=(a=fixture("hours"),b=fixture("event"))=>parseJessheimCurrent(a,source,id,b);

test("Jessheimbadet uses the linked Christmas in-water programme, not the later building closing",()=>{
  const result=parse(), dates=Object.fromEntries(result.exceptions.map(ex=>[ex.from,ex.intervals]));
  assert.equal(dates["2026-12-31"][0].end,990);
  assert.equal(dates["2026-12-31"][0].note,"2 baner ledig til mosjonssvømming i juleferien.");
  assert.deepEqual(dates["2027-01-01"],[]);assert.equal(dates["2027-01-02"][0].end,990);assert.equal(dates["2027-01-03"][0].end,990);
  assert.deepEqual(result.hours[0].week,facility.sections[0].hours[0].week);
  assert.equal(result.hoursSupplement.url,"https://www.jessheimbadet.no/arrangementer/juleferien/");
  assert.throws(()=>parse(fixture("hours").replace("/arrangementer/juleferien/","/other/")),/changed/u);
  assert.throws(()=>parse(undefined,fixture("event").replace("09-16.30","09-17.00")),/changed/u);
  assert.throws(()=>parse(undefined,""),/changed|document|Missing HTTPS venue article/u);
});
test("Jessheimbadet preserves independent holiday data or changed identity",()=>{
  const f=structuredClone(facility),s=f.sections[0],now=new Date(source.checkedAt),route=jessheimCurrentRoute(f,now);
  assert.equal(route.matches(f,s),true);assert.equal(nordicRoute("no",f,now,false).norwegian.parse,parseJessheimCurrent);
  const result=parse();s.hours=result.hours;s.exceptions=result.exceptions;s.sources.hours=source;s.sources.hoursSupplement=result.hoursSupplement;
  assert.equal(route.matches(f,s),true);
  s.exceptions[0].intervals=[];assert.equal(route.matches(f,s),false);
  s.address="other";assert.equal(route.matches(f,s),false);
});
