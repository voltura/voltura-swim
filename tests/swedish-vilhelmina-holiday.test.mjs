import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const v=venues.find(v=>v.id==="vilhelmina-simhall");
const rows=["Måndag 21/12: 12-16","Tisdag 22/12: 06.30-08.00 samt 12-16","Onsdag 23/12: 12-16",
 "Julafton 24/12: 7-10","Julhelgen: Stängt","Måndag 28/12: 12-16","Tisdag 29/12: 12-16","Onsdag 30/12: 12-16",
 "Nyårshelgen: Stängt","Lördag 2/1: 11-15","Måndag: 4/1: 12-16","Tisdag: 5/1: 12-16","Trettondan: Stängt",
 "Torsdag 7/1: 12-16","Fredag 8/1: 12-16","Lördag 9/1: 11-15"];
const html="<main><h1>Simhallen på Folkets hus</h1><p>Alla dagar har vi en eller två banor reserverade för motionssim.<br>"+
 "Morgonsim: Tisdagar och torsdagar klockan 6.30-8.00. Motionssim i 25meters-bassängen och virtuell vattenträning med 130cm djup i terapibassängen.</p>"+
 "<h2>Öppettider simhallen</h2><div>Julens öppettider:</div>"+rows.map(row=>"<div>"+row+"</div>").join("")+
 "<p>Ordinarie öppettider:</p><p>Måndag: Stängt<br>Tisdag: 06.30–08.00 och 16.00–20.00<br>"+
 "Onsdag: 16.00–20.00*<br>Torsdag: 06.30–08.00 och 16.00–20.00<br>Fredag: 14.30–18.30<br>Lördag: 11:00-15:00<br>Söndag: Stängt</p>"+
 "<p>*Onsdagar efter kl. 18.00 inga barn under 16 år.</p></main>";
const parse=(source=html,date="2026-12-31")=>parseRegistered(v,source,source,date,date+"T12:00:00Z").sections[0];
test("Vilhelmina Christmas closures, school holiday lap lane scope and ordinary programme stay distinct",()=>{
 const s=parse();assert.equal(s.exceptions.length,42);
 for(const group of s.hours)for(const d of ["2026-12-31","2027-01-01","2027-01-06"])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04"),[{start:720,end:960}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-04"),[{start:720,end:960,note:"En eller två motionsbanor"}]);
 assert.deepEqual(hoursFor(s,s.hours[1],"2026-12-22"),[{start:390,end:480},{start:720,end:960,note:"En eller två motionsbanor"}]);
 assert.equal(hoursFor(s,s.hours[0],"2027-01-03"),null);
 assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-12"),[{start:960,end:1200}]);
 assert.throws(()=>parse(html.replace("Nyårshelgen: Stängt","Nyårshelgen: 11-15")),/Unrecognized Vilhelmina/);
});
