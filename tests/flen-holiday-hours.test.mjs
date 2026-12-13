import assert from "node:assert/strict";
import test from "node:test";
import { collectFlenHolidayHours, flenHolidayDates, flenHolidayDocument } from "../scripts/flen-holiday-hours.mjs";

const archive = "https://flen.se/kommun--politik/kommuntidning-glimten";
const pdf = "https://flen.se/download/a/123/Glimten-Nr-4-2026.pdf";
const index = '<main><h1>Kommuntidning Glimten</h1><a href="/download/a/123/Glimten-Nr-4-2026.pdf">Nr 4 - 2026</a>'
  + '<a href="/download/b/456/Glimten-Nr-3-2026.pdf">Nr 3 - 2026</a></main>';
const title = "Jul- och nyårsöppet i simhallen";
const lines = [title, "23 december: ...... kl. 10–15.30", "Julafton och juldagen: ...Stängt",
  "Nyårsafton och nyårsdagen: ....Stängt", "5 januari (trettondagsafton): ... kl. 10–15.30",
  "6 januari (trettondagen): ...Stängt", "Annan kommuninformation"];

test("Flen chooses the exact same-origin winter issue and reads the named pool edition only", () => {
  assert.equal(flenHolidayDocument(index, 2026), pdf);
  assert.throws(() => flenHolidayDocument(index, 2027), /Missing exact/u);
  assert.throws(() => flenHolidayDocument(index.replace("/download/a", "https://elsewhere.test/download/a"), 2026), /Missing exact/u);
  const parsed = flenHolidayDates(["Omslag", "Innehåll", lines.join("\n")], 2026);
  assert.equal(parsed.page, 3);
  assert.equal(parsed.dates.size, 7);
  assert.deepEqual(parsed.dates.get("2027-01-05"), [{ start: 600, end: 930 }]);
  assert.deepEqual(parsed.dates.get("2027-01-06"), []);
  assert.equal(parsed.dates.has("2026-12-26"), false);
  assert.throws(() => flenHolidayDates([lines.slice(0, 3).join("\n")], 2026), /Incomplete/u);
  const partial = lines.map(line => line.startsWith("5 januari") ? "5 januari (trettondagsafton): avvikande tider" : line);
  assert.throws(() => flenHolidayDates([partial.join("\n")], 2026), /Unrecognized dated/u);
  assert.throws(() => flenHolidayDates([lines.slice(0, 5).join("\n")], 2026), /Incomplete/u);
});

test("Flen keeps the current winter edition and timestamp on archive failure without leaking them into next winter", async () => {
  const section = () => ({ hours: [{ label: "Allmänt bad", kind: "swim" }, { label: "Motionssim", kind: "swim" },
    { label: "Entré", kind: "entry" }], exceptions: [], sources: {} });
  const exception = { from: "2026-12-23", to: "2026-12-23", kind: "swim", label: "Allmänt bad", intervals: [{ start: 600, end: 930 }] };
  const status = { url: pdf + "#page=3", checkedAt: "2026-12-13T12:20:00Z" };
  const old = { ...section(), exceptions: [exception], sources: { status } };
  const checked = [];
  const fail = async url => { checked.push(url); throw new Error("offline"); };
  const trySource = async (_, read) => { try { return await read(); } catch { return undefined; } };
  const opening = "<main><p>Kassan stänger alltid 30 min innan badtidens slut.</p></main>";
  const now = section();
  await collectFlenHolidayHours(now, old, opening, "2026-12-14", "2026-12-14T12:20:00Z", fail, trySource);
  assert.deepEqual(checked, [archive]);
  assert.deepEqual(now.exceptions, [exception]);
  assert.deepEqual(now.sources.status, status);
  const next = section();
  await collectFlenHolidayHours(next, now, opening, "2027-12-14", "2027-12-14T12:20:00Z", fail, trySource);
  assert.equal(next.exceptions.length, 0);
  assert.equal(next.sources.status, undefined);
});
