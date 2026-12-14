import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { addDays } from "../src/availability.ts";
import { fetchMotalaCalendar, parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "motala-simhall");
const date = "2026-12-13";
const names = ["Simhallen lilla bassängen", "Simhallen motionssim", "Simhallen lek i stora bassängen"];
const headings = ["Lilla bassängen", "Motionssim i stora bassängen", "Lek i stora bassängen"];
const label = new Intl.DateTimeFormat("sv-SE", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const path = (name, week) => "/ajax/mk_opening_hours/" + encodeURIComponent(name) + "/" + week;
const nav = href => '<a rel="next" href="' + href + '">Nästa</a>';
const rows = (until, length) => Array.from({ length }, (_, i) => {
  const d = addDays(date, until + i);
  return '<div class="mbhi-row"><div class="mabel-bhi-day">' + label.format(new Date(d)) + '</div><div>' +
    (d === "2026-12-24" ? "Stängt" : "09.30–14.30") + '</div></div>';
}).join("");
const fixture = '<main><ul><li>Kassan stänger 30 minuter före badtidens slut.</li></ul>' +
  headings.map((h, i) => '<h2>' + h + '</h2><div class="mk_opening_hours_js"><div class="mabel-bhi-businesshours-inline">' +
    rows(0, 1) + '</div>' + nav(path(names[i], 1)) + '</div>').join("") + '</main>';
const run = async (mode, previous) => {
  const seen = [];
  const f = async u => {
    seen.push(u);
    if (u === venue.hoursUrl) return fixture;
    const match = /\/([^/]+)\/(\d+)$/.exec(new URL(u).pathname);
    const name = decodeURIComponent(match[1]), week = Number(match[2]);
    assert.ok(names.includes(name) && week <= 4);
    if (mode === "outage" && week === 2) throw Error("not available");
    return rows(1 + (week - 1) * 7, 7) + nav(mode === "untrusted" ? "https://example.net/calendar" : path(name, week + 1));
  };
  const page = await fetchMotalaCalendar(venue, venue.hoursUrl, f);
  return { section: parseRegistered(venue, page, page, date, date + "T10:00:00Z", undefined, previous).sections[0], seen };
};

test("Motala follows four consecutive same-widget pages and retains last-good dates when a page fails", async () => {
  const { section, seen } = await run("ok");
  assert.equal(seen.length, 13);
  assert.equal(section.exceptions.length, 116);
  assert.ok(section.exceptions.filter(x => x.from === "2026-12-24").every(x => x.intervals.length === 0));
  assert.deepEqual(section.exceptions.find(x => x.from === "2027-01-10" && x.kind === "entry").intervals, [{ start: 570, end: 840 }]);
  assert.ok(section.hours.every(x => x.week.every(x => x === null)));
  await assert.rejects(() => run("outage", section), /retain the last verified calendar/);
  const local = await run("untrusted");
  assert.equal(local.seen.length, 4);
  assert.ok(!local.section.exceptions.some(x => x.from === "2027-01-10"));
});
