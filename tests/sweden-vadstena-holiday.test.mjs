import test from "node:test";
import assert from "node:assert/strict";
import {hoursFor, publicHoursFor} from "../src/availability.ts";
import {parseRegistered} from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(v=>v.id==="vadstena-simhall"),date="2026-12-13";
const ordinary="<h5>Ordinarie badtider</h5><p>Måndag</p><p>Motionssim 06.45-18.15</p><p>Lek stora 14.00-16.00</p><p>Lilla/Mellan 14.00-16.00</p><p>Kassan stänger 15 minuter före avslutad badtid.</p>";
const exact=[
 "Torsdag 17/12 06.45-16.15","Fredag 18/12 06.45-18.15","Lördag 19/12 09.30-13.45","Måndag 21/12 10.00-14.15","Tisdag 22/12 10.00-18.15","Onsdag 23/12 10.00-17.15",
 "Julafton Stängt","Juldagen Stängt","Annandagen 10.00-16.15","Måndag 28/12 10.00-14.15","Tisdag 29/12 10.00-18.15","Onsdag 30/12 10.00-17.15","Nyårsafton Stängt","Nyårsdagen Stängt",
 "Lördag 2/1 09.30-13.45","Måndag 4/1 10.00-14.15","Tisdag 5/1 10.00-17.15","Trettondagen 10.00-16.15","Torsdag 7/1 10.00-18.15","Fredag 8/1 06.45-18.15","Lördag 9/1 09.30-13.45","Måndag 11/1 10.00-14.15","Tisdag 12/1 10.00-18.15"
];
const page=(rows=exact,year=2026)=>'<link rel="canonical" href="'+venue.url+'"><main>'+ordinary+
 '<div><h2>Avvikande öppettider 17/12-12/1</h2></div><div class="c-card__body"><p>Badtider under jullovet</p><p>'+rows.join("<br>")+
 '</p><p>Obs! Kassan stänger 15 minuter före avslutad badtid.</p></div><div>Senast uppdaterad: <time datetime="'+year+'-12-09T14:08:53"></time></div></main>';
const read=(html=page(),day=date,prior)=>parseRegistered(venue,html,html,day,day+"T10:00:00Z",undefined,prior).sections[0];
test("Vadstena uses the dated Christmas timetable instead of mixing in ordinary pool programmes",()=>{
 const section=read(),group=section.hours.find(g=>g.label==="Jullovsbad");
 const dates=section.exceptions.filter(rule=>rule.label===group.label);
 assert.equal(dates.length,23);
 assert.equal(dates.filter(rule=>!rule.intervals.length).length,4);
 assert.deepEqual(hoursFor(section,group,"2027-01-05"),[{start:600,end:1035}]);
 assert.deepEqual(publicHoursFor(section,group,"2027-01-05"),[{start:600,end:1020}]);
 assert.equal(hoursFor(section,section.hours[1],"2027-01-05"),null);
 assert.deepEqual(hoursFor(section,group,"2027-01-01"),[]);
 assert.equal(hoursFor(section,group,"2027-01-13"),null);
 assert.throws(()=>read(page(exact.slice(0,-1))),/Incomplete/);
 assert.throws(()=>read(page(exact.map(row=>row.replace("Tisdag 5/1","Onsdag 5/1")))),/Unrecognized/);
 assert.throws(()=>read(page(exact,2025),date,section),/previously verified/);
 assert(!read(page(exact,2026),"2027-01-13").hours.some(g=>g.label==="Jullovsbad"));
});
