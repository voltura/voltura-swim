import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import venues from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { karlskronaBrowserSource } from "../scripts/karlskrona-browser-source.mjs";
import { reviewedAmenityOffers } from "../scripts/visitor-amenities.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const day = "2026-12-11";
const stamp = "2026-12-11T21:38:00Z";
const row = (a,b,c) => "<tr><td>"+a+"</td><td>"+b+"</td><td>"+c+"</td></tr>";
const table = (caption,first,rows) => "<table><caption>"+caption+"</caption><tr><th>"+first+
  "</th><th>Stora bassängen</th><th>Lilla bassängen</th></tr>"+rows.join("")+"</table>";
const weekday = table("Öppettider bassänger","Dag",
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>row(d,"6.30–19.00","14.00–19.00")));
const holiday = table("Öppettider bassänger","Datum",[
  row("26/12","Endast motionssim: 9.00–12.00Endast lek: 12.00–15.30","9.00–15.30"),
  row("2/2","9.00–15.30","9.00–15.30"),
]);
const gate = "<table><caption>Öppettider café och kassa</caption><tr><th>Dag</th><th>Kassa</th></tr>"+
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>row(d,"6.30–19.00","")).join("")+"</table>";
const general = "<table><caption>Avvikande öppettider Pontusbadet</caption><tr><th>Datum</th><th>Tid</th><th>Kommentar</th></tr>"+
  row("2026","","")+row("24 december","Stängt","Jullov")+row("26 december","10.00–15.30","Jullov")+
  row("2027","","")+row("2 januari","9.00–15.30","Jullov")+"</table>";
const page = regular=>"<main><h1>Pontusbadet</h1><h2>Öppettider jullov (23/12–12/1)</h2>"+holiday+
  regular+gate+general+"<h2>Aktuellt på badet</h2><p>Tisdag 15 december stänger Pontusbadet klockan 18.00 istället för klockan 19.00.</p></main>";
const pontus=venues.find(v=>v.id==="pontusbadet");

test("Pontusbadet chooses the actual weekday table and scopes dated water and entry independently", ()=>{
  const [s]=parseRegistered(pontus,page(weekday),undefined,day,stamp).sections;
  const [big,small,entry]=s.hours;
  assert.deepEqual(hoursFor(s,big,"2026-12-15"),[{start:390,end:1080}]);
  assert.deepEqual(hoursFor(s,entry,"2026-12-15"),[{start:390,end:1080}]);
  assert.deepEqual(hoursFor(s,big,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(s,entry,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(s,big,"2026-12-26"),[{start:600,end:720,note:"Endast motionssim"},
    {start:720,end:930,note:"Endast lek",restricted:true}]);
  assert.deepEqual(hoursFor(s,small,"2026-12-26"),[{start:600,end:930}]);
  assert.equal(publicHoursFor(s,big,"2026-12-26"),null);
  assert.equal(hoursFor(s,big,"2027-01-02"),null);
  assert.ok(s.notices.find(o=>o.from==="2027-01-02"&&o.text.includes("9.00–15.30")));
  for (const invalid of ["",weekday+weekday,weekday.replace("Söndag","2/1")]) {
    assert.throws(()=>parseRegistered(pontus,page(invalid),undefined,day,stamp),/unique Luleå/);
  }
});

test("Karlskrona uses its exact public pricing page and sauna belongs to the main indoor section",async()=>{
  const rule=venues.find(v=>v.id==="karlskrona-simhall").amenitiesPages.find(r=>r.keys.includes("sauna"));
  assert.equal(await karlskronaBrowserSource(rule.url,"text","GET",403,(u,h)=>u===rule.url&&h==="Priser"),true);
  assert.equal(karlskronaBrowserSource(rule.url+"?unreviewed=true","text","GET",403,()=>true),undefined);
  assert.equal(karlskronaBrowserSource(rule.url,"text","POST",403,()=>true),undefined);
  const proof=html=>{
    const $=load(html);
    return reviewedAmenityOffers([$(rule.selector).first().text()],"Karlskrona simhall",rule);
  };
  assert.deepEqual(proof("<main><details><summary>Bad i simhallen</summary><h3>Dusch/bastu</h3></details></main>"),{sauna:{available:true}});
  assert.deepEqual(proof("<main><details><summary>Bad i Rödeby</summary><h3>Dusch/bastu</h3></details></main>"),{});
});

test("Tranås adult admission uses the same canonical municipal page as hours",()=>{
  const v=venues.find(v=>v.id==="tranas-simhall"), r=admission[v.id][0];
  assert.equal(r.url,v.hoursUrl);
  assert.equal(r.heading,"Engångsentré");
});
