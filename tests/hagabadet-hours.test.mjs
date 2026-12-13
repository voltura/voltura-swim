import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { registerHooks } from "node:module";

registerHooks({ resolve(specifier, context, next) {
  try { return next(specifier, context); } catch (error) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/iu.test(specifier)) return next(specifier + ".ts", context);
    throw error;
  }
} });
const { hagabadetHours } = await import("../scripts/hagabadet-hours.mjs");
const { hoursFor } = await import("../src/availability.ts");
const { default: venues } = await import("../data/registered-venues.json", { with: { type: "json" } });
const faqUrl = "https://www.hagabadet.se/tjanster/purespa-entre/";
const checkedAt = "2026-12-13T01:38:41.778Z";
const faq = `<link rel="canonical" href="${faqUrl}">
<main><h1>PureSpa Entré</h1><p>Ja, förboka alltid ditt besök oavsett om det är behandling eller endast spa.</p>
<p>Öppettiderna för dagspa varierar mellan våra olika oaser. <a href="https://www.hagabadet.se/oppettider/">Se öppettider här</a>.</p></main>`;
const holidays = [
  ["Julafton 24/12:", "10.00 – 14.00"], ["Juldagen 25/12:", "10.00 – 18.00"],
  ["Nyårsafton 31/12:", "10.00 – 16.00"], ["Nyårsdagen 1/1 – STÄNGT:", "–"],
  ["Onsdag 6/1:", "10.00 – 18.00"], ["Lördag 23 jan:", "09.30 – 15.30"],
  ["Måndag 21/12:", "09.00 – 22.00"], ["Tisdag 22/12:", "07.00 – 22.00"],
  ["Onsdag 23/12:", "08.00 – 20.00"], ["Måndag 28/12:", "09.00 – 22.00"],
  ["Tisdag 29/12:", "07.00 – 22.00"], ["Onsdag 30/12:", "09.00 – 22.00"],
];
const venue = venues.find(v => v.id === "hagabadet-alvstranden");
const source = {url:venue.hoursUrl, checkedAt};
const rows = records => records.map(([label, value]) =>
  `<div class="flex justify-between"><span>${label}</span><span>${value}</span></div>`).join("");
const html = `<link rel="canonical" href="${source.url}"><main><h1>Välkommen till Hagabadet Älvstranden</h1>
<div id="alvstranden"></div><div id="haga">${rows([["Måndag:", "00.00 – 23.00"]])}</div>
<div id="alvstranden"><a href="#venue-days">Öppettider</a><a href="#venue-diff">Avvikande öppettider</a>
<div id="venue-days">${rows(["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"]
  .map(day=>[day+":","10.00 – 18.00"]))}</div>
<div id="venue-diff">${rows(holidays)}</div></div></main>`;
const parse = (input = html, booking = faq, date = "2026-12-13") =>
  hagabadetHours(load(input), venue, source, date, load(booking));

test("Hagabadet keeps the specific booked venue, holiday dates and New Year closure", () => {
  const parsed = parse();
  const [group] = parsed.hours;
  assert(group.facilityOnly && !group.bookingSlots);
  assert.equal(parsed.exceptions.length,12);
  const section = { ...parsed, reservationOnly:true, notices:[], sources:{hours:source} };
  assert.deepEqual(hoursFor(section,group,"2026-12-22"),[{start:420,end:1320,restricted:true,publicBookable:true}]);
  assert.deepEqual(hoursFor(section,group,"2027-01-01"),[]);
  assert.equal(parsed.closure.from, "2027-01-01");
  assert.deepEqual(hoursFor(section,group,"2026-12-27"),[{start:600,end:1080,restricted:true,publicBookable:true}]);
  const future = parse(html,faq,"2027-01-24");
  assert.equal(future.exceptions.length,0);
  assert.equal(future.closure,undefined);
});

test("Hagabadet rejects a different year marker, missing booking proof, or ambiguous hours", () => {
  assert.throws(()=>parse(html.replace("Onsdag 6/1", "Torsdag 6/1")),/edition/u);
  assert.throws(()=>parse(html.replace("Lördag 23 jan", "Onsdag 6/1")),/edition/u);
  assert.throws(()=>parse(html,faq.replace("förboka alltid","drop-in")),/admission/u);
  assert.throws(()=>parse(html.replace("href=\"#venue-diff\"","href=\"#other\"")),/tab/u);
  assert.throws(()=>parse(html.replace("Måndag:", "Onsdag:").replace("Måndag:", "Fredag:")),/weekday/u);
  assert.throws(()=>parse(html.replace("1/1 – STÄNGT:", "1/1:")),/edition/u);
});
