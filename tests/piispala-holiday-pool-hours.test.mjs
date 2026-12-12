import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {piispalaHolidayPool as p} from "../scripts/piispala-holiday-pool-hours.mjs";
const now=new Date("2026-12-11T04:20:00Z");
const source={url:p.url,checkedAt:now.toISOString()};
const etag='"a3ca86-661131fcc0080"';
const pdf="/sites/default/files/tiedostot/Kannonkoskiset/Kannonkoskinen%206%202026.pdf";
const issue=`<title>KANNONKOSKINEN 6/2026 | Kannonkosken kunta</title>
<main><span class="file--application-pdf"><a href="${pdf}">Kannonkoskinen 6/2026</a></span></main>`;
const fixture=`<!doctype html><link rel="canonical" href="${p.url}"><main id="main"><h1>Piispala-info</h1>
<table><tr><td><img src="pic"><p></p><h5>Uimahalli</h5>
<p>Vkoon 51 (20.12. saakka)<br>Ti 11.30–13.00 sekä 16.30–20<br>To 16.30–20<br>La 10–16</p>
<p>Uimahallin aukioloajat loppuvuodelle ja vuoden vaihteeseen:<br>Vko 52 (21.12.–27.12.)<br>ti 22.12. klo 16.30–20.00, revontuliuinti klo 19.15–20<br>la 26.12. klo 10.00–16.00, revontuliuinti klo 15.30–16<br>
Vko 53 (28.12.–3.1.2027)<br>ti 29.12. klo 14.00–20.00, revontuliuinti klo 19.15–20<br>la 2.1. klo 10.00–16.00, revontuliuinti klo 15.30–16<br>
Vko 1 (4.–10.1.2027)<br>ti 5.1. klo 14.00–20.00<br>to 7.1. klo 14.00–20.00<br>la 9.1. klo 10.00–16.00<br>Uimahallissamme on vuosittainen huoltotauko 11.–15.1.,<br>jolloin uimahalli on kokonaan suljettu.</p>
<p>Voit ostaa kertakäyttöisen pefletin vastaanotostamme hintaan 0,50€/kpl.</p><h5>Keilahalli</h5><p>Avoinna vastaanoton aukioloaikojen mukaisesti.</p></td></tr></table></main>`;
const get=html=>p.parse(html,source,p.id,etag);
const span=(s,d,i=0)=>hoursFor(s,s.hours[i],d)?.map(({start,end})=>[start,end]);
test("Piispala's dated swim windows incl. vko 51 are not known last entry, regular hours or available lanes",()=>{
  const s=get(fixture);
  assert.deepEqual(span(s,"2026-12-15"),[[690,780],[990,1200]]);
  assert.deepEqual(span(s,"2026-12-17"),[[990,1200]]);
  assert.deepEqual(span(s,"2026-12-19"),[[600,960]]);
  for(const [date,start,end] of [["2026-12-22",990,1200],["2026-12-26",600,960],["2026-12-29",840,1200],["2027-01-02",600,960],
    ["2027-01-05",840,1200],["2027-01-07",840,1200],["2027-01-09",600,960]]) {
    assert.deepEqual(span(s,date),[[start,end]]);
    assert.equal(span(s,date,1),undefined);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date,minute:start,duration:30}),[]);
  }
  for(const d of ["2026-12-12","2026-12-24","2026-12-27","2026-12-31","2027-01-01","2027-01-10","2027-01-16"]) {
    assert.equal(span(s,d),undefined);
    assert.equal(span(s,d,1),undefined);
  }
  for(const d of ["2027-01-11","2027-01-15"]) for(const i of [0,1]) assert.deepEqual(span(s,d,i),[]);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours[0].poolLength,undefined);
});
test("Piispala requires a current official issue attachment and the exact strong 304 validator",async()=>{
  const req=(h=issue,status=304,tag=etag)=>async(url,options)=>{
    if(!String(url).endsWith(".pdf"))return new Response(h);
    assert.equal(options.headers["If-None-Match"],etag);
    assert.equal(options.redirect,"manual");
    return new Response(null,{status,headers:tag?{etag:tag}:{}});
  };
  assert.equal(await p.extra({fetchImpl:req()}),etag);
  await assert.rejects(p.extra({fetchImpl:req(issue.replace(pdf,"/other.pdf"))}),/issue attachment/);
  await assert.rejects(p.extra({fetchImpl:req(issue,304,'W/'+etag)}),/validator/);
  await assert.rejects(p.extra({fetchImpl:req(issue,200)}),/validator/);
  let redirects=0;
  await assert.rejects(p.extra({fetchImpl:async(url,options)=>{
    if(!String(url).endsWith(".pdf"))return new Response(issue);
    assert.equal(options.redirect,"manual");
    assert.ok(++redirects===1);
    return new Response(null,{status:302,headers:{location:"/other.pdf",etag}});
  }}),/validator/);
  assert.equal(redirects,1);
  await assert.rejects(p.extra({fetchImpl:async url=>{
    if(!String(url).endsWith(".pdf"))return new Response(issue);
    const substituted=new Response(null,{status:304,headers:{etag}});
    Object.defineProperty(substituted,"url",{value:"https://kannonkoski.fi/other.pdf"});
    return substituted;
  }}),/validator/);
  assert.throws(()=>p.parse(fixture,source,p.id,'W/'+etag),/edition/);
  assert.throws(()=>p.parse(fixture,{...source,checkedAt:"2027-01-15T22:00:00Z"},p.id,etag),/edition/);
});
test("Piispala rejects changed dates, competing banners and copied hidden schedules",()=>{
  assert.throws(()=>get(fixture.replace("ti 22.12. klo 16.30","ti 22.12. klo 17.30")),/operator schedule/);
  assert.throws(()=>get(fixture.replace("<p>Uimahallin aukioloajat","<p hidden>Uimahallin aukioloajat")),/operator schedule/);
  for(const x of ['<div role="alert">Uimahalli suljettu toistaiseksi.</div>',
    '<aside><p>Uimahalli on suljettu teknisen vian vuoksi.</p></aside>',
    '<aside><h3>Uimahalli 24. joulukuuta</h3><p>Avoinna klo 12–16.</p></aside>',
    '<div class="notice-banner"><h3>24. joulukuuta</h3><p>Uimahalli on avoinna klo 12–16.</p></div>',
    '<section><h2>27.12.</h2><p>Ei yleisuintia.</p></section>',
  ])assert.throws(()=>get(fixture.replace("</main>",x+"</main>")),/operational notice/);
  assert.doesNotThrow(()=>get(fixture.replace("</main>","<h3>24. joulukuuta</h3><p>Kuntosali suljettu.</p></main>")));
});
