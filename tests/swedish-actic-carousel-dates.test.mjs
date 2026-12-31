import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseRegistered } from "../scripts/registered.mjs";
const registry = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const normal = (day, value) => `<li><div><span>${day}</span><div class="text-end"><span>${value}</span></div></div></li>`;
const changed = (day, value, replacement, date) => normal(day, `<span class="time-excepted">${value}</span> ${replacement} (${date})`);
const list = (title, rows) => `<ul class="list-opening-hours"><li><span>${title}</span></li>${rows.join("")}</ul>`;
const week = (title, time) => list(title, days.map(day => day === "Torsdag" ? changed(day,time,"06:00-14:45","31 Dec") : day === "Fredag" ? changed(day,time,"Stängt","1 Jan") : normal(day,time)));
const special = list("Avvikande tider", ["<li><span>Hela gymmet</span></li>","<li><span>1 Jan</span><span>Stängt</span></li>"]);
const parse = (venue, html) => parseRegistered(venue, html, undefined, "2026-12-31", "2026-12-31T11:23:12Z").sections[0];

test("Actic crossed-out holiday rows never widen the ordinary pool week, and inline today survives a missing list row", () => {
  const venue = registry.find(v => v.id === "sydpoolen");
  const html = `<main><h2>Actic Södertälje Sydpoolen</h2><div class="opening-hours-center-carousel">${week("Bad","06:00-20:45")}${week("Äventyrsbad","09:00-19:30")}${special}</div><div class="opening-hours-center-carousel">${week("Gym","06:00-20:45")}${special}</div></main>`;
  const s = parse(venue, html);
  assert.deepEqual(s.hours.map(x => x.week[3]), [[{ start:360,end:1245 }],[{ start:540,end:1170 }],[{ start:360,end:1245 }]]);
  assert.deepEqual(s.exceptions.filter(x => x.from === "2026-12-31").map(x => x.intervals), [[{ start:360,end:885 }],[{ start:540,end:885 }],[{ start:360,end:885 }]]);
  assert.equal(s.exceptions.filter(x => x.from === "2027-01-01").length, 3);
  assert(s.exceptions.filter(x => x.from === "2027-01-01").every(x => x.intervals.length === 0));
  assert.throws(() => parse(venue, html.replace("31 Dec", "30 Dec")), /Invalid dated Actic carousel hours/);
});

test("Växjö pool-specific explicit holiday timetable supersedes inline fallback", () => {
  const venue = registry.find(v => v.id === "actic-vaxjo-simhall");
  const dated = list("Avvikande tider", ["<li><span>Bad Motionsbassäng 25m</span></li>","<li><span>31 Dec</span><span>06:00-13:00</span></li>","<li><span>Äventyrsbad</span></li>","<li><span>31 Dec</span><span>10:00-13:00</span></li>"]);
  const html = `<main>${week("Bad Motionsbassäng 25m","06:00-20:00")}${week("Äventyrsbad","10:00-19:00")}${dated}</main>`;
  const s = parse(venue, html);
  assert.deepEqual(s.hours[1].week[3], [{ start:600,end:1140 }]);
  assert.deepEqual(s.exceptions.filter(x => x.from === "2026-12-31").map(x => x.intervals), [[{ start:360,end:780 }],[{ start:600,end:780 }]]);
});
