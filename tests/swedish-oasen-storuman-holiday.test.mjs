import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
const today="2026-12-31", stamp=today+"T12:00:00Z";
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table=(head,monday)=>"<table><tr><th>Dag</th>"+head.map(s=>"<th>"+s+"</th>").join("")+"</tr>"+
 days.slice(0,6).map(day=>"<tr><td>"+day+"</td>"+monday.map(s=>"<td>"+s+"</td>").join("")+"</tr>").join("")+"</table>";
const list=rows=>"<ul>"+rows.map(row=>"<li>"+row+"</li>").join("")+"</ul>";
const storumanRows=["Måndag 21 december kl. 16.00-20.00","Tisdag 22 december kl. 06.45-08.30 och 16.00-20.00 (endast motionssim)",
"Onsdag 23 december STÄNGT","Julafton 24 december STÄNGT","Juldagen 25 december STÄNGT","Annandag jul 26 december STÄNGT",
"Söndag 27 december STÄNGT","Måndag 28 december 11.00-16.00","Tisdag 29 december 11.00-16.00","Onsdag 30 december 11.00-16.00",
"Torsdag 31 december STÄNGT","Fredag 1 januari STÄNGT","Lördag 2 januari STÄNGT","Söndag 3 januari STÄNGT","Måndag 4 januari kl. 11.00-16.00",
"Tisdag 5 januari kl. 11.00-16.00","Onsdag 6 januari STÄNGT"];
const storuman="<h1>Simhallen i Storuman</h1><p>Simhallen har ändrade öppettider under jul- och nyårshelgerna. Personalen önskar er en god jul och gott nytt år och hälsar er välkomna hit under jullovet!</p>"+
"<p>"+storumanRows.join("<br>")+"</p><p>Från och med torsdag 7 januari återgår vi till ordinarie öppettider.</p>"+
table(["Kassan öppen","Bassäng öppen","Morgon-sim"],["16:00–19:00","16:00–19:30","Stängt"])+
table(["Bassäng öppen","Morgon-sim","Småbarns-sim"],["18:00–19:00","Stängt","16:00–18:00"])+"<p>Publicerad den 15 december 2026</p>";
const oasenRows=["Måndag 21 dec, kl.10,00 - 21,00","Tisdag 22 dec, kl.7,00 - 20,00","Onsdag 23 dec, kl.7,00 - 21,00 (vuxenkväll 17-21)",
"Julafton och juldagen 24 - 25 dec, stängt","Annandag jul, lördag 26 dec, 9,00 - 15,00","Måndag 28 dec, 10,00 - 21,00",
"Tisdag 29 dec, 7,00 - 20,00","Onsdag 30 dec, 7,00 - 21,00 (vuxenkväll 17-21)","Nyårsafton, nyårsdagen - stängt",
"Lördag 2 jan, 8,00 - 16,00","Måndag 4 jan, 10,00 - 21,00","Tisdag 5 jan, 7,00 - 20,00","Onsdag 6 jan, trettondagen, 9,00 - 15,00"];
const oasen="<h1>Oasen sim- och ishall</h1><h3>Öppettider Jullovet</h3><p>Ishallen</p>"+list(["Måndag 21 dec, 12.00–14.00"])+
"<p><strong>Simhallen</strong><br>Badet är öppet för allmänheten enligt nedan, under jullovet.</p>"+list(oasenRows)+
"<h2>Simhallens öppettider</h2><p>Receptionen öppnar klockan 8 på tisdagar, onsdagar och torsdagar och det går inte att köpa entrékort mellan klockan 7-8 dessa dagar. Receptionen och insläpp till simhallen stänger 1 timme innan badet stänger.</p>"+
"<h3>25-metersbassängen</h3>"+list(days.map(d=>d+": 10:00–19:00"))+"<h3>Rehabbassängen</h3>"+list(days.map(d=>d+": 10:00–11:00"))+
"<p>Sidan uppdaterades: 2026-12-16</p>";
const parse=(id,html,date=today)=>parseRegistered(venues.find(v=>v.id===id),html,html,date,date===today?stamp:date+"T12:00:00Z").sections[0];

test("Storuman's published Christmas closures suppress all ordinary hours without inventing separate pool access",()=>{
 const s=parse("storumans-simhall",storuman),general=s.hours.at(-1);
 assert.equal(general.facilityOnly,true);
 for(const group of s.hours)for(const d of ["2026-12-31","2027-01-01","2027-01-06"])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,general,"2027-01-04"),[{start:660,end:960}]);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-04"),null);
 assert.equal(hoursFor(s,s.hours[2],"2027-01-04"),null);
 assert.deepEqual(hoursFor(s,s.hours[1],"2026-12-22"),[{start:405,end:510,note:"Endast motionssim"},{start:960,end:1200,note:"Endast motionssim"}]);
 assert.equal(hoursFor(s,general,"2027-01-07"),null);
 assert.throws(()=>parse("storumans-simhall",storuman.replace("Torsdag 31 december STÄNGT","Torsdag 31 december 11-16")),/Unrecognized Storuman/);
});
test("Oasen applies exact Christmas public times and entry cutoff, adult evenings and unknown omitted days",()=>{
 const s=parse("oasen-sim-och-ishall",oasen),general=s.hours.at(-1);
 assert.equal(general.facilityOnly,true);
 for(const group of s.hours)for(const d of ["2026-12-31","2027-01-01"])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,general,"2027-01-04"),[{start:600,end:1260}]);
 assert.deepEqual(publicHoursFor(s,general,"2027-01-06"),[{start:540,end:840}]); // pool gate cutoff
 assert.equal(hoursFor(s,s.hours[2],"2027-01-04"),null);
 assert.equal(hoursFor(s,general,"2027-01-03"),null);
 assert.deepEqual(hoursFor(s,general,"2026-12-30"),[{start:420,end:1020},{start:1020,end:1260,restricted:true,note:"Vuxenkväll"}]);
 assert.equal(hoursFor(s,general,"2027-01-07"),null);
 assert.throws(()=>parse("oasen-sim-och-ishall",oasen.replace("Nyårsafton, nyårsdagen - stängt","Nyårsafton, nyårsdagen - öppet")),/Unrecognized Oasen/);
});
