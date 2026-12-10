import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const venues = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = venues.find(v => v.id === "eyrabadet");
const source = venue.hoursUrl ?? venue.url;
const before = "2026-12-10T23:09:00Z";
const after = "2026-12-11T00:09:00Z";
const holiday = "2026-12-24";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const table = rows => `<table><tr><th>Dag</th><th>Reception och torrbastu</th><th>Simhallen</th><th>Lilla bassängen</th><th>Gym</th></tr>${rows}</table>`;
const row = (label, hours) => `<tr><td>${label}</td>${Array(4).fill(`<td>${hours}</td>`).join("")}</tr>`;
const body = holidayCell => `<main>${table(days.map(day => row(day, "09:00–15:00")).join(""))}
  ${holidayCell === undefined ? "" : table(row("Torsdag 24 december", holidayCell))}</main>`;
const parse = (html, prior, today = "2026-12-10") =>
  parseRegistered(venue, html, undefined, today, after, undefined, prior).sections[0];

test("incomplete dated pool cells don't fall back to ordinary public hours", () => {
  for (const cell of ["", "Schema uppdateras"]) {
    const section = parse(body(cell));
    const swim = section.hours.find(x => x.label === "Simhall");
    assert.equal(hoursFor(section, swim, holiday), null);
    assert.ok(section.exceptions.some(x => x.from === holiday && x.label === swim.label && x.unconfirmed));
    assert.deepEqual(hoursFor(section, swim, "2026-12-17"), [{ start: 540, end: 900 }]);
  }
});

test("collector preserves last-good closure on incomplete rows, absent date, blank, cancellation and HTTP failure", async () => {
  const prior = parseRegistered(venue, body("Stängt"), undefined, "2026-12-10", before);
  const old = prior.sections[0];
  const get = facilities => facilities.find(f => f.id === venue.id).sections[0];
  const safe = async (_name, run) => { try { return await run(); } catch { return undefined; } };
  const recover = value => importRegistered(async url => {
    if (url !== source || value === null) throw new Error("HTTP 503");
    if (value === "abort") throw new DOMException("cancelled", "AbortError");
    return value;
  }, safe, { facilities: [prior] }, after, "2026-12-11");
  for (const html of [body("Schema uppdateras"), body(undefined), "", "abort", null]) {
    const retained = get(await recover(html));
    assert.deepEqual(retained.sources.hours, old.sources.hours);
    assert.deepEqual(retained.exceptions, old.exceptions);
    assert.deepEqual(hoursFor(retained, retained.hours.find(x => x.label === "Simhall"), holiday), []);
  }
  const amended = get(await recover(body("11:00–13:00")));
  assert.equal(amended.sources.hours.checkedAt, after);
  assert.deepEqual(hoursFor(amended, amended.hours.find(x => x.label === "Simhall"), holiday), [{ start: 660, end: 780 }]);
  const expired = parse(body(undefined), old, "2026-12-25");
  assert.equal(expired.exceptions.some(x => x.from === holiday), false);
});
