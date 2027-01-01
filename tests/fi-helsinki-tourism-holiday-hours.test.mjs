import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {winterSaunaReviews} from "../scripts/fi-more-reviewed-sauna-hours.mjs";
import {helsinkiTourismHolidayRoute,applyHelsinkiTourismHolidayHours} from "../scripts/fi-helsinki-tourism-holiday-hours.mjs";
import {nordicRoute} from "../scripts/nordic-routes.mjs";

const at="2027-01-01T10:00:00Z",later="2027-01-07T10:00:00Z";
const bytes=Buffer.from("Synthetic dated Helsinki tourism schedule; no original document.");
const digest=createHash("sha256").update(bytes).digest("hex");
const page="<html><head><title>Test sauna</title></head><body><main>Public sauna opening</main></body></html>";
const specs=[
  ["fi-uusi-sauna-helsinki",{"2027-01-01":[960,1320],"2027-01-06":[1020,1440]}],
  ["fi-sauna-hermanni-helsinki",{"2027-01-06":[900,1200]}],
  ["fi-usva-spa-helsinki",{"2027-01-01":[720,1080],"2027-01-06":[720,1080]}],
];
function context(id){
  const review=[...saunaReviews,...winterSaunaReviews].find(r=>r.id===id);
  const original=saunaHours({...review,proof:saunaDocument(page).digest});
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];
  const source={url:review.url,checkedAt:"2026-12-31T22:16:36.004Z"};
  const originalProgramme=original.parse(page,source,id);
  if(id==="fi-usva-spa-helsinki")for(const from of ["2027-01-01","2027-01-06"])originalProgramme.exceptions.push({from,to:from,kind:"entry",unconfirmed:true});
  Object.assign(s,{hours:originalProgramme.hours,exceptions:originalProgramme.exceptions,sources:{...s.sources,hours:source}});
  // These are the exact reviewed production main-source identities.
  delete s.sources.hoursSupplement;delete s.sources.hoursExceptions;
  return {f,s,source,route:t=>helsinkiTourismHolidayRoute(original,new Date(t),digest)};
}
const wrap=f=>({market:"fi",facilities:[f]});

for(const [id,days] of specs)test(id+" verifies the explicitly dated sauna-only schedule while retaining unknown entry and current venue restrictions",()=>{
  const {f,s,source,route}=context(id),r=route(at);
  assert.ok(r.matches(f,s));
  const result=r.parse(page,{...source,checkedAt:at},id,bytes);
  assert.ok(r.ownsPrevious(s,result,new Date(at)));
  Object.assign(s,{hours:result.hours,exceptions:result.exceptions,sources:{...s.sources,hours:{...source,checkedAt:at}}});
  r.applyDetails(f,s,result);
  for(const [date,[start,end]] of Object.entries(days)){
    assert.deepEqual(hoursFor(s,s.hours[0],date),[{start,end}]);assert.equal(hoursFor(s,s.hours[1],date),null);
  }
  assert.equal(s.hours[0].facilityOnly,true);
  assert.ok(r.ownsPrevious(s,result,new Date(at)));
  assert.equal(s.sources.hoursExceptions.url,"https://www.myhelsinki.fi/wp-content/uploads/2026/12/Joulun_aukioloajat_2026-2027-2.pdf#page=2");
  const next=route(later),p=next.parse(page,{...source,checkedAt:later},id);
  assert.ok(next.ownsPrevious(s,p,new Date(later)));
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:{...source,checkedAt:later}}});
  next.applyDetails(f,s,p);assert.equal(s.sources.hoursExceptions,undefined);
});

test("Helsinki tourism frozen proof preserves existing admissions and only applies once to exact current identity",()=>{
  for(const [id] of specs){
    const {f,s,source,route}=context(id),before=structuredClone(s);
    assert.equal(applyHelsinkiTourismHolidayHours(wrap(f),at),true);
    assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.hours,before.hours);
    assert.deepEqual(s.sources.hours,source);
    assert.equal(applyHelsinkiTourismHolidayHours(wrap(f),at),false);
    assert.equal(applyHelsinkiTourismHolidayHours(wrap(context(id).f),later),false);
    const actual=nordicRoute("fi",f,new Date(at),false);
    assert.equal(typeof actual.finnish.readPages,"function");
    const fresh=context(id),r=route(at);
    assert.throws(()=>r.parse(page,{...source,checkedAt:at},id,Buffer.from("different")));
    fresh.s.sources.hoursExceptions={url:"https://example.com/independent",checkedAt:at};
    assert.equal(r.ownsPrevious(fresh.s,r.parse(page,{...source,checkedAt:at},id,bytes),new Date(at)),false);
    fresh.f.sections[0].address="another place";
    assert.equal(applyHelsinkiTourismHolidayHours(wrap(fresh.f),at),false);
  }
});
