import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { mergeSundbybergHolidayRows, sundbybergHolidayRows } from "../scripts/sundbyberg-holiday-hours.mjs";

const source = { url: "https://www.sundbyberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-och-gym/oppettider",
  checkedAt: "2026-12-13T12:24:00Z" };
const groups = [
  { label: "Simhall", kind: "swim", heading: "Simhallens öppettider" },
  { label: "Gym", kind: "gym", heading: "Gymmets öppettider" },
  { label: "Reception", kind: "entry", heading: "Kaféet och receptionens öppettider" },
];
const scope = (label, kind) => ({ label, kind });
const section = visible => ({ hours: groups.map(group => scope(group.label, group.kind)), exceptions: visible ?? [], sources: {} });
const entry = (date, label, kind, intervals) => ({ from: date, to: date, label, kind, intervals });
const widget = (caption, id, rows) => '<section id="svid12_' + id + '" class="sv-se-soleil-openingHours-week">'
  + "<h2>" + caption + "</h2><script>AppRegistry.registerInitialState('12." + id + "',"
  + JSON.stringify({ heading: caption, deviantHours: rows }) + ");</script></section>";
const html = (change = (_, rows) => rows) => '<link rel="canonical" href="' + source.url + '"><main>'
  + groups.map(({ heading }, i) => widget(heading, String(i + 1), change(i, [
    { date: "2026-12-15", closed: false, open: "06:30", close: "15:30" },
    { date: "2026-12-23", closed: false, open: "06:30", close: "12:00", open2: "15:00", close2: i === 0 ? "16:30" : "17:00" },
    { date: "2026-12-24", closed: true }, { date: "2027-03-05", closed: true },
  ]))).join("") + "</main>";

test("Sundbyberg imports future swim, gym and reception holidays without extrapolating ordinary hours", () => {
  const visible = groups.map(({ label, kind }) => entry("2026-12-15", label, kind, [{ start: 390, end: 930 }]));
  const data = section(visible);
  mergeSundbybergHolidayRows(load(html()), data, undefined, source, "2026-12-13");
  assert.equal(data.exceptions.length, 9);
  assert.deepEqual(data.sources.status, source);
  const swim = data.exceptions.find(x => x.from === "2026-12-23" && x.kind === "swim");
  const entryHours = data.exceptions.find(x => x.from === "2026-12-23" && x.kind === "entry");
  assert.equal(swim.intervals.at(-1).end, 990);
  assert.equal(entryHours.intervals.at(-1).end, 1020);
  assert.equal(data.exceptions.filter(x => x.from === "2026-12-24" && !x.intervals.length).length, 3);
  assert.equal(data.exceptions.some(x => x.from === "2026-12-25" || x.from === "2027-03-05"), false);
});

test("Sundbyberg refuses conflicts and keeps last-good dates when state cannot be reverified", () => {
  const prior = section();
  mergeSundbybergHolidayRows(load(html()), prior, undefined, source, "2026-12-13");
  const bad = html((i, rows) => i ? rows : [...rows, rows[1]]);
  assert.throws(() => sundbybergHolidayRows(load(bad), section(), source, "2026-12-14"), /Duplicate/u);
  const visible = [entry("2026-12-15", "Simhall", "swim", [{ start: 390, end: 945 }])];
  assert.throws(() => sundbybergHolidayRows(load(html()), section(visible), source, "2026-12-14"), /conflicts/u);
  const retry = section(visible);
  mergeSundbybergHolidayRows(load(bad), retry, prior, { ...source, checkedAt: "2026-12-14T12:24:00Z" }, "2026-12-14");
  assert.deepEqual(retry.sources.status, source);
  assert.equal(retry.exceptions.filter(x => x.from === "2026-12-15" && x.kind === "swim").length, 1);
  assert.deepEqual(retry.exceptions.find(x => x.from === "2026-12-15" && x.kind === "swim").intervals, [{ start: 390, end: 945 }]);
  assert.equal(retry.exceptions.filter(x => x.from === "2026-12-24").length, 3);
});
