import { test } from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { addDays, availability, weekday } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";

const venue = venues.find(item => item.id === "nybro-simhall");
const date = "2026-12-12", stamp = date + "T13:56:04Z";
const closeDays = new Set(["2026-12-26", "2027-01-01"]);
const names = { "2026-12-24": "Julafton", "2026-12-25": "Juldagen", "2026-12-26": "Annandag jul",
  "2026-12-31": "Nyårsafton", "2027-01-01": "Nyårsdagen", "2027-01-05": "Trettondagsafton tisdag", "2027-01-06": "Trettondedag jul onsdag" };
const booking = '<p><a href="https://nybrosimhall.goactivebooking.com/service-categories/3"><strong>Boka badpass</strong></a></p>';
const faq = (label, content) => `<button class="faq-button">${label}</button><div class="faq_answer">${content}</div>`;
const holiday = Array.from({ length: 21 }, (_, index) => {
  const d = addDays("2026-12-21", index);
  const title = names[d] ?? weekdays[weekday(d)];
  const heading = `<p><span><strong>${title} ${Number(d.slice(8))}/${Number(d.slice(5, 7))}</strong></span></p>`;
  const block = d === "2026-12-21" ? "<p>Badpass 1 kl. 10:00-17:30</p><p>Drop in mellan kl. 17:30-19:00</p><p>Receptionen har lunchstängt mellan 17:40-17:50</p>" + booking
    : closeDays.has(d) ? "<p>STÄNGT</p>" : "<p>Badpass 1 kl. 10:00-15:00</p>" + booking;
  return (index % 7 === 0 ? "<h2>Vecka " + [52, 53, 1][index / 7] + "</h2>" : "") + heading + block + "<hr>";
}).join("");
const weekly = weekdays.map(day => "<p>" + day + ": 12:00–15:00</p>").join("");
const html = `<link rel="canonical" href="${venue.hoursUrl ?? venue.url}"><main id="mainContent"><h1>Öppettider</h1>
  <ul><li>Kassan stänger 60 minuter innan badet.</li></ul>
  ${faq("Receptionstider", weekly)}${faq("Familjebad", weekly)}
  ${faq("Stora bassängen", "<h3>Motionssim</h3>" + weekly + "<h3>Frisim</h3>" + weekly)}
  ${faq("Avvikande tider", "<p>Juldagen 25 december: 10:00–14:00</p><p>Annandag jul 26 december: Stängt</p><h2>2027</h2>")}
  ${faq("Jullovs öppettider v.53-1", holiday)}</main>`;
const parse = (input, at = date) => parseRegistered(venue, input, undefined, at, stamp);

test("Nybro separates holiday drop-in, the admission cutoff, and passes", () => {
  const f = parse(html), s = f.sections[0];
  const override = (day, label) => s.exceptions.find(row => row.from === day && row.label === label);
  const detailed = "Simhallens avvikande tider";
  assert.deepEqual(override("2026-12-21", detailed).intervals, [{ start: 1050, end: 1140 }]);
  assert.deepEqual(override("2026-12-21", "Reception").intervals, [{ start: 1050, end: 1060 }, { start: 1070, end: 1080 }]);
  assert.equal(override("2026-12-24", detailed).unconfirmed, true);
  assert.equal(override("2026-12-25", detailed).unconfirmed, true);
  assert.deepEqual(override("2026-12-26", detailed).intervals, []);
  assert.deepEqual(override("2027-01-01", detailed).intervals, []);
  assert.match(s.notices.find(n => n.from === "2026-12-24").text, /Bokningsbara badpass: 10:00–15:00/u);
  const kind = minute => availability(f, new Date(stamp), true, [s], { date: "2026-12-21", minute }).kind;
  assert.equal(kind(1055), "open");
  assert.notEqual(kind(1065), "open");
  assert.notEqual(kind(1080), "open");
});

test("Nybro does not apply the reviewed edition if missing, shifted or expired", () => {
  assert.throws(() => parse(html.replace("Jullovs öppettider v.53-1", "Jullovsarkiv")), /Missing reviewed Nybro/u);
  assert.throws(() => parse(html.replace("<h2>2027</h2>", "<h2>2028</h2>")), /Missing reviewed Nybro/u);
  assert.throws(() => parse(html.replace("Vecka 53", "Vecka 1")), /Unexpected Nybro holiday week/u);
  const out = parse(html, "2027-12-12").sections[0];
  assert.ok(!out.notices.some(n => n.text.startsWith("Bokningsbara badpass:")));
});

test("Nybro current holiday board permits only an elapsed prefix of the first surviving week", ()=>{
 const row=holiday.match(/<p><span><strong>lördag 2\/1<\/strong><\/span><\/p>/iu);assert.ok(row);
 const partial="<h2>Vecka 53</h2>"+holiday.slice(row.index);
 const remaining=html.replace(holiday,partial);
 const s=parse(remaining,"2027-01-02").sections[0];
 assert.ok(s.notices.some(n=>n.from==="2027-01-02"&&n.text.includes("Bokningsbara badpass")));
 assert.ok(s.notices.some(n=>n.from==="2027-01-10"&&n.text.includes("Bokningsbara badpass")));
 assert.throws(()=>parse(remaining,"2027-01-01"),/Unexpected Nybro holiday date/);
 const missing=remaining.replace(/<p><span><strong>söndag 3\/1<\/strong><\/span><\/p>.*?<hr>/iu,"");
 assert.throws(()=>parse(missing,"2027-01-02"),/Unexpected Nybro holiday week|Unexpected Nybro holiday date/);
});


test("Nybro retains exact current early lap-only start as a dated visitor note, without inventing ending or walk-in",()=>{
 const row=holiday.match(/<p><span><strong>lördag 2\/1<\/strong><\/span><\/p>/iu);assert.ok(row);
 const partial="<h2>Vecka 53</h2>"+holiday.slice(row.index);
 const remaining=html.replace(holiday,partial).replace(row[0],row[0]+"<p>Endast mottionssim från kl. 09:00</p>");
 const s=parse(remaining,"2027-01-02").sections[0];
 assert.ok(s.notices.some(n=>n.from==="2027-01-02"&&n.text.includes("Endast motionssim från kl. 09.00")));
 assert.throws(()=>parse(remaining.replace("09:00","10:00"),"2027-01-02"),/Unrecognized Nybro holiday row/);
});
