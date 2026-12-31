import test from "node:test";
import assert from "node:assert/strict";
import { norwegianWinterEditions, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { winterDocument } from "../scripts/nordic-winter-document.mjs";

test("Sunndal Christmas notices confirm closures without extending autumn weekly public hours", () => {
  const id = "no-sunndal-svommehall";
  const spec = norwegianWinterEditions.find(row=>row.id===id);
  const page = "<html><head><title>Autumn timetable</title></head><body>Friday and weekend week 1 closed</body></html>";
  const extra = "<html><head><title>Christmas timetable</title></head><body>New Year closed</body></html>";
  const checkedAt = "2026-12-31T12:24:59.223Z";
  const route = winterNorwegianPool({...spec,proof:winterDocument(page).digest,extraProof:winterDocument(extra).digest},new Date(checkedAt));
  const source = {url:spec.url,checkedAt};
  const data = route.parse(page,source,id,extra);
  assert.deepEqual(data.hours[0].week,Array(7).fill(null));
  assert.equal(data.hours[0].validTo,"2027-01-10");
  assert.deepEqual(data.exceptions.map(x=>[x.from,x.to,x.intervals.length]),[
    ["2026-12-30","2026-12-30",2],["2026-12-31","2027-01-01",0],["2027-01-08","2027-01-10",0],
  ]);
  assert.equal(data.exceptions[0].intervals[1].restricted,true);
  assert.throws(()=>route.parse(page,source,id,extra.replace("closed","open")),/need review/);
  const prior = {url:spec.url,checkedAt:"2026-12-17T09:16:34.801Z"};
  const section = {id,name:spec.name,website:spec.url,environment:"indoor",hours:[{validTo:"2026-12-18",source:prior}],holidays:[],exceptions:[],
    sources:{hours:prior,hoursSupplement:{url:spec.previousExtraUrl,checkedAt:prior.checkedAt}}};
  const facility = {id,name:spec.name,operator:spec.operator,municipalityCode:spec.code,sections:[section]};
  assert.equal(route.matches(facility,section),true);
  section.sources.hoursSupplement.checkedAt="2026-12-19T00:00:00Z";
  assert.equal(route.matches(facility,section),false);
  section.sources.hoursSupplement.checkedAt=prior.checkedAt;
  section.hours[0].validTo="2027-01-31";
  assert.equal(route.matches(facility,section),false);

});
