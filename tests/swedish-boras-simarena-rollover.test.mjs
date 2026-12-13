import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with {type:"json"};
import {parseRegistered} from "../scripts/registered.mjs";
import {hoursFor} from "../src/availability.ts";
const v=venues.find(x=>x.id==="boras-simarena");
const today="2026-12-13";
const ordinary='<main class="pagecontent"><ul>'+
  ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"]
    .map(d=>'<li>'+d+': 06.00-20.00</li>').join("")+'</ul></main>';
const rows=[
 ["16/12","onsdag","Klubbmästerskap","6.04 - 15.00"],
 ["24/12","torsdag","Julafton","Stängt"],
 ["1/1","fredag","Nyårsdagen","Stängt"],
 ["5/1","tisdag","Trettondagsafton","6.30 - 16.00"],
 ["6/1","onsdag","Trettondedag Jul","Stängt"],
];
const fixture='<main class="pagecontent"><table><thead><tr><th>Datum</th><th>Veckodag</th><th>Aktivitet</th><th>Öppettid</th></tr></thead><tbody>'+
  rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join("")+'</tr>').join("")+
  '</tbody></table><p>Senast ändrad: 9 december, 2026</p></main>';
const run=(edition=fixture,day=today,prior)=>parseRegistered(v,ordinary,undefined,day,day+'T06:00:00Z',edition,prior).sections[0];

test("Borås Simarena keeps the published 06:04 and resolves January by edition and weekday",()=>{
 const s=run();const pool=s.hours[0];
 for(const d of ["2026-12-24","2027-01-01","2027-01-06"])assert.deepEqual(hoursFor(s,pool,d),[],d);
 assert.equal(hoursFor(s,pool,"2026-12-16")[0].start,364);
 assert.equal(hoursFor(s,pool,"2027-01-05")[0].start,390);
 assert.ok(s.notices.find(n=>n.from==="2027-01-05"&&n.text==="Trettondagsafton"));
 assert.ok(!s.exceptions.some(e=>e.from.startsWith("2026-01")));
 assert.throws(()=>run(fixture.replace("<td>tisdag</td>","<td>onsdag</td>")),/Conflicting Borås Simarena/);
 assert.throws(()=>run(fixture.replace("9 december, 2026","datum okänt")),/Missing Borås Simarena/);
 const latest=run(fixture,"2027-01-02",s);
 assert.ok(latest.exceptions.some(e=>e.from==="2027-01-05"));
});
