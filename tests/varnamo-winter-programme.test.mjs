import assert from "node:assert/strict";
import test from "node:test";
import { addDays, hoursFor } from "../src/availability.ts";
import { collectVarnamoGirlsSwim, collectVarnamoWinter, parseVarnamoWinterProgramme } from "../scripts/varnamo-winter-programme.mjs";

const origin = "https://kommun.varnamo.se";
const route = "/miniwebbar/varnamo-simhall/nyhetsarkiv/nyhetsarkiv/2026-12-11-jullovsprogram.html";
const config = { url: origin + route, from: "2026-12-21", to: "2027-01-06" };
const dates = Array.from({ length: 17 }, (_, i) => addDays(config.from, i));
const current = "2026-12-13", stamp = current + "T12:00:00Z";
const opening = '<a href="' + route + '">Jullovsprogram</a>';
const weekday = new Intl.DateTimeFormat("sv-SE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const names = ["Stora bassängen", "Mellanbassängen", "Plaskbassängen"];
const groups = [...names.map(label => ({ label, kind: "swim" })), { label: "Insläpp", kind: "entry" }]
  .map(g => ({ ...g, week: Array(7).fill([{ start: 480, end: 1000 }]) }));
const tab = (caption, ranges) => "<table><caption>" + caption + "</caption>" + ranges.map(([time, note]) =>
  "<tr><th>" + time + "</th><th>" + note + "</th></tr>").join("") + "</table>";
const closed = new Set(["2026-12-24", "2026-12-25", "2027-01-01"]);
const normal = [["10.00-13.30", "Öppet"], ["13.30-14.00", "Medlemstid"]];
const html = '<div class="vmo-main__indented-main-content"><h1>Jullovsprogram</h1>' +
  '<p>Under jullovet, 21 december-6 januari har simhallen, bastun, motionscentret och receptionen ändrade öppettider.</p>' +
  dates.map(date => {
    const label = weekday.format(new Date(date + "T12:00Z"));
    const caption = name => "Öppettider " + name + ", " + label + ".";
    const day = '<div class="vmo-accordion">' + label + '</div><div class="sv-layout">';
    return day + (closed.has(date)
      ? "<p>Simhallen, motionscentret, bastun och receptionen är stängda.</p><h3>Receptionen</h3><p>Stängt</p>"
      : names.map((name, i) => tab(caption(name.toLowerCase()), i ? normal :
        [["10.00-11.00", "Motionssim"], ["11.00-13.30", "Hinderbana och lek"], ["13.30-14.00", "Medlemstid: Motionssim och lek"]])).join("") +
        "<h3>Receptionen</h3><p>10.00-13.30</p>" + tab(caption("bastun"), normal)) + "</div>";
  }).join("") + "</div>";
const initial = () => ({ hours: structuredClone(groups), exceptions: [], notices: [], schedules: [],
  sources: { hours: { url: origin + "/miniwebbar/varnamo-simhall/oppettider.html", checkedAt: stamp } } });
const runner = async (_, read) => {
  try { return await read(); } catch { return undefined; }
};

test("Värnamo reads the whole exact winter edition, distinct staffed entry and members' water times", async () => {
  assert.equal(parseVarnamoWinterProgramme(html, dates).length, 17);
  const section = initial();
  await collectVarnamoWinter(section, undefined, opening, config, current, stamp, async url => {
    assert.equal(url, config.url);
    return html;
  }, runner);
  assert.equal(section.exceptions.length, 17 * 4);
  const on = (index, date) => hoursFor(section, section.hours[index], date);
  assert.deepEqual(on(0, "2027-01-06"), [
    { start: 600, end: 660, note: "Motionssim" }, { start: 660, end: 810, note: "Hinderbana och lek" },
    { start: 810, end: 840, note: "Medlemstid: Motionssim och lek", restricted: true },
  ]);
  assert.deepEqual(on(3, "2027-01-06"), [{ start: 600, end: 810 }]);
  assert.deepEqual(on(0, "2027-01-01"), []);
  assert.deepEqual(on(0, "2027-01-07"), [{ start: 480, end: 1000 }]);
  assert.equal(section.schedules.length, 1);
  assert.ok(section.schedules[0].windows.every(x => x.end === 810));
  assert.throws(() => parseVarnamoWinterProgramme(html.replace("6 januari.", "7 januari."), dates), /holiday table/iu);
  assert.throws(() => parseVarnamoWinterProgramme(html.replace('class="vmo-accordion"', ""), dates), /day list/iu);

  const fallback = initial();
  await collectVarnamoWinter(fallback, section, opening, config, current, current + "T13:00:00Z",
    async () => { throw Error("Unavailable"); }, runner);
  assert.deepEqual(fallback.exceptions, section.exceptions);
  assert.deepEqual(fallback.sources.hours, section.sources.hours);
  assert.equal(fallback.schedules[0].checkedAt, stamp);

  const wrong = initial();
  let called = false;
  await collectVarnamoWinter(wrong, undefined, '<a href="/news">Jullovsprogram</a>', config, current, stamp,
    async () => { called = true; return html; }, runner);
  assert.equal(called, false);
  assert.equal(wrong.exceptions.length, 0);
});

test("Värnamo restricts only the advertised girls’ session", async () => {
  const section = initial();
  const date = "2026-12-19";
  const url = origin + "/miniwebbar/varnamo-simhall/nyhetsarkiv/nyhetsarkiv/2026-12-05-tjejtid-i-simhallen-och-motionscentret.html";
  const link = '<a href="' + url + '">Tjejtid</a>';
  const page = '<h1>Tjejtid i simhallen och motionscentret</h1><p class="sv-font-nyheter-ingress">' +
    'Lördag 19 december kl. 12.00-16.00 erbjuder vi en tjejtid i simhallen, bastun och motionscentret.</p>';
  await collectVarnamoGirlsSwim(section, undefined, link, { date, url }, current, async () => page, runner);
  assert.deepEqual(hoursFor(section, section.hours[0], date), [
    { start: 480, end: 720 }, { start: 720, end: 960, note: "Tjejtid", restricted: true }, { start: 960, end: 1000 },
  ]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-20"), [{ start: 480, end: 1000 }]);
  assert.equal(section.notices[0].url, url);
  const mismatch = initial();
  await collectVarnamoGirlsSwim(mismatch, undefined, link, { date, url }, current, async () => page.replace("19 december", "20 december"), runner);
  assert.equal(mismatch.exceptions.length, 0);
});
