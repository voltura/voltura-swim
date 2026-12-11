import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import test from "node:test";
import {hoursFor,plannedSwimWindows} from "../src/availability.ts";
import {aarresaariHoursPool as p} from "../scripts/aarresaari-pool-hours.mjs";
const now=new Date("2026-12-11T04:30:00Z");
const src={url:p.url,checkedAt:now.toISOString()};
const digest="55694d1ec727ff2c788b2095172cc21205e34311121939394794778dc8a4e7c5";
const poster="https://saarijarvi.fi/wp-content/uploads/2026/12/aukiolot-aarresaari-joulunaika-ja-uusivuosi.jpg";
const fixture=`<!doctype html><link rel="canonical" href="${p.url}"><h1>Aukioloajat ja hinnasto</h1>
<main id="c"><section class="content"><div class="row"><div class="col-text col-content">
<h2>Aukioloajat ja hinnasto</h2><ul><li>Muina aikoina (esim. aamu-uinnit) kassapalvelu on suljettu ja tulee liput ostaa Aarresaaren verkkokaupasta, OnTheMove- apista, tai ladata käynnit ennakkoon Aarresaari- kortille lippukassalta. Verkkokaupan löydät alla olevan linkin kautta;</li></ul></div>
<div class="col-image col-content"><img src="${poster}"></div><div class="col-faq col-content"><h2>Yleiset aukioloajat</h2>
<div class="panel-default"><h2>Uimahalli</h2><p>HUOM! Mahdolliset poikkeusaukioloajat ilmoitamme pudotusvalikon yläpuolella.</p>
<p>Voit ostaa lippuja lippukassalta asiakaspalvelun aukioloaikoina. Muina aikoina tulee liput ostaa verkkokaupasta.</p>
<table><tr><td>Ma</td><td>14.00 – 20.30</td></tr><tr><td>Ti</td><td>12.00 – 20.30, aamu-uinti 7.00 – 9.00</td></tr>
<tr><td>Ke</td><td>12.00 – 20.30, aamu-uinti 7.00 – 9.00</td></tr><tr><td>To</td><td>12.00 – 20.30, aamu-uinti 7.00 – 9.00</td></tr>
<tr><td>Pe</td><td>12.00 – 20.30</td></tr><tr><td>La</td><td>12.00 – 17.30</td></tr><tr><td>Su</td><td>SULJETTU</td></tr></table>
<ul><li>Aamu-uinneilla saunat lämpöisenä klo. 8.00 eteenpäin</li><li>A- ovi sulkeutuu, sekä uintiaika päättyy 30min ennen sulkeutumista</li><li>Saunojen palveluaika päättyy 20min ennen sulkeutumista</li></ul></div>
<div class="panel-default"><h2>Kuntosali</h2><p>B-ovi auki 24/7.</p></div></div></div></section></main>`;
const get=html=>p.parse(html,src,p.id,digest);
const span=(s,d,i=0)=>hoursFor(s,s.hours[i],d)?.map(({start,end,restricted})=>[start,end,Boolean(restricted)]);
test("Aarresaari honors specific holiday swimming periods, cashier-only closure and ordinary resume",()=>{
  const s=get(fixture);
  for(const [d,a,b] of [["2026-12-21",840,1200],["2026-12-28",720,1170],["2026-12-29",720,1170],["2026-12-30",720,1170],["2026-12-31",720,1170],
    ["2027-01-02",720,1020],["2027-01-03",720,1020],["2027-01-04",840,1200],["2027-01-09",720,1020]]) {
    for(const i of [0,1]) assert.deepEqual(span(s,d,i),[[a,b,false]],d);
  }
  for(const d of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27","2027-01-01","2027-01-06","2027-01-10"])
    for(const i of [0,1])assert.deepEqual(span(s,d,i),[],d);
  assert.equal(span(s,"2027-01-11"),undefined);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours[0].poolLength,undefined);
});
test("Aarresaari shows self-service morning without a verified gate or premature water-out",()=>{
  const s=get(fixture);
  for(const d of ["2026-12-15","2026-12-22","2027-01-05","2027-01-07"]) {
    assert.deepEqual(span(s,d),[[420,540,true],[720,1200,false]],d);
    assert.deepEqual(span(s,d,1),[[720,1200,false]],d);
    assert.deepEqual(plannedSwimWindows(s,s.hours[0],now,{date:d,minute:450,duration:25}),[]);
    assert.equal(plannedSwimWindows(s,s.hours[0],now,{date:d,minute:780,duration:25})[0].end,1200);
  }
});
test("Aarresaari guards current poster bytes plus operator text, rules and changed visible announcements",async()=>{
  const bytes=new Uint8Array([0xff,0xd8,0x01,0xff,0xd9]);
  const result=await p.extra({fetchImpl:async(u,opts)=>{
    assert.equal(String(u),poster);assert.equal(opts.redirect,"manual");
    return new Response(bytes,{headers:{"content-type":"image/jpeg"}});
  }});
  assert.equal(result,createHash("sha256").update(bytes).digest("hex"));
  assert.throws(()=>p.parse(fixture,src,p.id,result),/poster edition/);
  await assert.rejects(p.extra({fetchImpl:async()=>new Response(null,{status:302,headers:{location:"/other.jpg"}})}),/JPEG response/);
  await assert.rejects(p.extra({fetchImpl:async()=>new Response("access denied",{headers:{"content-type":"text/html"}})}),/JPEG response/);
  assert.throws(()=>get(fixture.replace(poster,poster+"-new")),/reviewed image/);
  assert.throws(()=>get(fixture.replace("30min","60min")),/cutoff/);
  assert.throws(()=>get(fixture.replace("OnTheMove- apista","tiskiltä")),/self-service/);
  for(const s of ['<aside><p>Uimahalli on suljettu teknisen vian vuoksi.</p></aside>',
    '<div class="notice-banner"><h3>Uimahalli 24. joulukuuta</h3><p>Avoinna klo 12–16.</p></div>']) {
    assert.throws(()=>get(fixture.replace("</main>",s+"</main>")),/competing/);
  }
  assert.doesNotThrow(()=>get(fixture.replace("</main>","<h3>24. joulukuuta</h3><p>Kuntosali suljettu.</p></main>")));
  assert.throws(()=>p.parse(fixture,{...src,checkedAt:"2027-01-10T22:00:00Z"},p.id,digest),/edition/);
});
test("Aarresaari treats an adjacent dated terse poster warning as pool-specific, not a gym warning",()=>{
  const before=html=>fixture.replace('<img src="'+poster+'">',html+'<img src="'+poster+'">');
  const after=html=>fixture.replace('<div class="col-faq col-content">',html+'<div class="col-faq col-content">');
  const sparse='<aside><h3>28. joulukuuta</h3><p>Suljettu koko päivän.</p></aside>';
  for(const beside of [before,after]){
    assert.throws(()=>get(beside(sparse)),/competing/);
    assert.throws(()=>get(beside('<div role="alert"><h3>28. joulukuuta</h3><p>Suljettu koko päivän.</p></div>')),/competing/);
    assert.doesNotThrow(()=>get(beside('<aside><h3>Kuntosali 28. joulukuuta</h3><p>Suljettu koko päivän.</p></aside>')));
    assert.doesNotThrow(()=>get(beside('<aside hidden><h3>28. joulukuuta</h3><p>Suljettu koko päivän.</p></aside>')));
  }
  assert.doesNotThrow(()=>get(fixture.replace('<h2>Yleiset aukioloajat</h2>','<h2>Yleiset aukioloajat</h2>'+sparse)));
  assert.doesNotThrow(()=>get(fixture.replace("</main>",sparse+"</main>")));
});
