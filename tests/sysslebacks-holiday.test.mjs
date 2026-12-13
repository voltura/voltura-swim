import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { sysslebacksHoliday } from "../scripts/sysslebacks-holiday.mjs";

const names = ["Måndag","Tisdag","Onsdag","Julafton","Juldagen","Annandag jul","Söndag","Måndag","Tisdag","Onsdag","Nyårsafton","Nyårsdagen","Lördag"];
const edition = '<main><table><caption>Öppettider i jul och nyår 2026</caption><tr><th>Dag</th><th>Tid</th></tr>' +
  names.map((name,i) => {
    const date = i < 11 ? (21+i) + " december" : (i-10) + " januari 2027";
    const text = i===1 ? " (med mys-sim från 18 år kl. 15.00-16.00)" : "";
    const hours = [3,4,6,10,11].includes(i) ? "stängt" : [5,12].includes(i) ? "10.00 - 14.00" : "16.00 - 20.00";
    return "<tr><td>"+name+" "+date+text+"</td><td>"+hours+"</td></tr>";
  }).join("") + '<tr><td>Bassängerna stänger 30 minuter innan anläggningen stänger.</td><td></td></tr></table></main>';

test("Sysslebäcksbadet’s exact holiday edition keeps the water-out and adult session separate", () => {
  const values = sysslebacksHoliday(load(edition), "2026-12-13", 30);
  assert.equal(values.length,13);
  assert.deepEqual(values[1], { date:"2026-12-22", intervals:[{ start:960,end:1170 }], mys:true });
  assert.deepEqual(values.at(-1), { date:"2027-01-02", intervals:[{ start:600,end:810 }], mys:false });
  assert.deepEqual(values.filter(x=>!x.intervals.length).map(x=>x.date), ["2026-12-24","2026-12-25","2026-12-27","2026-12-31","2027-01-01"]);
  assert.throws(() => sysslebacksHoliday(load(edition.replace("Lördag 2 januari 2027","Söndag 2 januari 2027")), "2026-12-13", 30), /Unexpected date/);
  assert.throws(() => sysslebacksHoliday(load(edition), "2026-12-13", 45), /Incomplete/u);
  assert.deepEqual(sysslebacksHoliday(load(edition), "2027-01-03",30),[]);
});
