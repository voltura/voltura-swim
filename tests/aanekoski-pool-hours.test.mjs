import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { aanekoskiPools as pools } from "../scripts/aanekoski-pool-hours.mjs";

const now = new Date("2026-12-11T03:05:00Z");
const closed = "SULJETTU";
const hall = [
  ["14.00 - 21.00","06.00 - 10.00 ja 14.00 - 21.00","14.00 - 21.00","14.00 - 21.00","06.00 - 10.00*","12.00 - 18.00","12.00 - 18.00"],
  ["14.00 - 21.00","14.00 - 20.00","06.00 - 09.00 ja 14.00 - 20.00","14.00 - 21.00","14.00 - 21.00","12.00 - 18.00",closed+"*"],
];
const cash = [
  ["14.00 - 20.30","14.00 - 20.30","14.00 - 20.30","14.00 - 20.30",closed,"12.00 - 17.30","12.00 - 17.30"],
  ["14.00 - 20.30","14.00 - 19.30","06.00 - 08.30 ja 14.00 - 19.30","14.00 - 20.30","14.00 - 20.30","12.00 - 17.30",closed],
];
const days = ["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai","Sunnuntai"];
const tr = cells => "<tr>" + cells.map(c=>"<td>"+c+"</td>").join("") + "</tr>";
const table = (headers,...cols) => tr(headers) + days.map((d,i)=>tr([d,...cols.map(c=>c[i])])).join("");
const tariff = '<main><h1>Uimahallien hinnasto ja säännöt</h1><h2>Uimakassojen aukioloajat</h2><p>Aukioloajoissa saattaa loma- ja pyhäsesonkeina olla poikkeuksia. Katso kassan aukioloajat uimahallien omilta sivuilta.</p><table>'
  + table(["PÄIVÄ","UIMAHALLI VESIVELHO","SUOLAHDEN UIMAHALLI"], ...cash) + "</table></main>";
const holiday = i => "Poikkeusaukiloloaikoja: joulun aikaan ke-pe 23.-25.12. suljettu, " + (i ? "la 26.12. auki 12-18, su 27.12. suljettu, ke 30.12. aamu-uinti 6-9 ja pidennetty ilta 14-21, " : "") + "uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.";
const rules = [
  ["Kassapalvelut suljetaan 30 min ennen sulkemisaikaa.","Kertalippujen myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen sulkemisaikaa, mutta kassalta voi ostaa muita tuotteita kassan aukioloajan.","Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu. Aamu-uinnille pääsee uimahallin kulkukortilla, joka on lunastettava etukäteen kassan aukioloaikoina.","Allastilasta poistuttava 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h."],
  ["Lippukassa ja ulko-ovi suljetaan 30 min ennen hallin sulkemisaikaa","Kertalipun myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen uimahallin sulkemisaikaa","Uintiaika loppuu 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h."],
];
function page(i) {
  return "<main><article><h1>" + (i ? "Uimahalli – Suolahti" : "Uimahalli VesiVelho - Äänekoski")
    + "</h1><h2>Ajankohtaista</h2><ul><li>" + holiday(i) + "</li></ul><h2>"
    + (i ? "Suolahden uimahallin aukioloajat 12.8.2026 alkaen" : "VesiVelhon aukioloajat 17.8.2026 alkaen")
    + "</h2><table>" + table(["PÄIVÄ","UIMAHALLI","KASSAPALVELUT, LIPUNMYYNTI"], hall[i], cash[i])
    + tr(["",i ? "*HUOM! VesiVelho on auki su" : "*HUOM! Suolahden uimahalli auki pe-iltaisin",""])
    + "</table><ul>" + rules[i].map(r=>"<li>"+r+"</li>").join("") + "</ul><h2>Esteettömyys</h2></article></main>";
}
const parse = (i,h=page(i),t=tariff,date=now) => pools[i].parse(h,{url:pools[i].url,checkedAt:date.toISOString()},pools[i].id,t);
const spans = (s,d,i=0) => hoursFor(s,s.hours[i],d)?.map(({start,end})=>[start,end]);
test("Äänekoski ordinary water-out and single tickets differ; card-only slots never become walk-up",()=>{
  const [v,s] = pools.map((_r,i)=>parse(i));
  for (const {id} of pools) assert.equal(finnishPools.filter(p=>p.id===id).length,1);
  assert.deepEqual(spans(v,"2026-12-15"),[[840,1230]]);
  assert.deepEqual(spans(v,"2026-12-15",1),[[840,1200]]);
  assert.deepEqual(spans(v,"2026-12-18"),[]);
  assert.deepEqual(spans(s,"2026-12-16"),[[360,510],[840,1170]]);
  assert.deepEqual(spans(s,"2026-12-16",1),[[360,480],[840,1140]]);
  assert.equal(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-16",minute:475,duration:30})[0].end,510);
  assert.equal(plannedSwimWindows(s,s.hours[0],now,{date:"2026-12-16",minute:480,duration:30}).length,0);
  assert.ok([v,s].every(x=>x.hours[0].facilityOnly && x.hours[0].poolLength===undefined));
});
test("Äänekoski holiday closures are explicit and a posted hall window does not verify walk-up or water-out",()=>{
  const [v,s] = pools.map((_r,i)=>parse(i));
  for (const x of [v,s]) for(const d of ["2026-12-23","2026-12-24","2026-12-25","2026-12-31","2027-01-01","2027-01-06"]) {
    assert.deepEqual(spans(x,d),[]);
    assert.deepEqual(spans(x,d,1),[]);
  }
  assert.deepEqual(spans(s,"2026-12-27"),[]);
  assert.deepEqual(spans(v,"2026-12-27"),[[720,1050]]);
  assert.deepEqual(spans(v,"2026-12-29"),[[360,570],[840,1230]]);
  assert.deepEqual(spans(s,"2026-12-29"),[[840,1170]]);
  assert.deepEqual(spans(s,"2027-01-03"),[]);
  assert.deepEqual(spans(s,"2026-12-26"),[[720,1050]]);
  assert.deepEqual(spans(s,"2026-12-26",1),[[720,1020]]);
  assert.deepEqual(spans(s,"2026-12-30"),[[360,510],[840,1230]]);
  assert.deepEqual(spans(s,"2026-12-30",1),[[360,480],[840,1200]]);
  assert.deepEqual(spans(v,"2026-12-26"),[[720,1050]]);
  assert.match(s.hours[0].notes.join(" "),/26\.12\. klo 12-18.*30\.12\. klo 6-9 sekä 14-21/);
  assert.deepEqual(spans(s,"2027-01-07"),[[840,1230]]);
  // 4-5.1 are unlisted in the holiday sentence and poster: unconfirmed
  // at both halls, never weekly-normal.
  for (const x of [v,s]) for (const d of ["2027-01-04","2027-01-05"]) {
    assert.deepEqual(x.exceptions.filter(e=>e.from===d),[{from:d,to:d,unconfirmed:true}]);
    assert.equal(spans(x,d),undefined);
    assert.equal(spans(x,d,1),undefined);
  }
  for (const x of [v,s]) assert.equal(x.hours[0].validTo,"2027-01-31");
});
test("Äänekoski guard rejects hidden, conflicting, stale and changed rules",()=>{
  assert.throws(()=>parse(0,page(0).replace("<li>"+holiday(0),"<li hidden>"+holiday(0))),/holiday/);
  assert.throws(()=>parse(1,page(1).replace(holiday(1)+"</li>",holiday(1)+"</li><li>Ke 30.12. klo 9-12</li>")),/holiday/);
  assert.throws(()=>parse(1,page(1).replace(rules[1][1],rules[1][1].replace("60 min","45 min"))),/ticket/);
  assert.throws(()=>parse(0,page(0),tariff.replace("06.00 - 08.30","06.00 - 09.00")),/cashier/);
  assert.throws(()=>parse(0,page(0),tariff,new Date("2027-01-31T22:00:00Z")),/edition/);
});
test("Äänekoski refresh uses exact registry entries and protects last-good water, admission and metadata",async()=>{
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  seed.facilities = seed.facilities.filter(f=>pools.some(p=>p.id===f.id));
  const options = {now,report(){},fetchImpl:async url=>new Response(url===pools[0].extraUrl ? tariff : page(pools.findIndex(p=>p.url===url)))};
  const verified=await refreshNordicCatalogue(seed,options);
  for(const f of verified.facilities) {
    const s=f.sections[0], before=seed.facilities.find(x=>x.id===f.id).sections[0];
    assert.equal(s.sources.hours.checkedAt,now.toISOString());
    assert.equal(s.sources.hoursSupplement.url,pools[0].extraUrl);
    for(const k of ["pools","admission","photos","booking","visit"]) assert.deepEqual(s[k],before[k]);
  }
  const after=await refreshNordicCatalogue(verified,{...options,now:new Date("2026-12-12T03:05:00Z"),fetchImpl:async url=>
    url===pools[0].url ? new Response("no",{status:502}) : url===pools[1].url ? new Response(page(1).replace(holiday(1),"changed")) : options.fetchImpl(url)});
  for(const f of after.facilities) assert.deepEqual(f.sections[0],verified.facilities.find(x=>x.id===f.id).sections[0]);
});
test("Äänekoski refuses visible out-of-section holiday openings, including a date heading with adjacent hours", () => {
  const contradictory = "Uimahalli on auki klo 12-16. Kertalippuja myydään klo 12-15.";
  for (const i of [0,1]) {
    const near = (html) => page(i).replace("<h2>Esteettömyys</h2>","<h2>Esteettömyys</h2>"+html);
    assert.throws(()=>parse(i,near("<p>Huom! 24.12. "+contradictory+"</p>")),/competing/);
    assert.throws(()=>parse(i,near("<h2>24.12.</h2><p>"+contradictory+"</p>")),/competing/);
    assert.throws(()=>parse(i,near("<div><h3>24.12.</h3><p>"+contradictory+"</p></div>")),/competing/);
    assert.doesNotThrow(()=>parse(i,near("<p hidden>Huom! 24.12. "+contradictory+"</p>")));
    assert.doesNotThrow(()=>parse(i,page(i).replace("</main>","<aside><h2>24.12.</h2><p>"+contradictory+"</p></aside></main>")));
  }
});
test("Äänekoski retains an original closure stamp when only one hall publishes a conflicting new notice",async()=>{
  const seed = JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url)));
  seed.facilities = seed.facilities.filter(f=>pools.some(p=>p.id===f.id));
  const html=url=>url===pools[0].extraUrl ? tariff : page(pools.findIndex(p=>p.url===url));
  const opts={now,report(){},fetchImpl:async url=>new Response(html(url))};
  const verified=await refreshNordicCatalogue(seed,opts);
  const updated=await refreshNordicCatalogue(verified,{...opts,now:new Date("2026-12-12T03:05:00Z"),
    fetchImpl:async u=>new Response(u===pools[0].url ? html(u).replace("</article>",
      "<h2>24.12.</h2><p>Uimahalli on auki klo 12-16. Kertalippuja myydään klo 12-15.</p></article>") : html(u))});
  const get=(c,i)=>c.facilities.find(f=>f.id===pools[i].id).sections[0];
  assert.deepEqual(get(verified,0),get(updated,0));
  assert.equal(get(updated,1).sources.hours.checkedAt,"2026-12-12T03:05:00.000Z");
});
