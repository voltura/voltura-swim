import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor} from "../src/availability.ts";
import {refreshAdmission} from "../scripts/admission.mjs";
import admissionRules from "../data/admission-sources.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="landskrona-tillfalliga-simhall");
const base="<table><caption>Öppettider – motionssim</caption><tr><th>Dag</th><th>Tid</th></tr><tr><td>Måndag-fredag</td><td>06.00–07.30</td></tr></table><table><caption>Öppettider – allmänhetens bad</caption><tr><th>Dag</th><th>Tid</th></tr><tr><td>Lördag</td><td>13.00–16.00</td></tr><tr><td>19 december</td><td>Stängt på grund av simtävling</td></tr></table><p>Bassängen stänger 30 minuter innan stängning.</p>";
const fixture=[
 ["23-27/12","Stängt","Stängt"],["28-29/12","06.00-08.00","11.00-15.00"],
 ["30/12","06.00-08.00 & 19.00-20.30","11.00-15.00"],["31/12-1/1","Stängt","Stängt"],["2/1","-","13.00-15.30"],["3/1","Stängt","Stängt"],
 ["4-5/1","06.00-08.00","11.00-15.00"],["6/1","06.00-08.00 & 19.00-20.30","11.00-15.00"],
 ["7-8/1","06.00-08.00","11.00-15.00"],["9/1","-","13.00-15.30"],["10/1","Stängt","Stängt"]
];
const make=(rows=fixture,year=2026)=>"<main>"+base+"<table><caption>Öppettider jul och nyår</caption>"+
  "<tr><th>Dag</th><th>Motionssimning</th><th>Allmänhetens bad</th></tr>"+rows.map(row=>"<tr>"+row.map(s=>"<td>"+s+"</td>").join("")+"</tr>").join("")+
  "</table><footer><div><span>Uppdaterad: </span><time datetime='"+year+"-12-09'>9 december "+year+"</time></div></footer></main>";
const read=(html=make(),day="2026-12-13",prior)=>parseRegistered(venue,html,html,day,day+"T09:00:00Z",undefined,prior).sections[0];
test("Landskrona maps all 19 Christmas and New Year dates to separate lap and public swim schedules",()=>{
  const section=read(),[lap,swim]=section.hours;
  assert.equal(section.exceptions.filter(x=>x.from>="2026-12-23"&&x.to<="2027-01-10").length,38);
  assert.deepEqual(hoursFor(section,lap,"2026-12-24"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-01"),[]);
  assert.deepEqual(hoursFor(section,lap,"2026-12-30"),[{start:360,end:480},{start:1140,end:1230}]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-02"),[{start:780,end:930}]);
  assert.deepEqual(hoursFor(section,lap,"2027-01-02"),[]);
  assert.deepEqual(hoursFor(section,swim,"2027-01-16"),[{start:780,end:930}]); // ordinary Saturday water cutoff
  assert(!section.hours.some(g=>g.kind==="entry"));
  assert.throws(()=>read(make(fixture.slice(0,-1))),/Missing date/);
  assert.throws(()=>read(make([...fixture,fixture[0]])),/Overlapping/);
  assert.throws(()=>read("<main>"+base+"</main>","2026-12-14",section),/previously verified/);
  assert.equal(read(make(fixture,2025)).exceptions.filter(x=>x.from>="2026-12-23").length,0);
});

const clockTable = (heading, headings, data) => '<section class="c-table"><div class="c-table__header"><h2>' + heading +
  '</h2></div><div class="c-table__inner"><table class="c-table__table"><tr>' + headings.map(t=>"<th>"+t+"</th>").join("") +
  "</tr>" + data.map(row=>"<tr>"+row.map(t=>"<td>"+t+"</td>").join("")+"</tr>").join("")+"</table></div></section>";
const holidayTitle = "Öppettider jul och nyår";
const laps = [["Måndag-fredag","06.00-07.30"],["Tisdag, onsdag, fredag","11.00-16.00"],
  ["Onsdag","19.00-20.30 (insläpp 18.45)"],["Torsdag","11.30-16.00"]];
const revised = fixture.map(([label, lap, swim]) => [
  label === "10/1" ? "10/11" : label,
  lap === "-" ? "Ingen motionssimning" : label === "6/1" ? "06.00–08.00 och 19.30–20.30" : lap,
  swim,
]);
function modPage(schedule = revised) {
  return '<link rel="canonical" href="'+venue.hoursUrl.replace("://www.","://")+'"><main>'+
    clockTable(holidayTitle, ["Datum", "Motionssimning","Allmänhetens bad"], schedule) +
    clockTable("Öppettider - motionssim",["Dag","Tid"],laps) +
    clockTable("Öppettider - vattengympa",["Dag","Tid"],[["Måndag","14.15-15.00"]])+
    clockTable("Öppettider - allmänhetens bad",["Dag","Tid"],[["Lördag","13.00-16.00 (barn i vuxet sällskap)"]])+
    "<p>Bassängen stänger 30 minuter innan stängning.</p>"+
    clockTable("Öppettider - kassan",["Dag","Tid"],[["Måndag-fredag","06.00-16.00"]])+
    '<span class="c-signature__updated">Uppdaterad: <time datetime="2026-12-18T13:54:10">18 december 2026</time></span></main>';
}
test("Landskrona reads scoped heading tables, retains the last verified January 10, and never guesses the typo",()=>{
  const day="2026-12-20";
  const old=read(), fresh=read(modPage(),day,old), [lap, family]=fresh.hours;
  assert.equal(fresh.hours.length,2);
  assert.deepEqual(hoursFor(fresh,lap,"2027-01-06"),[{start:360,end:480},{start:1170,end:1230}]);
  assert.deepEqual(hoursFor(fresh,lap,"2026-12-22"),[{start:360,end:450},{start:660,end:960}]);
  assert.deepEqual(hoursFor(fresh,lap,"2027-01-02"),[]);
  assert.deepEqual(hoursFor(fresh,family,"2027-01-02"),[{start:780,end:930}]);
  assert.deepEqual(fresh.exceptions.filter(e=>e.from==="2027-01-10"),old.exceptions.filter(e=>e.from==="2027-01-10"));
  assert.match(fresh.notices.at(-1).text,/oklart datum/u);
  const noPrior=read(modPage(),day);
  assert.equal(hoursFor(noPrior,noPrior.hours[0],"2027-01-10"),null);
  const corrected=read(modPage().replace("10/11","10/1"),day,old);
  assert.equal(corrected.notices.length,0);
  assert.deepEqual(hoursFor(corrected,corrected.hours[0],"2027-01-10"),[]);
  assert.throws(()=>read(modPage(revised.slice(1)),day,old),/Missing date/u);
  assert.throws(()=>read(modPage().replace("<tr><td>Onsdag</td><td>19.00-20.30 (insläpp 18.45)</td></tr>",""),day,fresh),/Missing previously verified regular/u);
  assert.throws(()=>read(modPage().replace(holidayTitle,"Ny information"),day,old),/previously verified/u);
  assert.throws(()=>read(modPage().replace("landskrona.se/","example.com/"),day,old),/Unverified/u);
});

test("Landskrona’s new price table publishes only verified single-visit tariffs and preserves them on partial refresh", async () => {
  const tariffs = [["Barn 0-2 år","Gratis"],["Barn 3-17 år","35 kr"],["Vuxen (18+)","55 kr"],["Familj*","150 kr"],["Skoltaxa","1 000 kr"]];
  const page = rates => "<main>"+clockTable("Pris engångsbesök",["Kategori","Engångsentré"],rates)+
    clockTable("Pris kort",["Korttyp","Pris"],[["Vuxen årskort","1800 kr"]])+"</main>";
  const checkedAt = "2026-12-20T13:32:00Z";
  const initial = [{ name: venue.name, sections: [{ id: venue.id }] }];
  await refreshAdmission(initial,admissionRules,new Map(),async()=>page(tariffs),async(_label,fetch)=>fetch(),checkedAt,"2026-12-20");
  const [last] = initial[0].sections;
  assert.deepEqual(last.admission[0].prices,["Barn 0-2 år – Gratis","Barn 3-17 år – 35 kr","Vuxen (18+) – 55 kr","Familj* – 150 kr"]);
  const refresh = [{ name: venue.name, sections: [{ id: venue.id }] }];
  await refreshAdmission(refresh,admissionRules,new Map([[venue.id,last]]),async()=>page(tariffs.slice(1)),
    async(_label,fetch)=>{try{return await fetch();}catch{return undefined;}}, "2026-12-21T12:00:00Z","2026-12-21");
  assert.deepEqual(refresh[0].sections[0].admission,last.admission);
  assert.equal(refresh[0].sections[0].admission[0].checkedAt,checkedAt);
});
