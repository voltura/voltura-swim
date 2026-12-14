import test from "node:test";
import assert from "node:assert/strict";
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
import venues from "../data/registered-venues.json" with {type:"json"};
const venue=venues.find(x=>x.id==="osterlenbadet"),day="2026-12-13";
const table='<table><tr><th>Dag</th><th>25m bassängen</th><th>Kombibassäng</th><th>Reception</th></tr>'+
 ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d=>'<tr><td>'+d+'</td><td>12:00–18:00</td><td>12:00–16:00</td><td>11:00–17:00</td></tr>').join("")+'</table>';
function read(row) {return parseRegistered(venue,'<meta name="DC.modified" content="2026-12-11"><main>'+table+'<p>'+row+'</p></main>',undefined,day,day+'T06:55:00Z').sections[0];}
test("Österlenbadet closes only the announced pool and date, not the lap pool or reception",()=>{
 const a=read('Kombibassängen är stängd hela dagen tisdagen den 15/12.');
 const [lap,combo,desk]=a.hours,d='2026-12-15';
 assert.deepEqual(hoursFor(a,combo,d),[]);
 assert.deepEqual(hoursFor(a,lap,d),[{start:720,end:1080}]);
 assert.deepEqual(hoursFor(a,desk,d),[{start:660,end:990}]);
 const b=read('Kombibassängen är stängd hela dagen onsdagen den 15/12.');
 assert.deepEqual(hoursFor(b,b.hours[1],d),[{start:720,end:960}]);
});
