import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const v=venues.find(x=>x.id==="myresjo-simhall"), today="2026-12-13";
const fixture='<main><h2>Öppettider i Myresjö simhall</h2><h4>Ordinarie öppettider</h4><ul>'+
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>'<li>'+d+': 11–14</li>').join("")+
  '</ul><h4>Särskilda öppettider över jul och nyår</h4><ul>'+
  '<li>23 december: 10–15</li><li>Julafton: Stängt</li><li>Nyårsafton: Stängt</li>'+
  '<li>Nyårsdagen: Stängt</li><li>2 januari: 10–14</li><li>Trettondagsafton: Stängt</li>'+
  '<li>Trettondagen: Stängt</li><li>7 januari: 10–18</li></ul></main>'+
  '<footer><time datetime="2026-12-12T12:47:50+01:00">12 december 2026</time></footer>';
const parse=(html,tdate)=>parseRegistered(v,html,undefined,tdate,tdate+'T06:00:00Z').sections[0];

test("Myresjö's dated winter edition resolves named January closures without changing the swim week",()=>{
 const s=parse(fixture,today), h=s.hours[0];
 for(const d of ["2026-12-24","2026-12-31","2027-01-01","2027-01-05","2027-01-06"])assert.deepEqual(hoursFor(s,h,d),[],d);
 assert.deepEqual(hoursFor(s,h,"2027-01-07"),[{start:600,end:1080}]);
 assert.deepEqual(hoursFor(s,h,"2027-01-14"),[{start:660,end:840}]);
 assert(!s.exceptions.some(e=>e.from.startsWith("2026-01")));
 const january=parse(fixture,"2027-01-02");
 assert.deepEqual(hoursFor(january,january.hours[0],"2027-01-05"),[]);
 assert.throws(()=>parse(fixture.replace("<time datetime=","<time data-legacy="),today),/Missing Myresjö Christmas edition/);
});

test("Myresjö distinguishes explicitly shared regular lanes from holiday access, lap, and restricted programmes", () => {
  const scoped = fixture.replace("Måndag: 11–14","Måndag: Motionssim 6.15–8")
    .replace("Tisdag: 11–14","Tisdag: Allmänbad 14–18*, motionssim 19–20.30")
    .replace("Söndag: 11–14","Söndag: Babybad 8.30–9.30, endast remiss/intyg 9.30–11, allmänbad 11–15*")
    .replace("</ul><h4>Särskilda","</ul><p>* Halva bassängen öppen för motionssim och halva för plask och lek.</p><h4>Särskilda")
    .replace("7 januari: 10–18","7 januari: Allmänbad 10–18");
  const section = parse(scoped, today), hours = section.hours[0];
  assert.deepEqual(hours.week[1], [{ start:840,end:1080,note:"Allmänbad – halva bassängen för motionssim, halva för plask och lek" },
    { start:1140,end:1230,note:"Motionssim" }]);
  assert.equal(hours.week[6][0].restricted,true);
  assert.equal(hours.week[6][1].restricted,true);
  assert.deepEqual(hoursFor(section,hours,"2027-01-07"),[{ start:600,end:1080,note:"Allmänbad" }]);
  const missingWitness=parse(scoped.replace("Halva bassängen öppen för motionssim och halva för plask och lek.","Delad bassäng."),today);
  assert.equal(missingWitness.hours[0].week[1][0].note,"Allmänbad");
});
