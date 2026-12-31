import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { hoursFor } from "../src/availability.ts";
import { maglegaardSchoolRoute,parseMaglegaardSchoolHours } from "../scripts/danish-maglegaard-school-hours.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import fixture from "./fixtures/maglegaard-current-2026-12-31/facility.json" with {type:"json"};
const f=structuredClone(fixture),s=f.sections[0],now=new Date("2026-12-31T04:45:00Z");
const r=maglegaardSchoolRoute(f,now),source={url:r.url,checkedAt:now.toISOString()};
const pool=read(new URL("./fixtures/maglegaard-current-2026-12-31/pool.html",import.meta.url),"utf8"),
  closure=read(new URL("./fixtures/maglegaard-current-2026-12-31/closures.html",import.meta.url),"utf8");
test("Maglegårdsbadet renews member morning swims with the full published school closure calendar",()=>{
  assert.equal(r.matches(f,s),true);
  assert.equal(nordicRoute("dk",f,now,false).danish.url,r.url);
  const p=parseMaglegaardSchoolHours(pool,source,f.id,closure);
  const copy=structuredClone(f),section=copy.sections[0];
  Object.assign(section,{hours:p.hours,exceptions:p.exceptions,sources:{...section.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  r.applyDetails(copy,section,p);
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[copy]}),true);
  assert.equal(section.memberSwimming,true);
  assert.equal(r.matches(copy,section),true);
  const h=d=>hoursFor(section,section.hours[0],d,"dk");
  assert.deepEqual(h("2026-12-31"),[]);
  assert.deepEqual(h("2027-01-04"),[{start:390,end:470}]);
  assert.deepEqual(h("2027-02-22"),[]);
  assert.deepEqual(h("2027-03-29"),[]);
  assert.deepEqual(h("2027-05-06"),[]);
  assert.deepEqual(h("2027-05-17"),[]);
  assert.deepEqual(h("2027-06-25"),[{start:390,end:470}]);
  assert.deepEqual(h("2027-08-08"),[]);
  assert.equal(h("2027-08-09"),null);
  assert.ok(section.visit.notes.some(n=>n.includes("Operatøren angiver en 1 m-vippe")));
  assert.deepEqual(section.amenities,s.amenities);
  for(const [a,b] of [[pool,closure.replace("28. februar","27. februar")],[pool.replace("06.30-07.50","06.30-08.00"),closure],[pool,closure+'<aside role="alert">Lukket</aside>']]) {
    assert.throws(()=>parseMaglegaardSchoolHours(a,source,f.id,b),/needs review/u);
  }
  section.exceptions.push({from:"2027-01-04",to:"2027-01-04",kind:"swim",intervals:[]});assert.equal(r.matches(copy,section),false);
});

test("the operator's exact expired lane-booking alert is accepted; a changed alert is not",()=>{
  const alert='<aside role="alert">Læs her om evt. daglige driftsstop på diverse bassiner/faciliteterDen 28., 29. og 30. december er 25m bassinet optaget mellem kl. 8:00-9:00.</aside>';
  const add=html=>html.replace("</body>",alert+"</body>");
  const live=add(pool),holiday=add(closure);
  assert.notEqual(live,pool);
  assert.deepEqual(parseMaglegaardSchoolHours(live,source,f.id,holiday),parseMaglegaardSchoolHours(pool,source,f.id,closure));
  assert.throws(()=>parseMaglegaardSchoolHours(live.replace("30. december","31. december"),source,f.id,holiday),/needs review/u);
});

test("removal of only the expired December lane notice preserves exact school hours",()=>{
  const prefix="Den 28., 29. og 30. december er 25m bassinet optaget mellem kl. 8:00-9:00. ";
  const current=pool.replace(prefix,""),holiday=closure.replace(prefix,"");
  assert.notEqual(current,pool);assert.notEqual(holiday,closure);
  assert.deepEqual(parseMaglegaardSchoolHours(current,source,f.id,holiday),parseMaglegaardSchoolHours(pool,source,f.id,closure));
  assert.throws(()=>parseMaglegaardSchoolHours(current.replace("06.30-07.50","06.30-08.00"),source,f.id,holiday),/needs review/u);
  assert.throws(()=>parseMaglegaardSchoolHours(current,source,f.id,holiday.replace("28. februar","27. februar")),/needs review/u);
  assert.throws(()=>parseMaglegaardSchoolHours(current,source,f.id,holiday+'<aside role="alert">Lukket</aside>'),/needs review/u);
});
