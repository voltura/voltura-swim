import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const table=rows=>"<table>"+rows.map(row=>"<tr>"+row.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>").join("")+"</table>";
const weekdays=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const paragraph=s=>'<div class="paragraph">'+s+"</div>";
const wrap=rows=>"<div>"+table(rows)+"</div>";
const holiday1=[["Måndag 28/12","12.00-19.30"],["Tisdag 29/12","12.00-19.30"],["Onsdag 30/12 *","12.00-17.30"],
 ["Torsdag 31/12 - fredag 1/1","STÄNGT"],["Lördag 2/1","10.00-14.30"],["Söndag 3/1","10.00-14.30"]];
const holiday2=weekdays.map((day,i)=>[day+" "+(4+i)+"/1",i===2?"STÄNGT":"12:00-19:30"]);
const regular=weekdays.map((day,i)=>[day+(i===2?" *":i===4?" **":i===6?" (5 okt - 21 mar)":""),"15:00-19:30"]);
const lycksele=paragraph("Öppettider kassa och bassänger under jul och nyår")+wrap(holiday1)+wrap(holiday2)+
 wrap([["Måndag 11/1","STÄNGT p.g.a. planeringsdag"]])+paragraph("Utöver de ordinarie öppettiderna är kassan, barnbassängen och bubbelpoolen öppen onsdagar kl. 06.30 - 11.00 för barn-bad.")+
 paragraph("Öppettider i motionsrummet under jul och nyår")+wrap([["Torsdag 31/12","06:00-18:00"]])+
 paragraph("Ordinarie öppettider kassa och bassänger")+wrap(regular);
const valboHeader=["Dag","Bad","Reception","Omklädningsrum"];
const valboRows=["Tisdag 22 dec","Onsdag 23 dec","Måndag 28 dec","Tisdag 29 dec","Onsdag 30 dec","Måndag 4 jan",
 "Tisdag 5 jan","Torsdag 7 jan","Fredag 8 jan"].map(day=>[day,"10.00-16.00","10.00-15.30","10.00-16.30"]);
const valbo="<main><h1>Öppettider, priser och kontakt för Valbobadet</h1><h2>Öppettider</h2>"+
 table([valboHeader,...["Tisdag","Torsdag","Fredag"].map(day=>[day,"07.00-08.30","07.00-08.00","07.00-09.00"])])+
 "<p>Badet är stängt på helgdagar.</p><h2>Öppettider 22 december 2026 – 8 januari 2027</h2>"+table([valboHeader,...valboRows])+"</main>";
const parse=(id,html,date="2026-12-31")=>parseRegistered(venues.find(v=>v.id===id),html,html,date,date+"T12:00:00Z").sections[0];
test("Lycksele chooses actual regular table rather than seven-row holiday week, closes full dates including planning",()=>{
 const s=parse("lycksele-simhall",lycksele);
 for(const group of s.hours)for(const d of ["2026-12-31","2027-01-01","2027-01-06","2027-01-11"])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[{start:720,end:1170}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-12"),[{start:900,end:1170}]);
 assert.deepEqual(hoursFor(parse("lycksele-simhall",lycksele,"2026-12-29"),s.hours[1],"2026-12-30"),[{start:390,end:660}]);
});
test("Valbobadet date-bounded hours do not silently reuse ordinary Thursday on New Year's Eve",()=>{
 const s=parse("valbobadet",valbo);
 for(const group of s.hours){
  assert.equal(hoursFor(s,group,"2026-12-31"),null);
  assert.deepEqual(hoursFor(s,group,"2027-01-01"),[]);
 }
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[{start:600,end:960}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-04"),[{start:600,end:930}]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-12"),[{start:420,end:510}]);
});
