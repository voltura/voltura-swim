import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { osterasChristmas } from "../scripts/osteras-christmas.mjs";

const days = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const table = (change = text => text) => '<main><p>Uppdaterad: 8 december 2026</p>' +
  '<h2 id="h-Vecka5253Motionsbassangen">Vecka 52−53: Motionsbassängen</h2>' +
  '<div id="svid12_27cf874d1a230fb5930152b2"><table>' +
  Array.from({length:14}, (_, i) => {
    const date = i < 11 ? (i + 21) + '/12' : (i - 10) + '/1';
    const value = [3,4,10,11].includes(i) ? 'Stängt' : i === 7 ?
      '06:30–19:00<br>(Bastu 06:30–09:00)<br>Endast öppet för hinderbana 11:00–17:00' : '11:00–17:00';
    return '<tr><td>' + days[i % 7] + ' ' + date + '</td><td>' + change(value) + '</td></tr>';
  }).join('') + '</table></div></main>';

test("Österåsbadet holiday lap dates cross the year and do not treat obstacle play as lane access", () => {
  const values = osterasChristmas(load(table()), "2026-12-13", "Motionsbassängen");
  assert.equal(values.length,14);
  assert.deepEqual(values[7], { date:"2026-12-28", intervals:[{ start:390, end:660 }, { start:1020, end:1140 }] });
  assert.deepEqual(values.filter(x=>!x.intervals.length).map(x=>x.date), ["2026-12-24","2026-12-25","2026-12-31","2027-01-01"]);
  assert.deepEqual(osterasChristmas(load(table()), "2027-01-04", "Motionsbassängen"), []);
  assert.throws(() => osterasChristmas(load(table().replace("Måndag 21/12","Tisdag 21/12")), "2026-12-13", "Motionsbassängen"), /Unexpected date/);
  assert.deepEqual(osterasChristmas(load(table().replace("8 december", "14 december")), "2026-12-16", "Motionsbassängen"),
    osterasChristmas(load(table()), "2026-12-16", "Motionsbassängen"));
  assert.throws(() => osterasChristmas(load(table().replace("8 december 2026","8 december 2025")), "2026-12-13", "Motionsbassängen"), /Unconfirmed/);
  assert.throws(() => osterasChristmas(load(table(x=>x.replace("hinderbana 11:00–17:00","hinderbana"))), "2026-12-13", "Motionsbassängen"), /restriction/);
});
