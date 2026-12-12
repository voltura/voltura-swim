import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { hoursFor, availability, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { lappeenrantaPools, lappeenrantaSummary } from "../scripts/lappeenranta-pool-hours.mjs";

const main = "Lappeenrannan uimahalli";
const other = "Lauritsalan uimahalli";
const regularRule = "Lipunmyynti päättyy 45 min ennen uimahallin sulkemisaikaa. Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika 2 tuntia.";
const cashierRule = "Lipunmyynti kassapisteellä päättyy 45 min ennen uimahallin sulkemisaikaa, jonka jälkeen lippuja saa automaatista korttimaksulla. Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika 2 tuntia.";
const summary = `<h1>Uimahallien aukioloajat</h1><h1>${main} ja kuntosali</h1><p>${regularRule}</p>
<h1>${other} ja kuntosali</h1><p>${cashierRule}</p>`;
const common = ["24.-26.12. suljettu", "31.12. klo 6-16", "1.1. suljettu", "6.1. klo 10-18"];
const mainDates = [...common, "11.12. yleisöuintiaika klo 12-14.30, lasten vesitapahtuma klo 16-20",
  "14.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas ja hyppyallas suljettu",
  "16.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas ja hyppyallas suljettu",
  "23.12. klo 6-16", "23.1. suljettu, uintikilpailut"];
const otherDates = [...common, "lauantaina 12.12., 9.1., 6.2., 6.3., 3.4. uimahalli avautuu klo 13, lasten vesipeuhu klo 11-13",
  "ti 15.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas suljettu", "23.12. klo 10-16"];
const list = entries => "<ul>" + entries.map(value => "<li>" + value + "</li>").join("") + "</ul>";
const venue = (title, firstRows, dated) => "<h1>" + title + '</h1><h3 id="alkaen">10.8.2026 alkaen</h3>' +
  list([...firstRows, "la klo 11-19", title === main ? "su klo 10-18" : "su klo 10-18 " + regularRule]) +
  (title === main ? "<p>" + regularRule + "</p>" : "") + '<h3 id="poikkeavat-aukioloajat">Poikkeavat aukioloajat</h3>' + list(dated);
const pages = [
  venue(main, ["ma, ke, to klo 6-20", "ti, pe klo 12-20"], mainDates),
  venue(other, ["ma, ke klo 12-20", "ti, to, pe klo 6-20"], otherDates),
];
const now = new Date("2026-12-11T08:00:00Z");
const getSeed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: lappeenrantaPools.map(entry => snapshot.facilities.find(f => f.id === entry.id)) };
};
const collect = (snapshot, { at = now, primary = pages, shared = summary, sharedStatus = 200 } = {}) =>
  refreshNordicCatalogue(snapshot, { now: at, report: () => {}, fetchImpl: async url => {
    if (url === lappeenrantaSummary) return new Response(shared, { status: sharedStatus });
    return new Response(primary[lappeenrantaPools.findIndex(entry => entry.url === url)]);
  } });

test("Lappeenranta refreshes known public admission and pool hours, including competition closure", async () => {
  const result = await collect(await getSeed());
  const first = result.facilities[0].sections[0];
  const [entry, swim] = first.hours;
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-23"]) {
    assert.deepEqual(hoursFor(first, entry, date), []);
    assert.deepEqual(hoursFor(first, swim, date), []);
  }
  assert.deepEqual(hoursFor(first, swim, "2026-12-23"), [{ start: 360, end: 930 }]);
  assert.deepEqual(hoursFor(first, entry, "2026-12-23"), [{ start: 360, end: 915 }]);
  assert.deepEqual(hoursFor(first, swim, "2026-12-11"), [{ start: 720, end: 870 }]);
  assert.equal(hoursFor(first, entry, "2026-12-11"), null);
  const plan = date => plannedSwimWindows(first, swim, now, date);
  assert.equal(plan({ date: "2026-12-23", minute: 910, duration: 20 })[0].lastEntry, 915);
  assert.equal(plan({ date: "2026-12-23", minute: 915, duration: 5 }).length, 0);
});

test("Lauritsala's known pool hours do not turn the staffed cashier cutoff into final admission", async () => {
  const result = await collect(await getSeed());
  const facility = result.facilities[1];
  const section = facility.sections[0];
  const [entry, swim] = section.hours;
  assert.equal(hoursFor(section, entry, "2026-12-14"), null);
  assert.equal(hoursFor(section, entry, "2026-12-23"), null);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 930 }]);
  for (const date of ["2026-12-12", "2027-01-09", "2027-02-06", "2027-03-06", "2027-04-03"]) {
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 780, end: 1110 }]);
    assert.equal(hoursFor(section, entry, date), null);
  }
  assert.equal(hoursFor(section, swim, "2027-03-28"), null);
  assert.equal(availability(facility, now, true, facility.sections, { date: "2026-12-14", minute: 850 }).kind, "unconfirmed");
  assert.equal(plannedSwimWindows(section, swim, now, { date: "2026-12-14", minute: 1160 }).length, 0);
  assert.deepEqual(hoursFor(section, swim, "2027-01-01"), []);
});

test("Lappeenranta cannot mark an unrecognizable or expired timetable fresh", async () => {
  const good = await collect(await getSeed());
  const later = new Date("2026-12-12T08:00:00Z");
  const changed = await collect(good, { at: later, primary: [pages[0].replace("23.1. suljettu, uintikilpailut", "23.1. klo 11-19"), pages[1]] });
  assert.deepEqual(changed.facilities[0], good.facilities[0]);
  assert.equal(changed.facilities[1].sections[0].sources.hours.checkedAt, later.toISOString());
  for (const [options, id] of [
    [{ at: later, shared: summary.replace("jonka jälkeen lippuja saa automaatista korttimaksulla", "eikä automaatti myy lippuja") }, 1],
    [{ at: later, sharedStatus: 404 }, 0],
    [{ at: new Date("2027-01-31T22:00:00Z") }, 0],
    [{ at: new Date("2027-04-03T22:00:00Z") }, 1],
  ]) assert.deepEqual((await collect(good, options)).facilities[id], good.facilities[id]);
});
