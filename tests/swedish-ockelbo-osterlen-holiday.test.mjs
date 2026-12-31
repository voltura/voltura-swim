import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
const today="2026-12-31",stamp=today+"T12:00:00Z";
const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const tr=cells=>"<tr>"+cells.map(c=>"<td>"+c+"</td>").join("")+"</tr>";
const row=(label,times,labels)=>tr([label,times.join("<br>"),labels.join("<br>")]);
const regular="<main><h1>Ockelbo simhall</h1><p>Entrén, insläpp och ångbastun stänger 30 minuter innan simhallen stänger.</p><table><caption>Ordinarie öppettider</caption>"+
days.map(d=>tr([d,"10:00–18:00","Allmänt"])).join("")+"</table></main>";
const holiday='<link rel="canonical" href="/kommun--politik/kontakta-oss/andrade-oppettider"><main><h1>Öppettider under jul- och nyårshelgerna</h1><p>Publicerad: 21 december 2026</p><table><caption>Simhallen</caption>'+
tr(["Datum","Öppettider","Tillgänglighet"])+
row("Julafton",["07:00–12:00"],["Allmänt"])+row("Juldagen",["07:00–12:00"],["Allmänt"])+row("Annandag jul",["07:00–12:00"],["Allmänt"])+
row("Måndag 28 december",["14:00–17:0"],["Allmänt"])+row("Tisdag 29 december",["09:00–13:00","13:00–15:00"],["Allmänt","Motionssim"])+
row("Onsdag 30 december",["Stängt"],[])+row("Nyårsafton",["09:00–12:00","13:00–15:00","15:00–18:00"],["Allmänt","Motionssim","Allmänt"])+
row("Nyårsdagen",["13:00–15:00","15:00–18:00"],["Motionssim","Allmänt"])+row("Lördag 2 januari",["09:00–11:00","11:00–14:00"],["Motionssim","Allmänt"])+
row("Måndag 4 januari",["14:00–17:00"],["Motionssim"])+row("Trettondags afton",["09:00–13:00","13:00–15:00"],["Allmänt","Motionssim"])+
row("Trettondag jul",["Stängt"],[])+row("Torsdag 7 januari",["09:00–12:00","14:30–17:00"],["Allmänt","Allmänt","Motionssim"])+
row("Fredag 8 januari",["13:00–15:00","15:00–18:00"],["Motionssim","Allmänt"])+row("Lördag 9 januari",["09:00–11:00","11:00–14:00"],["Motionssim","Allmänt"])+"</table></main>";
const expected=[
["Onsdag 23 december","11.00–17.00"],["Tors–fre 24–25 december","STÄNGT"],["Lördag 26 december","11.00–17.00"],["Söndag 27 december","11.00–17.00"],
["Måndag 28 december","11.00–20.00"],["Tisdag 29 december","11.00–20.00"],["Onsdag 30 december","11.00–20.00"],["Tors–fre 31 december–1 januari","STÄNGT"],
["Lördag 2 januari","11.00–17.00"],["Söndag 3 januari","11.00–17.00"],["Måndag 4 januari","11.00–20.00"],["Tisdag 5 januari","11.00–17.00"],
["Onsdag 6 januari","11.00–17.00"],["Torsdag 7 januari","11.00–20.00"],["Fredag 8 januari","11.00–20.00"]];
const holidayTable=expected.map(([name,time])=>tr([name+time,time==="STÄNGT"?time:time.replace("17.00","16.30").replace("20.00","19.30"),
time==="STÄNGT"?time:(name.startsWith("Tisdag 5")?"11.00–-16.30":time.replace("17.00","16.30").replace("20.00","19.30"))])).join("");
const osterlen='<meta name="DC.modified" content="2026-12-28"><main><h1>Öppettider</h1><h2>Jullovet 23 december–8 januari:</h2>'+
'<table>'+tr(["Veckodag","25-bassäng","Kombibassäng"])+holidayTable+'</table><h3>Övrig information gällande jullovet:</h3><ul>'+
'<li>Hinderbanan kommer att finnas i 25-metersbassängen under hela lovet med undantag för onsdagar.</li><li>Kombibassängens djup kommer att vara inställt på 130 cm från kl. 15.00 på onsdagar. Övrig tid 85 cm.</li>'+
'<li>Morgonsim erbjuds som vanligt måndag, onsdag och fredag (inte 25 december och 1 januari) kl. 06.10–08.00.</li><li>Motionssim erbjuds som vanligt onsdagar 18.00–19.30 och lördagar 09.00–11.00</li></ul>'+
'<p>Entrén låses 30 minuter före bassängerna stänger.</p><p>Badkassan är obemannad under morgonsim så besökare måste ha ett kort (års-, termins-, eller klippkort) eller förköpt dagsbiljett.</p><h2>Öppettider för simhallen</h2><table>'+tr(["Veckodag","25m-bassäng","Kombibassäng","Reception"])+days.map(d=>tr([d,"13.00–19.30","13.00–19.30","13.00–19.30"])).join("")+'</table></main>';
test("Ockelbo extracts only swimming table from grouped municipal holiday service page",()=>{
 const v=venues.find(v=>v.id==="ockelbo-simhall");
 const parse=html=>parseRegistered(v,regular,regular,today,stamp,undefined,undefined,html).sections[0];
 const s=parse(holiday),[entry,swim]=s.hours;
 assert.deepEqual(hoursFor(s,swim,today),[{start:540,end:720,note:"Allmänt"},{start:780,end:900,note:"Motionssim"},{start:900,end:1080,note:"Allmänt"}]);
 assert.deepEqual(hoursFor(s,entry,today),[{start:540,end:690},{start:780,end:1050}]);
 assert.deepEqual(hoursFor(s,swim,"2027-01-06"),[]);
 assert.equal(hoursFor(s,swim,"2027-01-03"),null);
 assert.equal(hoursFor(s,swim,"2026-12-28"),null);
 assert.match(hoursFor(s,swim,"2027-01-07")[0].note,/inte bekräftad/);
 assert.equal(hoursFor(parse(undefined),swim,today),null);
 assert.throws(()=>parse(holiday.replace("<caption>Simhallen","<caption>Biblioteket")),/Unrecognized Ockelbo/);
});
test("Österlen public holiday table applies each basin's actual windows, closure and early ticket terms",()=>{
 const v=venues.find(v=>v.id==="osterlenbadet"),s=parseRegistered(v,osterlen,osterlen,today,stamp).sections[0],[lap,warm,entry]=s.hours;
 for(const d of [today,"2027-01-01"])for(const group of s.hours)assert.deepEqual(hoursFor(s,group,d),[]);
 assert.deepEqual(hoursFor(s,warm,"2027-01-05"),[{start:660,end:990}]);
 assert.deepEqual(publicHoursFor(s,lap,"2027-01-06"),[{start:660,end:960}]);
 assert.equal(hoursFor(s,lap,"2027-01-04")[0].note,"Morgonsim – förköpt biljett eller giltigt kort");
 assert.equal(hoursFor(s,entry,"2027-01-04")[0].start,660);
 assert.equal(hoursFor(s,lap,"2027-01-06").at(-1).end,990);
});
