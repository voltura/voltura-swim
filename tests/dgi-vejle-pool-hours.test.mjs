import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { dgiVejleHours, dgiVejleId, dgiVejleTickets, parseDgiVejle } from "../scripts/dgi-vejle-pool-hours.mjs";

const inputs = {
  checkedAt: "2026-12-10T18:00:00.000Z",
  url: dgiVejleHours,
};
const line = (name, value) => `<li><span>${name}</span><span>${value}</span></li>`;
const ul = rows => `<ul>${rows.map(([name, value]) => line(name, value)).join("")}</ul>`;
const exit = "Lukketidspunktet er, når du skal forlade bassinområdet og gå til omklædningen.";
const rowNames = ["Sportsbassin", "Varmtvands- og soppebassin", "Undervisningsbassin og lille rutchebane", "Springbassin og stor rutschebane"];
const poolRows = [
  ["Mandag - torsdag", "5.30 - 21.30", "7.00 - 21.30"],
  ["Fredag", "5.30 - 20.00", "7.00 - 20.00"],
  ["Lørdag", "7.00 - 18.00", "7.00 - 18.00"],
  ["Søndag og helligdage", "8.00 - 19.00", "8.00 - 19.00"],
];
const holidayDays = [
  "Torsdag d. 24. december", "Fredag d. 25. december", "Lørdag d. 26. december", "Søndag d. 27. december",
  "Mandag d. 28. december", "Tirsdag d. 29. december", "Onsdag d. 30. december", "Torsdag d. 31. december", "Fredag d. 1. januar",
];
const holiday = rows => `<section class="openinghours-block"><h1>Julen 2026</h1>${ul(rows.map((text, i) => [holidayDays[i], text]))}</section>`;
const poolHoliday = ["8.00 - 12.00", "Lukket", "8.00 - 19.00", "8.00 - 19.00",
  ...Array(3).fill("Sportsbassin 5.30 - 21.30 | Varmtvand 7.00 - 21.30"), "8.00 - 12.00", "Lukket"];
const saleHoliday = ["Lukket", "Lukket", "Lukket", "9.00-14.00", "9.00-14.00", "9.00-14.00", "9.00-14.00", "8.00-11.00", "Lukket"];
const pool = `<main><section class="openinghours-block"><h2>Åbningstider svømmehallen</h2>${
  poolRows.map(([name, sport, warm]) => `<div><h3>${name}</h3><p>${exit}</p>${
    ul(rowNames.map((row, i) => [row + " | 27°", i ? warm : sport]))}</div>`).join("")
}</section><h4>Undervisningsbassinet er reserveret</h4>
<p>Vejle Svømmeklub benytter hele Undervisningsbassinet på følgende tidspunkter:</p>
<p>Mandag kl. 14.00–17.00<br>Fredag kl. 14.00–18.00</p>
<p>I disse tidsrum er Undervisningsbassinet derfor ikke tilgængeligt for øvrige gæster. Svømmehallens øvrige bassiner kan benyttes som normalt.</p>
${holiday(poolHoliday)}</main>`;
const ticket = `<main><section class="openinghours-block"><h2>Åbningstider receptionen</h2>
<h3>Reception og billetsalg</h3>${ul([
  ["Mandag - torsdag", "6.00 - 21.00"], ["Fredag", "6.00 - 19.00"], ["Lørdag", "7.00 - 17.30"], ["Søn - og helligdage", "8.00 - 18.30"],
])}</section>${holiday(saleHoliday)}</main>`;

test("DGI Vejle separates ticket-sales service, basin exit and teaching reservations", () => {
  const data = parseDgiVejle(pool, inputs, dgiVejleId, ticket);
  const { hours } = data;
  const section = { ...data, holidays: [] };
  const sports = hours.find(group => group.label === "Sportsbassin");
  const teaching = hours.find(group => group.label === "Undervisningsbassin");
  assert.deepEqual(hours.find(group => group.kind === "entry")?.week, Array(7).fill(null));
  assert.equal(sports.poolLength, undefined);
  for (const [date, start, end] of [
    ["2026-12-14", 330, 1290],
    ["2026-12-11", 330, 1200],
    ["2026-12-12", 420, 1080],
    ["2026-12-13", 480, 1140],
  ]) assert.deepEqual(hoursFor(section, sports, date), [{ start, end }], date);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-14"), [{ start: 420, end: 840 }, { start: 1020, end: 1290 }]);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-11"), [{ start: 420, end: 840 }, { start: 1080, end: 1200 }]);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-12"), [{ start: 420, end: 1080 }]);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-13"), [{ start: 480, end: 1140 }]);
});

test("DGI Vejle holiday scope never assigns a hall-wide timetable or warm-water row to an unconfirmed basin", () => {
  const { exceptions } = parseDgiVejle(pool, inputs, dgiVejleId, ticket);
  const find = (date, label) => exceptions.find(e => e.from === date && e.label === label);
  assert.deepEqual(find("2026-12-24", "Svømmehallen – jul").intervals, [{ start: 480, end: 720 }]);
  assert.deepEqual(find("2026-12-26", "Svømmehallen – jul").intervals, [{ start: 480, end: 1140 }]);
  assert.deepEqual(find("2026-12-25", undefined).intervals, []);
  assert.deepEqual(find("2027-01-01", undefined).intervals, []);
  assert.deepEqual(find("2026-12-28", "Sportsbassin").intervals, [{ start: 330, end: 1290 }]);
  assert.deepEqual(find("2026-12-28", "Varmtvandsbassin").intervals, [{ start: 420, end: 1290 }]);
  assert.equal(find("2026-12-28", "Springbassin").unconfirmed, true);
  assert.deepEqual(find("2026-12-31", "Svømmehallen – jul").intervals, [{ start: 480, end: 720 }]);
  assert.equal(find("2026-12-31", "Reception og billetsalg"), undefined);
  assert.equal(find("2026-12-31", "Sportsbassin").unconfirmed, true);
});

test("DGI Vejle restores ordinary basin hours despite the misprinted reception time on New Year's Eve", () => {
  const page = (url, html) => `<link rel="canonical" href="${url}">${html}`;
  const swimming = page(dgiVejleHours, pool);
  const reception = page(dgiVejleTickets, ticket.replace("8.00-11.00", "8-00-11.00"));
  const source = {url:dgiVejleHours, checkedAt:"2026-12-30T14:00:00Z"};
  const data = parseDgiVejle(swimming, source, dgiVejleId, reception);
  const tabbed = swimming.replace("<div><h3>Fredag", `<button id="card" role="tab" data-opening-hours-toggle aria-controls="panel"
    data-opening-hours-target="panel">Fredag</button><div hidden aria-hidden="true" id="panel" role="tabpanel"
    data-opening-hours-panel aria-labelledby="card"><h3>Fredag`);
  assert.deepEqual(parseDgiVejle(tabbed, source, dgiVejleId, reception), data);
  assert.throws(() => parseDgiVejle(tabbed.replace('aria-controls="panel"', 'aria-controls="other"'), source, dgiVejleId, reception));
  const read = (group, date) => hoursFor({...data, holidays:[]}, group, date, "dk");
  const [sports,,teaching,,special,entry] = data.hours;
  assert.equal(read(entry, "2026-12-31"), null);
  assert.deepEqual(read(special, "2026-12-31"), [{start:480,end:720}]);
  assert.deepEqual(read(sports, "2027-01-01"), []);
  assert.equal(read(special, "2027-01-02"), null);
  assert.deepEqual(read(sports, "2027-01-02"), [{start:420,end:1080}]);
  assert.deepEqual(read(teaching, "2027-01-04"), [{start:420,end:840},{start:1020,end:1290}]);
  const later = parseDgiVejle(swimming.replace(holiday(poolHoliday), ""), {...source,checkedAt:"2027-01-07T10:00:00Z"},
    dgiVejleId, page(dgiVejleTickets, ticket.replace(holiday(saleHoliday), "")));
  assert.deepEqual(later.exceptions, []);
  assert.deepEqual(later.hours[2].week, teaching.week);
  assert.throws(() => parseDgiVejle(swimming, source, dgiVejleId, reception.replace("8-00-11.00","8-00-12.00")), /invalid opening/u);
  assert.throws(() => parseDgiVejle(swimming.replace("</main>","<p>10. januar lukket</p></main>"), source, dgiVejleId, reception), /notice/u);
});

test("DGI Vejle rejects changed scope, ambiguous rows and out-of-edition data", () => {
  assert.throws(() => parseDgiVejle(pool.replace("Sportsbassin", "Unclear basin"), inputs, dgiVejleId, ticket), /basin row/u);
  assert.throws(() => parseDgiVejle(pool, inputs, dgiVejleId, ticket.replace("Julen 2026", "Julen 2027")), /Julen 2026/u);
  assert.throws(() => parseDgiVejle(pool.replace(exit, "Unknown"), inputs, dgiVejleId, ticket), /pool-exit/u);
  assert.throws(() => parseDgiVejle(pool, { ...inputs, checkedAt: "2027-01-01T23:00:00Z" }, dgiVejleId, ticket), /edition/u);
});

test("production refresh adds the DGI schedule and preserves it when ticket evidence disappears", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(facility => facility.id === dgiVejleId);
  assert.equal(seed.facilities.length, 1);
  const fetchImpl = async url => new Response(url === dgiVejleHours ? pool : ticket, { headers: { "content-type": "text/html" } });
  const result = await refreshNordicCatalogue(seed, { now: new Date(inputs.checkedAt), fetchImpl, report: () => {} });
  const [venue] = result.facilities;
  const [section] = venue.sections;
  assert.equal(section.sources.hours.checkedAt, inputs.checkedAt);
  assert.equal(section.hours.length, 6);
  const checkAt = (date, minute) => availability(venue, new Date(inputs.checkedAt), true, [section], { date, minute }).kind;
  for (const [date, minute] of [["2026-12-24", 600], ["2026-12-26", 600],
    ["2026-12-28", 480], ["2026-12-28", 600], ["2026-12-31", 600]]) {
    assert.notEqual(checkAt(date, minute), "open", date);
  }
  const festive = section.hours.find(group => group.label === "Svømmehallen – jul");
  assert.deepEqual(plannedSwimWindows(section, festive, new Date(inputs.checkedAt),
    { date: "2026-12-31", minute: 690, duration: 20 }),
  []);
  const after = await refreshNordicCatalogue(result, {
    now: new Date("2026-12-10T18:01:00Z"), report: () => {},
    fetchImpl: async (url, opts) => url === dgiVejleTickets ? new Response("", { status: 404 }) : fetchImpl(url, opts),
  });
  assert.deepEqual(after, result);
});
