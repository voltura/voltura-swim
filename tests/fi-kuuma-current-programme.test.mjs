import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {saunaRenewals} from "../scripts/fi-winter-sauna-renewals.mjs";
import {kuumaCurrentProgramme} from "../scripts/fi-kuuma-current-programme.mjs";
const now="2026-12-31T12:00:00Z";
const doc=copy=>"<title>Public programme</title><article>"+copy+"</article>";
const main=doc("Regular sauna"),morning=doc("Morning sauna"),info=doc("Lake pool"),holiday=doc("Holiday hours");
const hash=h=>saunaDocument(h).digest;
const base=id=>{
  const review=saunaReviews.find(r=>r.id===id);
  const r=saunaHours({...review,proof:hash(main),...(review.supplement&&{supplement:{...review.supplement,proof:hash(info)}})});
  return r.parse(main,{url:r.url,checkedAt:now},id,info);
};
test("Kuuma independently verifies public water, normal morning timetable and holiday exceptions",()=>{
  const id="fi-saunaravintola-kuuma-tampere",review=saunaRenewals.find(r=>r.id===id);
  const r=kuumaCurrentProgramme({...review,proof:hash(main),supplement:{...review.supplement,proof:hash(morning)}},{info:hash(info),holiday:hash(holiday)});
  const source={url:r.url,checkedAt:now},pages={morning,info,holiday};
  const p=r.parse(main,source,id,pages);
  const rows=(i,date)=>hoursFor(p,p.hours[i],date,"fi");
  assert.ok(p.hours.filter(h=>h.kind==="swim").every(h=>h.facilityOnly===undefined));
  assert.deepEqual(rows(0,"2026-12-31"),[{start:360,end:450},{start:450,end:540},{start:540,end:630}]);
  assert.deepEqual(rows(1,"2026-12-31"),[{start:660,end:1440}]);
  assert.deepEqual(rows(0,"2027-01-01"),[]);
  assert.deepEqual(rows(1,"2027-01-01"),[{start:720,end:1260}]);
  assert.deepEqual(rows(0,"2027-01-06"),[]);
  assert.deepEqual(rows(1,"2027-01-06"),[{start:720,end:1260}]);
  assert.equal(p.hours[1].source.url,"https://www.saunaravintolakuuma.fi/info/");
  assert.ok(p.exceptions.every(e=>e.source.url.endsWith("/joulunajan-aukiolot-2026/")));
  for(const name of ["morning","info","holiday"])assert.throws(()=>r.parse(main,source,id,{...pages,[name]:doc("Changed")}));
});
test("Sinetan cold pool opens only during restricted local gender sessions after Christmas pause",()=>{
  const p=base("fi-sinetan-saunahuone-rovaniemi");
  assert.equal(p.hours[1].facilityOnly,undefined);
  assert.equal(p.hours[2].facilityOnly,undefined);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-03","fi"),[]);
  assert.deepEqual(hoursFor(p,p.hours[1],"2027-01-11","fi"),[{start:1170,end:1260,restricted:true,note:"Rovaniemellä tai lähikunnissa asuville tai työskenteleville"}]);
});
test("Aurlahden public lake water remains available only with bookable sauna session",()=>{
  const p=base("fi-aurlahden-sauna-lohja");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[0],[{start:360,end:1350,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
});
test("Lempee closes sauna and pool 15 minutes before premises, including known New Year shifts",()=>{
  const p=base("fi-lempee-sauna-lempaala");
  assert.equal(p.hours[0].facilityOnly,undefined);
  assert.deepEqual(p.hours[0].week[0],[{start:900,end:1305}]);
  assert.deepEqual(hoursFor(p,p.hours[0],"2027-01-01","fi"),[{start:900,end:1305}]);
  assert.equal(hoursFor(p,p.hours[0],"2027-01-06","fi"),null);
});
