import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import { weekdays } from "../scripts/swedish-timetable.mjs";

const venue = venues.find(v => v.id === "nassjo-simhall");
const tibro = venues.find(v => v.id === "tibro-badhus");
const date = "2026-12-20";
const oldStamp = date + "T12:00:00Z";
const newStamp = date + "T13:00:00Z";
// Reduced from the municipal holiday and ordinary timetable; keep the two
// time columns and the holiday paragraph's line breaks independent.
const days = [
  ["23/12", "10.00 - 14.30"], ["24/12"], ["25/12"], ["26/12"], ["27/12"],
  ["28/12", "09.00 - 20.30"], ["29/12", "09.00 - 20.30"], ["30/12", "09.00 - 20.30"],
  ["31/12", "10.00 - 14.30"], ["1/1"], ["2/1", "10.00 - 14.30"], ["3/1"],
  ["4/1", "10.00 - 14.30"], ["5/1", "10.00 - 14.30"], ["6/1"],
  ["7/1", "09.00 - 20.30"], ["8/1", "09.00 - 20.30"], ["9/1", "10.00 - 14.30"]
];
const rows = weekdays.map((name, i) => {
  const ordinary = i === 0 || i === 6 ? "Stängt för allmänhetens bad"
    : i === 5 ? "10.00 - 11.30<br>11.30 - 14.30"
      : i === 4 ? "14.00 - 18.00<br>18.00 - 20.30 (18+)" : "14.00 - 20.30";
  const cutoff = i === 0 || i === 6 ? "" : (i === 5 ? "14.00" : "20.00") + "<br>Kassan stänger";
  return "<tr><td>" + name + "</td><td>" + ordinary + "</td><td>" + cutoff + "</td></tr>";
});
const html = (holiday = days, table = rows) => '<link rel="canonical" href="' + new URL(venue.hoursUrl).pathname +
  '"><main><h1>Simhallens öppettider</h1>' +
  (holiday.length ? "<div><h2>Ändrade öppettider</h2><p>Öppettider Jul &amp; Nyår<br>" + holiday.map(([key, time]) =>
    weekdays[(days.findIndex(([day]) => day === key) + 2) % 7] + " " + key + ": " + (time ?? "Stängt")).join("<br>") + "</p></div>" : "") +
  "<table><caption>Öppettider Simhallen</caption>" + table.join("") + "</table></main>";
const parse = body => parseRegistered(venue, body, undefined, date, oldStamp);

test("Nässjö keeps holiday swim clocks out of the admission timetable", () => {
  const [section] = parse(html()).sections;
  const [pool, entry] = section.hours;
  assert.equal(section.exceptions.filter(x => x.kind === "swim").length, 18);
  assert.equal(section.exceptions.filter(x => x.kind === "swim" && x.intervals.length === 0).length, 7);
  assert.deepEqual(hoursFor(section, pool, "2026-12-26"), []);
  assert.deepEqual(hoursFor(section, entry, "2026-12-26"), []);
  assert.deepEqual(hoursFor(section, pool, "2026-12-28"), [{ start: 540, end: 1230 }]);
  assert.equal(hoursFor(section, entry, "2026-12-28"), null);
  assert.equal(hoursFor(section, entry, "2026-12-30"), null);
  assert.equal(hoursFor(section, pool, "2027-01-16").at(-1).end, 870);
  assert.equal(hoursFor(section, entry, "2027-01-16").at(-1).end, 840);
  assert.equal(pool.week[4].at(-1).restricted, true);
});

test("Nässjö preserves the last verified swim and entry data while another venue refreshes", async () => {
  const original = parse(html());
  const partials = [null, html([]), html(days.filter(([day]) => day !== "26/12")),
    html(days, rows.slice(0, -1)), html().replaceAll("Kassan stänger", "Övriga upplysningar"),
    html().replace("Simhallens öppettider</h1>", "Annan anläggning</h1>")];
  const trySource = async (label, read) => {
    if (![venue.hoursUrl, tibro.hoursUrl ?? tibro.url].includes(label) &&
      !label.startsWith(venue.name) && !label.startsWith(tibro.name)) return;
    try { return await read(); } catch { return undefined; }
  };
  for (const body of partials) {
    const found = await importRegistered(async url => {
      if (url === venue.hoursUrl && body !== null) return body;
      if (url === (tibro.hoursUrl ?? tibro.url)) return "<main><h1>Badhuset</h1><p>Badhuset är öppet för bokning.</p></main>";
      throw new Error("HTTP 503");
    }, trySource, { facilities: [original] }, newStamp, date);
    const [retained] = found.find(f => f.id === venue.id).sections;
    const [previous] = original.sections;
    assert.deepEqual(retained.hours, previous.hours);
    assert.deepEqual(retained.exceptions, previous.exceptions);
    assert.deepEqual(retained.sources.hours, previous.sources.hours);
    assert.equal(found.find(f => f.id === tibro.id).sections[0].sources.facts.checkedAt, newStamp);
  }
});

test("Nässjö rejects silently dropped future dates outside the reviewed Christmas edition", () => {
  const [previous] = parse(html()).sections;
  previous.exceptions = [{ from: "2027-02-20", to: "2027-02-20", label: "Simhall", kind: "swim", intervals: [] }];
  assert.throws(() => parseRegistered(venue, html([]), undefined, "2027-02-19", newStamp, undefined, previous),
    /dropped a previously published future swim date/u);
  assert.doesNotThrow(() => parseRegistered(venue, html([]), undefined, "2027-02-21", newStamp, undefined, previous));
});
