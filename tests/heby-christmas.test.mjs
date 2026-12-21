import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const heby = venues.find(v => v.id === "heby-arena");
const sibling = venues.find(v => v.id === "varby-simhall");
const page = await readFile(new URL("./fixtures/heby-christmas-2026.html", import.meta.url), "utf8");
const day = "2026-12-21", oldStamp = day + "T06:00:00Z", newStamp = day + "T09:00:00Z";
const get = (source = page, date = day) => parseRegistered(heby, source, source, date, oldStamp).sections[0];
const ordinarySibling = '<section><h2 class="sa-paragraph__title">Ordinarie öppettider</h2><table>' +
  ["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"]
    .map(name => "<tr><td>" + name + "</td><td>09:00-11:00</td><td>Familjebad</td></tr>").join("") +
  "</table></section>";

test("Heby publishes all 21 holiday dates for swimming, without importing gym hours", () => {
  const section = get();
  const group = section.hours.find(hour => hour.kind === "swim");
  const dates = section.exceptions.filter(row => row.from >= day && row.to <= "2027-01-10");
  assert.equal(dates.length, 21);
  assert.ok(dates.every(row => row.kind === "swim" && row.label === group.label));
  const find = date => hoursFor(section, group, date);
  for (const date of ["2026-12-26", "2027-01-06"]) assert.deepEqual(find(date), []);
  for (const date of ["2026-12-28", "2027-01-04"]) assert.deepEqual(find(date), [{ start: 660, end: 1230 }]);
  assert.deepEqual(find("2026-12-23"), [{ start: 390, end: 480 }, { start: 660, end: 900 }]);
  for (const date of ["2026-12-22", "2026-12-29", "2027-01-05", "2027-01-07"]) {
    assert.deepEqual(find(date), [
      { start: 660, end: 1140 }, { start: 1140, end: 1230, restricted: true, note: "Vuxensim 18+" },
    ]);
  }
  assert.deepEqual(find("2026-12-24"), []);
  assert.deepEqual(find("2027-01-10"), [{ start: 660, end: 900 }]);
  assert.deepEqual(find("2027-01-11"), []);
  assert.deepEqual(find("2027-01-12"), group.week[1]);
  assert.ok(!get(page, "2027-01-11").exceptions.some(row => row.from === "2027-01-10"));
});

test("Heby rejects ambiguous or truncated editions and preserves last-good data while a sibling refreshes", async () => {
  const rejected = [
    page.replace(/Lördag 26 december[^<]+<br>/u, ""),
    page.replace("Öppettider simhall jul och nyår", "Övriga öppettider"),
    page.replace("Onsdag 6 januari", "Fredag 6 januari"),
    page.replace("11.00-20-30", "11.00-21-30"),
  ];
  for (const invalid of rejected) assert.throws(() => get(invalid), /Heby Arena/u);
  const scope = async (label, run) => {
    if (![heby.name, sibling.name].includes(label)) return;
    try { return await run(); } catch { return undefined; }
  };
  const refresh = (html, checkedAt, previous) => importRegistered(async url => {
    if (url === sibling.hoursUrl) return ordinarySibling;
    if (url === heby.url && html) return html;
    throw new Error("HTTP 503");
  }, scope, previous, checkedAt, day);
  const previous = await refresh(page, oldStamp);
  const prior = previous.find(venue => venue.id === heby.id).sections[0];
  for (const invalid of [undefined, ...rejected]) {
    const next = await refresh(invalid, newStamp, { facilities: previous });
    const retained = next.find(venue => venue.id === heby.id).sections[0];
    assert.deepEqual(retained.exceptions, prior.exceptions);
    assert.deepEqual(retained.hours, prior.hours);
    assert.deepEqual(retained.sources.hours, prior.sources.hours);
    assert.equal(next.find(venue => venue.id === sibling.id).sections[0].sources.hours.checkedAt, newStamp);
  }
});
