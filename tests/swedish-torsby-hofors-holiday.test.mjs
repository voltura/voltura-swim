import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered,fetchRegisteredExceptions} from "../scripts/registered.mjs";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
const today="2026-12-31",stamp=today+"T12:00:00Z";
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const torsby="<main><h1>TorsbyBadet</h1><h3>Under jul- och nyårshelgerna gäller följande öppettider:</h3><p>"+
  ["23-25/12 är badet STÄNGT","26 & 27/12 öppet 10-15","28/12 öppet 14-20","29 & 30/12 öppet 12-20","31/12 & 1/1 STÄNGT","2 & 3/1 öppet 10-15","4/1 öppet 14-20","5/1 öppet 12-20","6/1 öppet 10-15"].join("<br>")+"</p>"+
  "<table><caption>Öppettider högsäsong simhallen (5 oktober 2026 - 2 maj 2027)</caption>"+
  days.map(day=>"<tr><td>"+day+"</td><td>12.00–20.00</td></tr>").join("")+"</table>"+
  "<p>Torsdagar mellan 18.00 - 20.00 har vi motionssim/vuxensim vilket innebär att vi har en åldersgräns så man måste var 18 år för att komma in och simma.</p>"+
  "<p>Entré, entrékassa och cafeteria stänger 30 minuter före badets stängning.</p></main>";
const hofors=venues.find(v=>v.id==="hoforshallens-simhall");
const path="/download/18.5a9241401a254001f34541/1797849010038/Hoforshallen%202652%20ny.pdf";
const pdf=new URL(path,hofors.url).href;
const main="<main><h1>Hoforshallen Simhall</h1><p>2026-12-21</p><a href='"+path+"'>Öppettider för simhallen Pdf, 933.4 kB, öppnas i nytt fönster.</a><table><caption>Öppettider Simhallen</caption>"+
  days.map(day=>"<tr><td>"+day+"</td><td>10–17 Bad för alla</td></tr>").join("")+"</table></main>";
// Synthetic text-only witness, not a downloaded PDF or raw capture.
const poster=["JUL & NYÅR I SIMHALLEN","Hinderbanan är i hela lovet!","Lördag 2/1 10-17 Bad för alla","Söndag 3/1 Öppet för bokningar",
"Måndag 4/1 Öppet för bokningar","Tisdag 5/1 14-20 Bad för alla","Trettondagjul Onsdag 6/1 - STÄNGT","Torsdag 7/1 Öppet för bokningar",
"Fredag 8/1 14-19 Bad för alla","Lördag 9/1 10-17 Bad för alla","Söndag 10/1 Öppet för bokningar",
"Tisdag 22/12 06-08 Sista morgonsim för i år. (Startar igen 12/1 ) 14-18 Bad för alla 18-20 Endast motionssim",
"Onsdag 23/12 14-18 Bad för alla","Julafon Torsdag 24/12 08-12 – Bad för alla","Juldagen Fredag 25/12 - Annandagen Lördag 26/12 – STÄNGT",
"Söndag 27/12 Öppet för bokningar","Måndag 28/12 Öppet för bokningar","Tisdag 29/12 14-20 Bad för alla","Onsdag 30/12 14-20 Bad för alla",
"Nyårsafton Torsdag 31/12 och Nyårsdagen Fredag 1/1 – STÄNGT"].join(" ");
test("Torsby holiday public swim and entry override high-season opening, including exact New Year closure",()=>{
 const v=venues.find(v=>v.id==="torsbybadet"),s=parseRegistered(v,torsby,torsby,today,stamp).sections[0],[swim,entry]=s.hours;
 for(const d of ["2026-12-31","2027-01-01"])for(const group of [swim,entry])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-01-06"),[{start:600,end:900}]);
 assert.deepEqual(publicHoursFor(s,swim,"2027-01-06"),[{start:600,end:870}]);
 assert.equal(hoursFor(s,swim,"2027-01-07").at(-1).restricted,true);
 assert.throws(()=>parseRegistered(v,torsby.replace("31/12 & 1/1 STÄNGT","31/12 öppet"),torsby,today,stamp),/Unrecognized Torsby/);
});
test("Hofors valid holiday PDF closes public swimming and distinguishes rental-only dates",async()=>{
 const parse=text=>parseRegistered(hofors,main,main,today,stamp,JSON.stringify({text,url:pdf})).sections[0];
 const s=parse(poster),[entry,swim]=s.hours;
 for(const d of ["2026-12-31","2027-01-01","2027-01-04","2027-01-06"])for(const group of [swim,entry])assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,swim,"2027-01-05"),[{start:840,end:1200,note:"Bad för alla"}]);
 assert.equal(hoursFor(s,entry,"2027-01-05"),null);
 assert.match(s.notices.find(n=>n.from==="2027-01-04").text,/Endast bokningar/);
 assert.equal(s.statusRequired,true);
 assert.throws(()=>parse(poster.replace("Nyårsdagen Fredag 1/1 – STÄNGT","Nyårsdagen Fredag 1/1 öppet")),/Unrecognized Hofors/);
 let fetched=false;
 await assert.rejects(()=>fetchRegisteredExceptions(hofors,async url=>{if(url===hofors.exceptionsUrl)return main.replace(path,"/other.pdf");fetched=true;throw Error("unexpected");}),/Missing verified Hofors/);
 assert.equal(fetched,false);
});
