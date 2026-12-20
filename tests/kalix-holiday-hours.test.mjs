import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { kalixHoliday, kalixHoursUrl } from "../scripts/kalix-holiday-hours.mjs";
const dates = ["Måndag 21/12","Tisdag 22/12","Onsdag 23/12","24/12 Julafton","25/12 Juldagen","26/12 Annandag jul","Söndag 27/12",
  "Måndag 28/12","Tisdag 29/12","Onsdag 30/12","31/12 Nyårsafton","1/1 Nyårsdagen","Lördag 2/1","Söndag 3/1","Måndag 4/1",
  "5/1 Trettondagsafton","6/1 Trettondagen","Torsdag 7/1","Fredag 8/1","Lördag 9/1","Söndag 10/1"];
const fixture = '<main><div><h3>Julens öppettider – SportCity</h3><p>21 december 2026 – 10 januari 2027</p>' +
  '<h4>Morgonsim kl 06.00–08.00 22 december, 29 december och 7 januari.</h4>' +
  '<h4>Kvällssim kl 20.00–21.00 21 december, 28 december, 4 januari och 7 januari.</h4>' +
  '<p>Inget morgonsim eller kvällssim på röda dagar.</p><table><tr><th>Datum</th><th>Bad</th><th>Gym</th></tr>' +
  dates.map(d => '<tr><td>'+d+'</td><td>09.00–12.00</td><td>06.00–21.00</td></tr>').join('') + '</table></div></main>';
test("Kalix covers exactly the published holiday days without projecting lap sessions",()=>{
 const run=(page=fixture,today="2026-12-13")=>kalixHoliday(load(page), kalixHoursUrl,today);
 const rows=run();assert.equal(rows.length,21);
 assert.deepEqual(run(fixture.replace("Julens öppettider – SportCity","Julens öppettider")), rows);
 assert.throws(()=>run(fixture.replace("21 december 2026 – 10 januari 2027","21 december 2025 – 10 januari 2026")), /Incomplete/);
 const jan7=rows.find(x=>x.date==="2027-01-07");
 assert.deepEqual(jan7.pool,[{start:540,end:720}]);assert.deepEqual(jan7.gym,[{start:360,end:1260}]);
 assert.deepEqual(jan7.lap,[{start:360,end:480,note:"Morgonsim"},{start:1200,end:1260,note:"Kvällssim"}]);
 assert.deepEqual(rows.find(x=>x.date==="2027-01-06").lap,[]);
 assert.throws(()=>run(fixture.replace("Söndag 10/1","Söndag 9/1")),/Unexpected date/);
 assert.throws(()=>run(fixture.replace("Gym</th>","Besök</th>")),/Incomplete/);
 assert.deepEqual(run(fixture,"2027-01-11"),[]);
});
