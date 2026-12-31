import test from "node:test";
import assert from "node:assert/strict";
import { piispalaHolidayPool as p } from "../scripts/piispala-holiday-pool-hours.mjs";
import { hoursFor } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import fixture from "./fixtures/fi-piispala-current-2026-12-31/facility.json" with {type:"json"};
const now=new Date("2026-12-31T05:30:00Z"),source={url:p.url,checkedAt:now.toISOString()},etag='"a3ca86-661131fcc0080"';
const html=`<!doctype html><link rel="canonical" href="${p.url}"><main id="main"><h1>Piispala-info</h1>
<table><tr><td><h5>Uimahalli</h5><p>Uimahallin aukioloajat loppuvuodelle ja vuoden vaihteeseen:<br>
Vko 53 (28.12.–3.1.2027)<br>ti 29.12. klo 14.00–20.00, revontuliuinti klo 19.15–20<br>la 2.1. klo 10.00–16.00, revontuliuinti klo 15.30–16<br>
Vko 1 (4.–10.1.2027)<br>ti 5.1. klo 14.00–20.00<br>to 7.1. klo 14.00–20.00<br>la 9.1. klo 10.00–16.00<br>
Uimahallissamme on vuosittainen huoltotauko 11.–15.1.,<br>jolloin uimahalli on kokonaan suljettu.</p>
<p>Voit ostaa kertakäyttöisen pefletin vastaanotostamme hintaan 0,50€/kpl.</p><h5>Keilahalli</h5><p>Avoinna vastaanoton aukioloaikojen mukaisesti.</p></td></tr></table></main>`;
test("Piispala renews only current explicitly listed swim windows and maintenance period",()=>{
  const f=structuredClone(fixture),s=f.sections[0],r=p.parse(html,source,p.id,etag);
  assert.equal(p.ownsPrevious(s,r,now),true);
  const changed=structuredClone(s);
  changed.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(p.ownsPrevious(changed,r,now),false);
  assert.equal(r.hours[0].validFrom,"2026-12-31");
  assert.ok(r.exceptions.every(e=>e.from>="2026-12-31"));
  Object.assign(s,{hours:r.hours,exceptions:r.exceptions,sources:{...s.sources,hours:source,hoursSupplement:r.hoursSupplement}});
  assert.equal(isCatalogue({version:1,generatedAt:source.checkedAt,directories:[],facilities:[f]}),true);
  assert.equal(p.ownsPrevious(s,p.parse(html,source,p.id,etag),now),true);
  const w=(d,i=0)=>hoursFor(s,s.hours[i],d,"fi")?.map(({start,end})=>[start,end]);
  assert.equal(w("2026-12-31"),undefined);assert.equal(w("2027-01-01"),undefined);
  assert.deepEqual(w("2027-01-02"),[[600,960]]);
  assert.equal(w("2027-01-02",1),undefined);
  assert.deepEqual(w("2027-01-07"),[[840,1200]]);
  for(const d of ["2027-01-11","2027-01-15"])for(const i of [0,1])assert.deepEqual(w(d,i),[]);
  assert.equal(w("2027-01-16"),undefined);
  assert.throws(()=>p.parse(html.replace("11.–15.1.","11.–16.1."),source,p.id,etag),/scoped operator schedule/);
  assert.throws(()=>p.parse(html.replace("</main>","<aside><p>Uimahalli on suljettu toistaiseksi.</p></aside></main>"),source,p.id,etag),/operational notice/);
  assert.throws(()=>p.parse(html,source,p.id,"bad"),/edition/);
});
