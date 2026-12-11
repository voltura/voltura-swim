import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

// Minimal scrubbed fixtures only: timetable lines transcribed from the
// official Helle Hallen page (checked 2026-12-11), never a page dump.
const checkedAt = "2026-12-11T13:00:00.000Z";
const helle = danish42Pools.find(pool => pool.id === "dk-helle-hallen");
const source = { url: helle.url, checkedAt };
const hellePage = ({ sundayMorning = "10:00 - 12:00", sundayAfternoon = true, extra = "" } = {}) => `
<html><body>
<h1>Helle Hallen</h1>
<p>Svømmehallens åbningstider mellem jul og nytår.
24., 26. og 31. dec.: Lukket.
27. 28. 29. &amp; 30. dec.: Åbent alle dage fra 14.00-16.00</p>
${extra}
<h2>Åbningstider for offentlig svømning</h2>
<p>Tirsdag kl. 19:00 - 21:00</p>
<p>Torsdag kl. 19:00 - 21:00</p>
<p>Lørdag kl. 10:00 - 12:00</p>
<p>Søndag kl. ${sundayMorning}</p>
${sundayAfternoon ? "<p>Søndag kl. 14:00 - 16:00</p>" : ""}
</body></html>`;

async function seed() {
  return JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
}
async function refreshHelle(page, mutate) {
  const snapshot = await seed();
  const facilities = structuredClone(snapshot.facilities.filter(f => f.id === helle.id));
  facilities[0].sections[0].sources.hours.checkedAt = "2026-12-01T00:00:00.000Z";
  mutate?.(facilities[0].sections[0]);
  const before = structuredClone(facilities[0].sections[0]);
  const result = await refreshNordicCatalogue({ ...snapshot, facilities }, {
    now: new Date(checkedAt),
    fetchImpl: async () => new Response(page),
    report: () => {},
  });
  return { before, after: result.facilities[0].sections[0] };
}

test("danish 42 verification: complete official timetable verifies and publishes", () => {
  const parsed = helle.parse(hellePage(), source, helle.id);
  assert.equal(parsed.hours.length, 2);
  assert.ok(parsed.exceptions.some(e => e.from === "2026-12-24" && e.intervals?.length === 0));
});

test("danish 42 verification: Helle changed Sunday hours never publish the old Sunday hours", async () => {
  // Operator moved Sunday morning to 09:00-11:00; every reviewed phrase is
  // still on the page (a stale banner repeats the old Sunday line), so
  // phrase presence alone would re-stamp the old 10:00-12:00. The derived
  // weekday verification must reject it and keep last-good + timestamp.
  const page = hellePage({
    sundayMorning: "09:00 - 11:00",
    extra: "<p>Søndag kl. 10:00 - 12:00</p>",
  });
  assert.throws(() => helle.parse(page, source, helle.id), /different søndag times|not verified/u);
  const { before, after } = await refreshHelle(page);
  assert.deepEqual(after.hours, before.hours);
  assert.equal(after.sources.hours.checkedAt, "2026-12-01T00:00:00.000Z");
});

test("danish 42 verification: one published time missing or changed on source fails closed", async () => {
  // Sunday afternoon row and the Christmas programme both gone: the
  // published Sunday 14:00-16:00 has no source occurrence at all.
  const missing = hellePage({ sundayAfternoon: false })
    .replace("27. 28. 29. &amp; 30. dec.: Åbent alle dage fra 14.00-16.00", "");
  assert.throws(() => helle.parse(missing, source, helle.id), /re-review/u);
  // Saturday extended to 13:00 while a stale banner keeps the reviewed
  // phrase on the page: different Saturday times, never a re-stamp.
  const changed = hellePage({ extra: "<p>Lørdag kl. 10:00 - 12:00</p>" })
    .replace("<p>Lørdag kl. 10:00 - 12:00</p>\n<p>Søndag", "<p>Lørdag kl. 10:00 - 13:00</p>\n<p>Søndag");
  assert.throws(() => helle.parse(changed, source, helle.id), /different lørdag times/u);
  const { before, after } = await refreshHelle(changed);
  assert.deepEqual(after.hours, before.hours);
  assert.equal(after.sources.hours.checkedAt, "2026-12-01T00:00:00.000Z");
});

test("danish 42 verification: conflicting closure notice blocks applying hours", async () => {
  const undated = hellePage({ extra: "<p>Svømmehallen er lukket på grund af renovering.</p>" });
  assert.throws(() => helle.parse(undated, source, helle.id), /closure notice conflicts/u);
  const dated = hellePage({ extra: "<p>Lukket den 15. januar.</p>" });
  assert.throws(() => helle.parse(dated, source, helle.id), /closure notice conflicts/u);
  const { before, after } = await refreshHelle(undated);
  assert.deepEqual(after.hours, before.hours);
  assert.equal(after.sources.hours.checkedAt, "2026-12-01T00:00:00.000Z");
  // The reviewed Christmas closure on the same page is explained and the
  // complete timetable above still verifies (positive control test).
});

test("danish 42 verification: verified closure preserved across a successful refresh", async () => {
  const { after } = await refreshHelle(hellePage(), section => {
    section.exceptions = [
      ...section.exceptions,
      { from: "2027-01-05", to: "2027-01-05", kind: "swim", intervals: [] },
    ];
  });
  // Refresh succeeded (hours re-stamped from the verified source)...
  assert.equal(after.sources.hours.checkedAt, checkedAt);
  // ...and the independently verified closure survived it.
  assert.ok(after.exceptions.some(e => e.from === "2027-01-05" && e.intervals?.length === 0));
  assert.ok(after.exceptions.some(e => e.from === "2026-12-24" && e.intervals?.length === 0));
});

test("danish 42 verification: other programmes on the page are not swim times", () => {
  // Facility, fitness, reception and café hours overlap the swim
  // programme on the same page; none of them is a changed swim time.
  const page = hellePage({ extra: `
<h2>Åbningstider i fitnesscenter</h2>
<p>Tirsdag 05:00 - 22:00</p><p>Torsdag 05:00 - 22:00</p>
<p>Lørdag 07:00 - 22:00</p><p>Søndag 07:00 - 22:00</p>
<h2>Reception og billetsalg</h2>
<p>Tirsdag 07:30 - 21:00</p><p>Søndag 08:45 - 16:15</p>
<p>Åbningstider for café goma</p>
<p>Tirsdag 15:00 - 20:30</p><p>Søndag 10:00 - 19:30</p>
<p>Åbningstider helle se åbningstiderne for jul og nytår</p>
<p>Tirsdag 05:30 - 22:00</p><p>Søndag 07:00 - 22:00</p>` });
  assert.equal(helle.parse(page, source, helle.id).hours.length, 2);
});

test("danish 42 verification: multi-programme row and holiday programme rows", () => {
  // A row containing every published interval for the day plus another
  // column's range (sauna & spa) is not a changed swim time; the same
  // extra range alone in a row is.
  const row = hellePage().replace("</body>",
    "<p>Lørdag kl. 10:00 - 12:00 sauna &amp; spa 09:00 - 13:00</p></body>");
  assert.equal(helle.parse(row, source, helle.id).hours.length, 2);
  const alone = hellePage().replace("</body>", "<p>Lørdag kl. 09:00 - 13:00</p></body>");
  assert.throws(() => helle.parse(alone, source, helle.id), /different lørdag times/u);
  // A school-holiday programme is a dated programme, not the weekly one.
  const holiday = hellePage({ extra: `
<h2>Åbningstider i skoleferier</h2>
<p>Tirsdag: 06-08 / 12-16 / 18-21</p><p>Søndag: 10-17</p>` });
  assert.equal(helle.parse(holiday, source, helle.id).hours.length, 2);
});

test("danish 42 verification: slash lists and age ranges are not phantom times", () => {
  const page = hellePage({ extra: `
<h2>Børnebassin</h2>
<p>Søndag 10.00-12.00/14.00-16.00</p>
<h2>Prisliste</h2>
<p>Søndag: børn 2 - 17 år og pensionister 65+: 25,00 kr.</p>` });
  assert.equal(helle.parse(page, source, helle.id).hours.length, 2);
});

test("danish 42 verification: explained closure notices do not block refresh", () => {
  const explained = [
    // Neighbouring open dates are not part of the notice's date cluster.
    "<p>24. og 31. december åbent kl. 8.00-12.00. 26. december er svømmehallen lukket.</p>",
    // Shared-month list with trailing comma, all reviewed closed dates.
    "<p>d. 24., 26., 31., dec. lukket</p>",
    // Programme-table rows, including another programme's closed weekday.
    "<p>Mandag: lukket</p><p>Tirsdag lukket</p>",
    // Week closures outside the edition (past week, June renovation).
    "<p>Hele uge 26 er svømmehallen lukket pga. renoveringer.</p>",
    // School-holiday policy backed by reviewed closed exceptions.
    "<p>Vi holder lukket i alle skoleferier.</p>",
    // Stale news with an explicit past year.
    "<p>Nyheder: svømmehallen lukket lørdag d. 27. august 2022 grundet personalearrangement.</p>",
    // Another programme's dated closure.
    "<h2>Café</h2><p>Lukket den 15. januar.</p>",
    // Closure heading introducing a dated list (Ikast adapter page); the
    // listed notices are checked individually, the heading is not itself
    // an undated closure.
    "<p>Kommende dage hvor svømmehallen har lukket: 24., 26. og 31. dec. lukket</p>",
    // Discrete shared-month list after the notice (Holstebro): hyphens in
    // "24-26-31" list separate days, they do not span the open days
    // between 26 and 31 December.
    "<p>Svømmehallen har lukket d. 24-26-31 december.</p>",
    // The date after a closure starts the next programme row (Ikast
    // homepage Christmas programme), it is not a closure date.
    "<p>25. og 26. december lukket 27. december åbningstid: kl. 14.00-16.00</p>",
    // A week label after a dated notice belongs to the next notice in
    // the list, not to this one.
    "<p>24/12-26/12 2026 lukket uge 53 31/12 lukket</p>",
  ];
  for (const extra of explained) {
    assert.equal(helle.parse(hellePage({ extra }), source, helle.id).hours.length, 2, extra);
  }
});

test("danish 42 verification: genuine closure spans and weeks still fail closed", () => {
  // A hyphen span expands to every day between the endpoints; 27-28 Dec
  // are reviewed open, so this closure conflicts.
  const span = hellePage({ extra: "<p>Lukket 24/12-28/12</p>" });
  assert.throws(() => helle.parse(span, source, helle.id), /closure notice conflicts/u);
  // A week closure inside the edition is not explained by the timetable.
  const week = hellePage({ extra: "<p>Svømmehallen er lukket i uge 52.</p>" });
  assert.throws(() => helle.parse(week, source, helle.id), /closure notice conflicts/u);
});

test("danish 42 verification: holiday span with stated close boundary verifies exception", () => {
  const page = hellePage().replace(
    "27. 28. 29. &amp; 30. dec.: Åbent alle dage fra 14.00-16.00",
    "Åbningstider i julen fra d. 24. december - 31. december: åbent alle dage fra kl. 14.00-15.00 (til kl. 16.00)");
  assert.equal(helle.parse(page, source, helle.id).hours.length, 2);
});
