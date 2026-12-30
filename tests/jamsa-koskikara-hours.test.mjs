import assert from "node:assert/strict";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {jamsaKoskikaraPool as p} from "../scripts/jamsa-koskikara-pool-hours.mjs";

const now=new Date("2026-12-11T03:30:00Z");
const source={url:p.url,checkedAt:now.toISOString()};
const fixture=`<!doctype html><link rel="canonical" href="${p.url}"><main><h1>Uimahalli Koskikara</h1>
<article class="rs-read-content"><div class="layout-textblock__text">
<p><strong>Lipunmyynti</strong></p><p>Uintiaika päättyy yhden (1h) tunnin päästä lipunmyynnin päättymisestä.<br>
Puolentoista (1,5h) tunnin päästä lipunmyynnin päättymisestä tulee olla uimahallin tiloista poistuneena.</p>
<p>Sovellusmaksut tehdään aina uimahallin kassalla; niitä ei voi tehdä etukäteen.</p>
<p><strong>Uimahallin lipunmyynnin aukioloajat:</strong></p><p>maanantaisin suljettu</p>
<p>tiistaisin ja perjantaisin klo 6.30 – 19.30<br>keskiviikkoisin ja torstaisin klo 13.30 – 19.30<br>lauantaisin ja sunnuntaisin klo 12 – 16.30</p>
<p><strong>Poikkeavat aikataulut 2026:</strong></p><p>Jouluaatto TO 24.12. SULJETTU<br>Joulupäivä PE 25.12. SULJETTU<br>Tapaninpäivä LA 26.12. klo 12 – 16.30<br>Uudenvuodenaatto TO 31.12. klo 12 – 16.30</p>
<p><strong>Poikkeavia aikatauluja vuonna 2027:</strong><br>Uudenvuodenpäivä PE 1.1. SULJETTU<br>Loppiainen ke 6.1. klo 12 – 16.30</p></div></article>
<section class="related"><p>Vanha tiedote 24.12.: Uimahalli suljettu toistaiseksi.</p></section></main>`;
const get=html=>p.parse(html,source,p.id);
const span=(s,d,i=0)=>hoursFor(s,s.hours[i],d)?.map(({start,end})=>[start,end]);
test("Koskikara preserves differences between water finish without treating ticket sales as last entry",()=>{
  const s=get(fixture);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours[0].poolLength,undefined);
  assert.equal(s.hours[0].poolName,undefined);
  assert.deepEqual(span(s,"2026-12-14"),[]);
  assert.deepEqual(span(s,"2026-12-15"),[[390,1230]]);
  assert.equal(span(s,"2026-12-15",1),undefined);
  assert.deepEqual(span(s,"2026-12-16"),[[810,1230]]);
  assert.deepEqual(span(s,"2026-12-19"),[[720,1050]]);
  assert.equal(span(s,"2026-12-19",1),undefined);
  assert.match(s.hours[0].notes.join(" "),/ti ja pe klo 6.30–19.30.*la ja su klo 12–16.30/);
  const plan=minute=>plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-19",minute,duration:25});
  assert.deepEqual(plan(980),[]);
  assert.deepEqual(plan(990),[]);
});
test("Koskikara tracks dated Christmas and Epiphany ticket times without borrowing an old edition",()=>{
  const s=get(fixture);
  for(const d of ["2026-12-24","2026-12-25","2027-01-01"])for(const i of [0,1]) assert.deepEqual(span(s,d,i),[]);
  for(const d of ["2026-12-26","2026-12-31","2027-01-06"]) {
    assert.deepEqual(span(s,d),[[720,1050]]);
    assert.equal(span(s,d,1),undefined);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:d,minute:840,duration:25}),[]);
  }
  assert.match(s.hours[0].notes.join(" "),/26.12., 31.12. ja 6.1. kassan lipunmyynti klo 12–16.30; uinti päättyy klo 17.30/);
  assert.equal(span(s,"2026-12-23"),undefined);
  assert.deepEqual(span(s,"2027-01-07"),[[810,1230]]);
  assert.equal(s.hours[0].validTo,"2027-01-31");
  assert.throws(()=>p.parse(fixture,{...source,checkedAt:"2027-01-31T22:00:00Z"},p.id),/edition/);
  assert.throws(()=>get(fixture.replace(p.url,"https://jamsa.fi/ajankohtaista/tiedotteet/uimahalli-avoinna-myos-paasiaisena/")),/identity/);
});
test("Koskikara refuses a changed cutoff or another visible operational notice without treating basin/hidden content as venue status",()=>{
  const add=html=>fixture.replace("</article>",html+"</article>");
  assert.throws(()=>get(fixture.replace("(1h)","(2h)")),/source text/);
  assert.throws(()=>get(fixture.replace("<p>Jouluaatto","<p hidden>Jouluaatto")),/source text/);
  for(const n of [
    "<p>Uimahalli on suljettu toistaiseksi teknisen vian vuoksi.</p>",
    "<h2>Torstai 24. joulukuuta</h2><p>Uimahalli on avoinna klo 12–16.</p>",
    "<h2>To 24.12.</h2><p>Ei yleisuintia.</p>",
    '<div role="alert">To 24.12. uimahalli on auki klo 12–16.</div>',
  ])assert.throws(()=>get(add(n)),/operational notice/);
  assert.doesNotThrow(()=>get(add("<p>Hyppyallas suljettu 24.12. klo 12–16.</p>")));
  assert.doesNotThrow(()=>get(add("<p hidden>Uimahalli on suljettu toistaiseksi.</p>")));
});
test("Koskikara catches a conflicting visible dated notice in main layout siblings, not ancillary news",()=>{
  for(const wrapper of [
    '<section class="layout-textblock"><div><h3>Torstai 24. joulukuuta</h3><p>Uimahalli on avoinna klo 12–16.</p></div></section>',
    '<div class="notice-banner"><h3>24. joulukuuta</h3><p>Uimahalli on avoinna klo 12–16.</p></div>',
  ]) {
    assert.throws(()=>get(fixture.replace("</main>",wrapper+"</main>")),/operational notice/);
    assert.doesNotThrow(()=>get(fixture.replace("</main>",'<section class="related">'+wrapper+'</section></main>')));
  }
});

test("Koskikara retires exactly the past Christmas block and still checks future ticket rows", () => {
  const page = fixture.replace(/Jouluaatto TO .*?<br>Uudenvuodenaatto/u, "Uudenvuodenaatto");
  const parse = html => p.parse(html, { ...source, checkedAt: "2026-12-30T12:00:00Z" }, p.id);
  assert.throws(() => get(page), /source text/u);
  assert.deepEqual(span(parse(page), "2026-12-31"), [[720, 1050]]);
  assert.equal(span(parse(page), "2027-01-06", 1), undefined);
  assert.doesNotMatch(parse(page).hours[0].notes.join(" "), /26\.12/u);
  assert.throws(() => parse(page.replace("6.1. klo 12", "6.1. klo 10")), /source text/u);
});
