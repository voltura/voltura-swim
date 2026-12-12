import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { hameenlinnaPools, hameenlinnaExceptionsUrl, parseHameenlinnaPool } from "../scripts/hameenlinna-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { plannedSwimWindows } from "../src/availability.ts";

const now = new Date("2026-12-10T21:46:00Z");
const getSeed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: hameenlinnaPools.map(p => snapshot.facilities.find(f => f.id === p.id)) };
};
const headings = ["Hämeenlinnan uimahalli", "Lammin uimahalli"];
const hall = (title, week) => "<h1>" + title + "</h1><h3>Aukioloajat</h3><p>" + week.join("<br>") +
  "</p><p>Uinti- ja kuntoiluaika on kaksi tuntia. Lippujen myynti lopetetaan tuntia ennen sulkemisaikaa. Uintiaika loppuu puoli tuntia ennen sulkemista.</p>";
const hallPages = [
  hall(headings[0], ["maanantai klo 6.00-20.30", "tiistai klo 11.00-20.30", "keskiviikko klo 6.00-20.30",
    "torstai klo 6.00-20.30", "perjantai klo 6.00-20.30", "lauantai klo 11.00-17.00", "sunnuntai klo 11.00-17.00"]),
  hall(headings[1], ["maanantai suljettu", "tiistai klo 6.00-20.00", "keskiviikko klo 13.00-20.00",
    "torstai klo 6.00-20.00", "perjantai klo 13.00-20.00", "lauantain klo 10.00-17.00", "sunnuntai suljettu"]),
];
const table = (heading, data) => "<table><tbody><tr><td><strong>" + heading + ":</strong></td><td></td></tr>" +
  data.map(([date, text]) => "<tr><td>" + date + "</td><td>" + text + "</td></tr>").join("") + "</tbody></table>";
const closed = [["24.12.2026", "Suljettu"], ["25.12.2026", "Suljettu"]];
const december = (title, pre, boxing) => table(title, [
  ["5.12. 2026", "Avoinna normaalisti klo " + boxing], ["6.12.2026", "Suljettu"],
  ["23.12.2026", "Avoinna normaalisti klo " + pre], ...closed,
  ["26.12.2026", "Avoinna normaalisti klo " + boxing], ["31.12.2026", "Avoinna klo 6.00 – 15.00"],
]);
const january = (title, end) => table(title, [["1.1.2027", "Suljettu"], ["6.1.2027", "Avoinna " + end]]);
const month = name => "<p><strong>" + name + "</strong></p>";
const arena = rows => table("Loimua Areena, Säästöpankki Areena ja Salibandyhalli, Ulkokentät (Pulleri,Tekojää ja Iittalan urheilukenttä)", rows);
// Monthly programme Nov 2026-Jun 2027 as published: Helmikuu and
// Maaliskuu 2027 headings carry no tables, Apr/May are arena-only.
const holidays = "<h1>Liikuntahallien poikkeusaukiolot</h1>" +
  month("Marraskuu 2026") +
  table(headings[0], [["13.11.2026", "Avoinna klo 6.00 – 12.00"], ["14.11.2026", "Suljettu"], ["15.11.2026", "Suljettu"]]) +
  month("Joulukuu 2026") +
  table("Toimisto / Asiakaspalvelu (Kiekkoritarinkuja 3A)", [["23.12.2026", "Avoinna klo 9.00 – 12.00"], ...closed, ["31.12.2026", "Avoinna klo 9.00 – 12.00"]]) +
  december(headings[0], "6.00 – 20.30", "11.00 – 17.00") +
  december(headings[1], "13.00 – 20.00", "10.00 – 17.00") +
  month("Tammikuu 2027") +
  table("Kaikki liikuntapaikat", [["1.1. 2027 Uuden vuoden päivä", "Suljettu"]]) +
  table("Toimisto / Asiakaspalvelu (Kiekkoritarinkuja 3A)", [["1.1.2027", "Suljettu"], ["6.1.2027", "Suljettu"]]) +
  january(headings[0], "klo 10.00 – 17.00") + january(headings[1], "normaalisti 13.00 – 20.00") +
  month("Helmikuu 2027") + month("Maaliskuu 2027") +
  month("Huhtikuu 2027") + arena([["30.4.2027", "Avoinna klo 7.00 – 15.00"], ["", ""]]) +
  month("Toukokuu 2027") + arena([["1.5.2027", "Suljettu"], ["", ""]]) +
  month("Kesäkuu 2027") + arena([["23.6.2027", "Avoinna klo 7.00 – 15.00"], ["24.6.2027", "Suljettu"], ["25.6.2027", "Suljettu"]]);
const refresh = (data, time = now, holidayPage = holidays, pages = hallPages, report = () => {}) =>
  refreshNordicCatalogue(data, { now: time, report,
    fetchImpl: async url => new Response(url === hameenlinnaExceptionsUrl ? holidayPage : pages[hameenlinnaPools.findIndex(p => p.url === url)]) });

test("Hämeenlinna holiday rows are scoped by venue and keep swimming separate from entry", async () => {
  const seed = await getSeed();
  const result = await refresh(seed);
  const [hml, lammi] = result.facilities.map(f => f.sections[0]);
  const slots = (s, day, kind) => s.exceptions.find(x => x.from === day && x.kind === kind)?.intervals;
  for (const section of [hml, lammi]) {
    assert.equal(section.hours.length, 2);
    for (const day of ["2026-12-24", "2026-12-25", "2027-01-01"]) {
      assert.deepEqual(slots(section, day, "entry"), []);
      assert.deepEqual(slots(section, day, "swim"), []);
    }
    assert.deepEqual(slots(section, "2026-12-31", "entry"), [{ start: 360, end: 840 }]);
    assert.deepEqual(slots(section, "2026-12-31", "swim"), [{ start: 360, end: 870 }]);
    const plan = (date, minute, duration) => plannedSwimWindows(section, section.hours[1], now, { date, minute, duration });
    assert.equal(plan("2026-12-31", 830, 40).length, 1);
    assert.equal(plan("2026-12-31", 830, 45).length, 0);
    assert.equal(plan("2026-12-31", 840, 15).length, 0);
    assert.equal(plan("2026-12-24", 720, 30).length, 0);
  }
  assert.deepEqual(slots(hml, "2026-12-26", "swim"), [{ start: 660, end: 990 }]);
  assert.deepEqual(slots(lammi, "2026-12-26", "swim"), [{ start: 600, end: 990 }]);
  assert.deepEqual(slots(hml, "2027-01-06", "swim"), [{ start: 600, end: 990 }]);
  assert.deepEqual(slots(lammi, "2027-01-06", "swim"), [{ start: 780, end: 1170 }]);
  assert.deepEqual(hml.hours[0].week[1], [{ start: 660, end: 1170 }]);
  assert.deepEqual(lammi.hours[1].week[0], []);
  assert.deepEqual(lammi.hours[1].week[6], []);
  // February gate (C r13) is Lammi-only: Helmikuu 2027 heading empty in
  // the monthly programme, so Lammi runs to 2027-02-28 while the
  // Hämeenlinna sibling keeps 2027-01-31.
  assert.equal(lammi.hours[0].validTo, "2027-02-28");
  assert.equal(lammi.hours[1].validTo, "2027-02-28");
  assert.equal(hml.hours[0].validTo, "2027-01-31");
  assert.equal(lammi.exceptions.some(x => x.from >= "2027-02-01"), false);
  assert.equal(seed.facilities.length, 2);
});

test("Hämeenlinna refresh keeps last-good data for missing holidays or a changed cutoff", async () => {
  const active = await refresh(await getSeed());
  const later = new Date("2026-12-11T08:00:00Z");
  const withoutLammi = holidays.replace(january(headings[1], "normaalisti 13.00 – 20.00"), "");
  const brokenHoliday = await refresh(active, later, withoutLammi);
  assert.deepEqual(brokenHoliday.facilities[1], active.facilities[1]);
  assert.equal(brokenHoliday.facilities[0].sections[0].sources.hours.checkedAt, later.toISOString());
  const brokenCutoff = await refresh(active, later, holidays, [hallPages[0].replace("puoli tuntia", "15 minuuttia"), hallPages[1]]);
  assert.deepEqual(brokenCutoff.facilities[0], active.facilities[0]);
  assert.equal(brokenCutoff.facilities[1].sections[0].sources.hours.checkedAt, later.toISOString());
});

test("Lammi February gate throws on a February row, arena drift, or March", () => {
  const source = { url: hameenlinnaPools[1].url, checkedAt: now.toISOString() };
  const parse = (extra, at = source) => parseHameenlinnaPool(hallPages[1], at, "fi-lammin-uimahalli", extra);
  assert.equal(parse(holidays).hours[0].validTo, "2027-02-28");
  // A Lammi table under Helmikuu 2027 breaks the pinned structure.
  assert.throws(() => parse(holidays.replace(month("Maaliskuu 2027"),
    table(headings[1], [["15.2.2027", "Suljettu"]]) + month("Maaliskuu 2027"))),
    /monthly exceptions programme changed/);
  // A February row inside the existing January Lammi table throws on
  // the exact dated-row pin.
  assert.throws(() => parse(holidays.replace(
    january(headings[1], "normaalisti 13.00 – 20.00"),
    table(headings[1], [["1.1.2027", "Suljettu"], ["6.1.2027", "Avoinna normaalisti 13.00 – 20.00"], ["15.2.2027", "Suljettu"]]))),
    /Lammi exceptions changed/);
  // Apr/May arena rows are pinned exact; a pool row cannot hide there.
  assert.throws(() => parse(holidays.replace("30.4.2027", "30.4.2027").replace(
    "Avoinna klo 7.00 – 15.00", "Avoinna klo 7.00 – 16.00")),
    /April\/May arena rows changed/);
  assert.throws(() => parse(holidays.replace(month("Helmikuu 2027"), "")),
    /monthly exceptions programme changed/);
  // Edition gate: 28.2 still parses, 1.3 throws (March not claimed);
  // the Hämeenlinna sibling already throws on 1.2.
  assert.equal(parse(holidays, { ...source, checkedAt: "2027-02-28T10:00:00Z" }).hours[0].validTo, "2027-02-28");
  assert.throws(() => parse(holidays, { ...source, checkedAt: "2027-03-01T10:00:00Z" }),
    /needs review/);
  assert.throws(() => parseHameenlinnaPool(hallPages[0],
    { url: hameenlinnaPools[0].url, checkedAt: "2027-02-01T10:00:00Z" },
    "fi-hameenlinnan-uimahalli", holidays), /needs review/);
});
