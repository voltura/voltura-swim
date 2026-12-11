import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

function parse(id, page, holiday) {
  const venue = venues.find(v => v.id === id);
  return parseRegistered(venue, page, page, "2026-12-11", "2026-12-11T21:00:00.000Z", holiday).sections[0];
}

test("Boxholm's replacement notice closes the pools and reception but leaves the tag gym alone", () => {
  const table = ["Receptionen","Motionssim","Lek i halva stora","Lek i lilla","Gymmet med tagg"]
    .map(label => "<tr><td>" + label + "</td>" + "<td>10.00-17.00</td>".repeat(7) + "</tr>").join("");
  const html = "<main><table>" + table + "</table></main>";
  const notice = '<div class="sv-text-portlet-content"><h2>Simhallen/Receptionen håller stängt följande dagar i jul och nyår!</h2>' +
    "<p>23,24,25 och 26 december 2026</p><p>30 och 31 december 2026</p><p>1 januari 2027</p><p>5 och 6 januari 2027</p></div>";
  const pool = parse("boxholms-simhall", html, notice);
  assert.equal(pool.exceptions.length,36);
  assert.deepEqual(hoursFor(pool,pool.hours[1],"2026-12-23"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-06"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[4],"2027-01-06"),[{start:600,end:1020}]);
  assert.throws(() => parse("boxholms-simhall",html,notice.replace("stängt","öppet")),/closure notice/);
  assert.throws(() => parse("boxholms-simhall",html,notice.replace("5 och 6","5 till 6")),/holiday dates/);
});

test("Norsjö scopes dated sessions across New Year and applies the pool cutoff only at closing", () => {
  const page = '<meta property="article:modified_time" content="2026-12-11T11:11:19+00:00"><main>' +
    "<p>Observera! Bassäng, gym, kassa och barnpool stänger 30 minuter före stängning.</p>" +
    "<h2><strong>Vecka 50</strong></h2><p>Fredag 11/12<br>07.00-08.00 Motionssim<br>12.00-17.00 Allmänbad, Barnpool</p>" +
    "<h2>Vecka 52</h2><p>Måndag 21/12<br>09.00-15.00 Allmänbad</p><p>Onsdag 23/12<br>09.00-15.00 Julkul</p>" +
    "<h2>Vecka 1</h2><p>Måndag 4/1<br>09.00-15.00 Allmänbad</p></main>";
  const pool = parse("norsjo-simhall",page);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-11").map(t=>[t.start,t.end]),[[420,480],[720,990]]);
  assert.deepEqual(hoursFor(pool,pool.hours[1],"2026-12-11"),[]);
  assert.equal(hoursFor(pool,pool.hours[0],"2026-12-23"),null);
  assert.equal(hoursFor(pool,pool.hours[0],"2027-01-04")[0].end,870);
  assert.throws(() => parse("norsjo-simhall",page.replace("Måndag 4/1","Måndag 5/1")),/session date/);
  assert.throws(() => parse("norsjo-simhall",page.replace("Vecka 1","Vecka 1 Stängt")),/notice/);
});

test("Valhallabadet dated family sessions never recur after the holiday timetable", () => {
  const page = '<main><h2>Familjebad i varmbadet</h2><div class="rich-text">' +
    "<p>Minst en vuxen med max tre barn under sju år.</p><p>Ordinarie öppettider</p>" +
    "<p>Fredag 11 december kl. 14.00-19.00</p><p>Söndag 13 december kl. 12.00-15.00</p>" +
    "<p>Bassängtid en halvtimme därefter.</p><p>Ändrade öppettider för Familjebad V 51 - V 3 (14 december- 22 januari)</p>" +
    "<p>Tisdag kl. 09.00 - 13.00</p><p>Torsdag kl. 09.00 - 13.00</p><p>Bassängtid en halvtimme därefter.</p>" +
    "<p>Dagar med ändrade öppettider</p><p>Torsdag 24/12 Julafton Stängt</p></div></main>";
  const pool = parse("valhallabadet-varmbadet",page);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-11"),[{start:840,end:1170}]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2026-12-24"),[]);
  assert.deepEqual(hoursFor(pool,pool.hours[0],"2027-01-05"),[{start:540,end:810}]);
  assert.equal(hoursFor(pool,pool.hours[0],"2027-01-29"),null);
  assert.throws(() => parse("valhallabadet-varmbadet",page.replace("11 december","12 december")),/Ambiguous/);
});

test("Gävle checks each printed weekday on the yearless holiday list across New Year", () => {
  const days = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
  const list = (title,rows) => '<div class="opening-list-section"><h4 class="opening-section-title">' + title +
    '</h4><div class="opening-list">' + rows.map(day=>"<div><p>"+day+"</p><p>10.00-17.00</p></div>").join("") + "</div></div>";
  const page = "<main>" + ["Reception","Simhall","Familjebad"].map(name =>
    '<div class="place-info"><h3>' + name + " Fjärran Höjderbadet</h3>" + list("Öppettider",days) +
    list("Avvikande öppettider",["Torsdag 24 december","Fredag 1 januari"]) + "</div>").join("") + "</main>";
  const pool = parse("fjarran-hojderbadet",page);
  assert.equal(pool.exceptions.length,6);
  assert.deepEqual(pool.exceptions.slice(0,2).map(row=>row.from),["2026-12-24","2027-01-01"]);
  assert.throws(() => parse("fjarran-hojderbadet",page.replace("Fredag 1","Lördag 1")),/Ambiguous/);
});
