import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { tanumHorisontHours } from "../scripts/tanum-horisont-hours.mjs";

const domain = "https://tanumstrand.se/";
const url = domain + "oppettider-priser/";
const christmasUrl = domain + "paket/julaftonspaket/";
const newYearUrl = domain + "paket/nyarspaket/";
const page = (url, body) => `<head><link rel="canonical" href="${url}"></head><body>${body}</body>`;
const standard = page(url, `<main id="content"><h1>Öppettider &amp; Priser</h1>
<p>SPA Horisont är öppet året om och öppettiderna varierar efter säsong. Vi tar emot drop in i mån av plats, men vi rekommenderar varmt att du förbokar din SPA-entré innan ankomst.</p>
<div class="elementor-widget-container"><p>Öppettider alla dagar om året:</p>
<p>Kl 9.00-11.30</p><p>Kl. 11.30-14.00</p><p>Kl 14.30-17.00</p><p>Kl 17.30-20.00</p>
<p>Fre och lör från 1 oktober 2026 till 18 juni 2027 – Nightspa kl 17.30-23.00</p></div></main>`);
const holiday = (heading, time) => `<h6>${heading}</h6><ul><li>SPA Horisont öppet 09.00-${time} – Drop in eller förboka för spa.</li><li>Stora Blå öppet 09.00-21.00</li></ul>`;
const christmas = page(christmasUrl, "<h1>Julaftonspaket</h1>" +
  holiday("Onsdag 23 december:", "23.00") + holiday("Torsdag 24 december:", "16.00") + holiday("Fredag 25 december:", "20.00"));
const newYear = page(newYearUrl, `<h3>Välkommen att fira in 2027 med oss på TanumStrand!</h3><h6>Alla dagar:</h6>
<ul><li>SPA Horisont öppet 09.00-20.00 och på nyårsdagen till 23.00 – Drop in eller förboka för spa.</li></ul>`);
const parse = (hours = standard, jul = christmas, nyar = newYear, date = "2026-12-12", id = "tanumstrand-spa-horisont") =>
  tanumHorisontHours(load(hours), { id }, { url, checkedAt: "2026-12-12T15:05:03Z" }, date, nyar && load(nyar), jul);

test("Horisont standalone drop-in is allowed, and the final Nightspa sitting is extended only in its edition", () => {
  const result = parse();
  assert.equal(result.reservationOnly, false);
  assert.equal(result.hours.length, 1);
  assert.equal(result.hours[0].week[4].at(-1).end, 1200);
  const extended = result.exceptions.find(e => e.from === "2026-12-12");
  assert.deepEqual(extended.intervals, [
    { start: 540, end: 690 }, { start: 690, end: 840 }, { start: 870, end: 1020 }, { start: 1050, end: 1380 },
  ]);
  assert.equal(result.exceptions.find(e => e.from === "2027-06-18").intervals.at(-1).end, 1380);
  assert.equal(result.exceptions.some(e => e.from >= "2027-06-19"), false);
  assert.equal(parse(standard, "", "", "2027-06-19").hours[0].week[5].at(-1).end, 1200);
});

test("Horisont holiday closing evidence caps sessions and does not invent an extended sitting", () => {
  const [wed, thu, fri, newYearsDay] = ["2026-12-23", "2026-12-24", "2026-12-25", "2027-01-01"]
    .map(date => parse().exceptions.find(item => item.from === date));
  assert.equal(wed.from, "2026-12-23");
  assert.equal(wed.unconfirmed, true);
  assert.equal(thu.unconfirmed, true);
  assert.equal(fri.intervals.at(-1).end, 1200);
  assert.equal(newYearsDay.from, "2027-01-01");
  assert.equal(newYearsDay.unconfirmed, true);
  assert.equal(parse(standard, "", "", "2027-01-02").exceptions[0].from, "2027-01-02");
});

test("Horisont rejects missing or conflicting public access and holiday source evidence", () => {
  assert.throws(() => parse(standard, "", ""), /Christmas exception/);
  assert.throws(() => parse(standard, christmas, ""), /New Year exception/);
  assert.throws(() => parse(standard, christmas, newYear.replace("2027 med", "2026 med")), /New Year exception/);
  assert.throws(() => parse(standard, christmas.replace("SPA Horisont öppet 09.00-16.00", "Stora Blå öppet 09.00-16.00")), /Christmas exception/);
  assert.throws(() => parse(standard.replace("Vi tar emot drop in", "Vi tar inte emot drop in")), /drop-in terms/);
  assert.throws(() => parse(standard.replace("18 juni 2027", "18 juni 2028")), /Nightspa edition/);
  assert.throws(() => parse(standard.replace("Kl 14.30", "Kl 13.30")), /Overlapping/);
  assert.throws(() => parse(standard, christmas, newYear, "2026-12-12", "stora-bla-tanumstrand"), /Unrecognized/);
});
