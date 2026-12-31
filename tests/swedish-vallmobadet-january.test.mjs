import test from "node:test";
import assert from "node:assert/strict";
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with {type: "json"};

const venue = venues.find(v => v.id === "vallmobadet");
const days = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
const ul = (day, rows) => '<li>' + day + '<br>' + rows.join('<br>') + '</li>';
const definitions = '<h2>Definitioner:</h2><p>Allmänhetens bad:</p><p>Öppna bassänger: stora bassängen, lilla bassängen och rehabbassängen.</p>' +
  '<p>Motionssim:</p><p>Öppna bassänger: stora bassängen.</p>' +
  '<p>Rehabbad:</p><p>Öppna bassänger: rehabbassängen.</p>' +
  '<p>Motionssim och rehabbad:</p><p>Öppna bassänger: stora bassängen och rehabbassängen.</p>';
const holiday = '<main><h2>Öppettider under jullovet</h2>' + [52,53,1].map((week,n) => '<h3>Vecka ' + week + '</h3><ul>' +
  days.map((day,i) => {
    const date = new Date(Date.UTC(2026,11,21 + n*7+i));
    return ul(day + ' ' + date.getUTCDate() + '/' + (date.getUTCMonth()+1), date.toISOString().slice(0,10) === "2027-01-01" ?
      ["Stängt"] : ["10.00-17.00 Allmänhetens bad", "17.00-19.00 Motionssim och rehabbad"]);
  }).join('') + '</ul>').join('') + '<h2>Ordinarie öppettider</h2>' +
  '<p>Efter alla helger kommer nya ordinarie tider att publiceras här på webben. Dessa tider kommer gälla från och med måndag 11 januari 2027.</p>' +
  '<p>Observera att bassängerna alltid stänger 30 minuter före stängningstid.</p>' + definitions + '<p>Sidan uppdaterades den 21 december 2026</p></main>';
const slots = [
  ["08.00-10.00 Rehabbad (nytt)","14.00-16.30 Allmänhetens bad","17.30-18.30 Motionssim","18.30-20.00 Rehabbad (nytt)"],
  ["14.00-16.30 Allmänhetens bad","17.30-19.30 Motionssim (nytt)"],
  ["06.00-08.00 Motionssim och rehabbad","08.00-09.30 Rehabbad (nytt)","19.30-19.45 Rehabbad (nytt)","19.45-20.45 Motionssim och rehabbad"],
  ["18.00-19.30 Rehabbad (nytt)"],
  ["13.00-15.00 Motionssim och rehabbad","15.00-19.00 Allmänhetens bad"],
  ["08.00-10.00 Motionssim och rehabbad","10.00-14.30 Allmänhetens bad"],
  ["09.00-10.00 Motionssim och rehabbad","10.00-13.30 Allmänhetens bad"],
];
const article = '<link rel="canonical" href="' + venue.hoursCalendarUrl + '"><main><h1>Mer tid i rehabbassängen och för motionssimning</h1>' +
  '<p>Från och med måndag 11 januari 2027 utökas tiderna för rehabbad.</p><p>Från och med måndag 11 januari är tiderna som anges de tider då du kan vara i bassängen. Efter passet har du 30 minuter på dig att duscha och byta om innan du lämnar badhuset.</p>' +
  '<h2>Nya tider från och med 11 januari</h2><ul>' + days.map((day,i) => ul(day + "ar", slots[i])).join('') +
  '</ul><h2>Vad gäller fram till dess?</h2><p>De nya tiderna börjar gälla måndag 11 januari 2027.</p></main>';
const parsed = (page = article, day = "2026-12-31") => parseRegistered(venue, holiday, holiday, day, day + "T10:00:00Z", undefined, undefined, page).sections[0];
const windows = (s,d) => s.hours.map(h => hoursFor(s,h,d)?.map(({start,end}) => [start,end]));

test("Vallmobadet preserves all holiday overrides but starts future ordinary water times Jan 11 without double cutoff or duplicate pools", () => {
  const section = parsed();
  assert.equal(section.hours.length, 3);
  assert.deepEqual(windows(section,"2026-12-31"), [[[600,1020],[1020,1110]], [[600,1020],[1020,1110]], [[600,1020]]]);
  assert.deepEqual(windows(section,"2027-01-01"), [[],[],[]]);
  assert.deepEqual(windows(section,"2027-01-11"), [[[840,990],[1050,1110]],[[480,600],[840,990],[1110,1200]],[[840,990]]]);
  assert.deepEqual(windows(section,"2027-01-14"), [[],[[1080,1170]],[]]);
  assert.deepEqual(windows(section,"2027-01-13"), [[[360,480],[1185,1245]],[[360,480],[480,570],[1170,1185],[1185,1245]],[]]);
  assert.equal(parsed(article,"2027-01-11").sources.hours.url, venue.hoursCalendarUrl);
  const missing = parsed(article.replace("måndag 11 januari 2027","måndag 18 januari 2027"));
  assert.deepEqual(windows(missing,"2027-01-11"), [undefined,undefined,undefined]);
  assert.deepEqual(windows(parsed(article.replace("19.30-19.45 Rehabbad (nytt)","19.30-20.00 Rehabbad (nytt)")),"2027-01-11"), [undefined,undefined,undefined]);
});
