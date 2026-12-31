import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor,publicHoursFor} from "../src/availability.ts";
const today="2026-12-31",stamp=today+"T12:00:00Z";
const table=(header,rows)=>"<table>"+[header,...rows].map(row=>"<tr>"+row.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</table>";
const closed=label=>[label,"Stängt",""], lap=(label,time="06:30-08:00")=>[label,"Motionssim",time], all=(label,time="10:00-14:00")=>[label,"Allmänbad med hinderbana",time], group=(label,time="14:45-15:30")=>[label,"Vattenträning",time];
const wk52=[lap("Måndag 21/12"),lap("Tisdag 22/12"),all(""),lap("Onsdag 23/12"),closed("Torsdag 24/12"),closed("Fredag 25/12"),all("Lördag 26/12"),group("Söndag 27/12"),all("","15:30-18:30")];
const wk53=[lap("Måndag 28/12"),lap("Tisdag 29/12"),all(""),lap("Onsdag 30/12"),closed("Torsdag 31/12"),closed("Fredag 1/1"),closed("Lördag 2/1"),group("Söndag 3/1"),all("","15:30-18:30")];
const wk1=[lap("Måndag 4/1"),all(""),lap("Tisdag 5/1"),closed("Onsdag 6/1"),lap("Torsdag 7/1"),lap("","20:00-22:00"),lap("Fredag 8/1"),all("","15:00-19:30"),group("","16:00-16:45"),closed("Lördag 9/1"),group("Söndag 10/1"),all("","15:30-18:30")];
const regular=(name,rows)=>'<div class="sv-text-portlet"><button>'+name+'</button>'+table(["Dag","Aktivitet","Tid"],rows)+'</div>';
const page="<main><h1>Öppettider simhallar</h1><h2>Avvikande öppettider V 52 - V 1</h2><h3>Ronneby simhall</h3><h3>V 52</h3>"+table(["Dag","Ativitet","Tid"],wk52)+
"<h3>V 53</h3>"+table(["Dag","Ativitet","Tid"],wk53)+"<h3>V 1</h3>"+table(["Dag","Aktivitet","Dag"],wk1)+
"<h3>Kallinge simhall</h3><h3>V 52-1</h3>"+table(["Dag","Aktivitet","Tid"],[closed("Torsdag 24/12"),closed("Torsdag 31/12"),["Torsdag 7/1","Pensionärsbad","15:45-16:45"]])+
regular("Ronneby simhall",[lap("Torsdag","20:00-22:00")])+regular("Kallinge simhall",[["Torsdagar","Pensionärsbad","15:45-16:45"]])+"<p>Uppdaterad: 2026-12-22</p></main>";
const price="<main><h2>Entrépris</h2><p>Kassan stänger 45 minuter före badets stängningstid.</p></main>";
const parse=(id,html=page)=>parseRegistered(venues.find(v=>v.id===id),html,html,today,stamp,undefined,undefined,price).sections[0];
test("Shared Ronneby Christmas source scopes all dates by facility and preserves cutoff",()=>{
 const r=parse("ronneby-simhall"),k=parse("kallinge-simhall");
 for(const s of [r,k])for(const group of s.hours)assert.deepEqual(hoursFor(s,group,today),[]);
 assert.deepEqual(hoursFor(r,r.hours[0],"2027-01-04"),[{start:390,end:480,note:"Motionssim"},{start:600,end:840,note:"Allmänbad med hinderbana"}]);
 assert.deepEqual(hoursFor(r,r.hours[1],"2027-01-04"),[{start:390,end:435},{start:600,end:795}]);
 assert.deepEqual(hoursFor(r,r.hours[0],"2027-01-08"),[{start:390,end:480,note:"Motionssim"},{start:900,end:1170,note:"Allmänbad med hinderbana"}]);
 assert.deepEqual(hoursFor(k,k.hours[0],"2027-01-07"),[{start:945,end:1005,note:"Pensionärsbad",restricted:true}]);
 assert.deepEqual(publicHoursFor(k,k.hours[0],"2027-01-07"),[{start:945,end:960,note:"Pensionärsbad",restricted:true}]);
 assert.deepEqual(hoursFor(k,k.hours[0],"2027-01-04"),[]);
 assert.throws(()=>parse("ronneby-simhall",page.replace("Torsdag 31/12","Fredag 31/12")),/Conflicting Ronneby/);
});
