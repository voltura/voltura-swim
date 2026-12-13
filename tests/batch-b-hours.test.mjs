import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

// Batch B (Gothenburg hours batches): municipal pools, north/central half.
// Fixture pages mirror the live official pages as fetched 2026-12-10.
// Times are minutes after midnight, as in the catalogue.

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = id => registry.find(entry => entry.id === id);
const parse = (entry, page, today) =>
  parseRegistered(entry, page, page, today, `${today}T14:00:00Z`).sections[0];
const weekOf = (section, label) => section.hours.find(group => group.label === label).week;
const override = (section, from, label) =>
  section.exceptions.find(item => item.from === from && item.label === label);

test("Pajala parses the standing weekly table and the dated Christmas table", () => {
  const row = cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`;
  const page = `<main><p class="last-update-date">Senast uppdaterad 18 nov. 2026 09:59</p>`
    + `<table><thead><tr><th>Öppettider</th><th>Öppettider bad allmänhet, caféet öppet 1 h längre</th></tr></thead><tbody>`
    + row(["Måndag", "Motionssim 07.00 - 08.25<br>Endast motionssim 14.00 - 20.00"])
    + row(["Tisdag", "Motionssim 07.00 - 08.25<br>Motionssim och bad 14.00 - 20.00"])
    + row(["Onsdag", "Motionssim och bad 14.00 - 20.00"])
    + row(["Torsdag", "Motionssim 07.00 - 08.25<br>Motionssim och bad 14.00 - 20.00"])
    + row(["Fredag", "STÄNGT"])
    + row(["Lördag", "Motionssim och bad 10.00-15.00"])
    + row(["Söndag", "STÄNGT"])
    + `</tbody></table>`
    + `<table><thead><tr><th>Öppettider Jul</th><th>Öppettider bad allmänhet, caféet öppet 1 h längre</th></tr></thead><tbody>`
    + row(["Måndag 21/12", "Motionssim 07.00 - 08.25.<br>Endast motionssim 14.00 - 20.00"])
    + row(["Julafton 24/12", "Motionssim och bad 10.00-13.00"])
    + row(["Lördag 2/1", "Motionssim och bad 10.00-15.00"])
    + row(["Torsdag 7/1", "Motionssim 07.00 - 08.25<br>Motionssim och bad 14.00 - 20.00"])
    + `</tbody></table></main>`;
  const section = parse(venue("pajala-badhus"), page, "2026-12-10");
  assert.deepEqual(weekOf(section, "Allmänbad"), [
    [], [{ start: 840, end: 1200 }], [{ start: 840, end: 1200 }], [{ start: 840, end: 1200 }],
    [], [{ start: 600, end: 900 }], [],
  ]);
  assert.deepEqual(weekOf(section, "Endast motionssim"), [
    [{ start: 420, end: 505 }, { start: 840, end: 1200 }], [{ start: 420, end: 505 }], [],
    [{ start: 420, end: 505 }], [], [], [],
  ]);
  assert.deepEqual(override(section, "2026-12-24", "Allmänbad").intervals, [{ start: 600, end: 780 }]);
  assert.deepEqual(override(section, "2026-12-24", "Endast motionssim").intervals, []);
  assert.deepEqual(override(section, "2027-01-02", "Allmänbad").intervals, [{ start: 600, end: 900 }]);

  assert.deepEqual(override(section, "2027-01-07", "Endast motionssim").intervals, [{ start: 420, end: 505 }]);
  assert.equal(override(section, "2027-01-01", "Allmänbad").unconfirmed, true);
  assert.equal(override(section, "2027-01-01", "Endast motionssim").unconfirmed, true);
  const inline = page.replace(/<\/tbody><\/table><table><thead>(<tr>[\s\S]*?<\/tr>)<\/thead><tbody>/u, "$1");
  const actualShape = parse(venue("pajala-badhus"), inline, "2026-12-10");
  assert.deepEqual(actualShape.exceptions, section.exceptions);
  const janReviewed = inline.replace("18 nov. 2026", "8 jan. 2027");
  const early = parse(venue("pajala-badhus"), janReviewed, "2027-01-08");
  assert.deepEqual(early.exceptions, section.exceptions);
  const mid = parse(venue("pajala-badhus"), janReviewed, "2027-01-10");
  assert.deepEqual(mid.exceptions, []);
  const after = parse(venue("pajala-badhus"), janReviewed, "2027-02-01");
  assert.deepEqual(weekOf(after, "Allmänbad"), weekOf(section, "Allmänbad"));
  assert.deepEqual(after.exceptions, []);
  const rollover = parse(venue("pajala-badhus"), inline, "2028-01-02");
  assert.deepEqual(rollover.exceptions, section.exceptions);
  const partial = inline.replace(row(["Julafton 24/12", "Motionssim och bad 10.00-13.00"]), "");
  assert.equal(override(parse(venue("pajala-badhus"), partial, "2026-12-10"), "2026-12-24", "Allmänbad").unconfirmed, true);
  assert.throws(() => parse(venue("pajala-badhus"), inline.replace("Lördag 2/1","Söndag 2/1"), "2026-12-10"), /Unrecognized Pajala holiday date/u);
  assert.throws(() => parse(venue("pajala-badhus"), inline.replace("Motionssim och bad 10.00-13.00","Skolbad 10.00-13.00"), "2026-12-10"), /Unrecognized Pajala swim hours/u);
});

test("Pajala still reads the older one-table-per-week layout", () => {
  const page = `<main><p class="last-update-date">Senast uppdaterad 18 nov. 2026 09:59</p>`
    + `<table><thead><tr><th>Vecka 50</th><th>Öppettider bad allmänhet</th></tr></thead><tbody>`
    + `<tr><td>Måndag</td><td>Motionssim 07.00 - 08.25<br>Endast motionssim 14.00 - 20.00</td></tr>`
    + `<tr><td>Tisdag</td><td>Motionssim och bad 14.00 - 20.00</td></tr>`
    + `</tbody></table></main>`;
  const section = parse(venue("pajala-badhus"), page, "2026-12-10");
  assert.deepEqual(override(section, "2026-12-07", "Endast motionssim").intervals,
    [{ start: 420, end: 505 }, { start: 840, end: 1200 }]);
  assert.deepEqual(override(section, "2026-12-08", "Allmänbad").intervals, [{ start: 840, end: 1200 }]);
});

test("Pajala malformed publication retains the previous Swedish source stamp and programme", async () => {
  const priorStamp = "2026-12-11T00:00:00Z";
  const old = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"))
    .facilities.find(facility => facility.id === "pajala-badhus");
  old.sections[0].sources.hours.checkedAt = priorStamp;
  const result = await importRegistered(async url => {
    if (url === venue("pajala-badhus").url) return '<main><p class="last-update-date">Senast uppdaterad 18 nov. 2026</p><table><tr><th>Öppettider</th><th>bad allmänhet</th></tr><tr><td>Måndag</td><td>Skolbad 10.00-13.00</td></tr></table></main>';
    throw new Error("Unrelated source");
  }, async (_, action, fallback) => {
    try { return await action(); } catch { return fallback; }
  }, { facilities: [old] }, "2026-12-11T01:00:00Z", "2026-12-11");
  const retained = result.find(facility => facility.id === old.id);
  assert.ok(retained);
  assert.deepEqual(retained.sections[0].hours, old.sections[0].hours);
  assert.deepEqual(retained.sections[0].exceptions, old.sections[0].exceptions);
  assert.equal(retained.sections[0].sources.hours.checkedAt, priorStamp);
});

test("Karesuando does not renew an old season from newer page metadata", () => {
  const page = `<main><meta name="rek:moddate" content="2026-11-24">`
    + `<p>Vi måste stänga simhallen i Karesuando med omedelbar verkan från och med torsdag 8/1 och fortsatt stängt hela helgen 9-11/1.</p>`
    + `<h3>Öppettider 2025-2026</h3><ul><li>Måndag 16.30-20.30</li><li>Onsdag 16.30-20.30</li><li>Söndag 15.00-18.00</li></ul></main>`;
  const section = parse(venue("karesuando-simhall"), page, "2026-12-10");
  const [simhall] = section.hours;
  assert.equal(simhall.validTo, "2026-06-30");
  assert.deepEqual(simhall.week, Array(7).fill(null));
  assert.deepEqual(section.exceptions, []);
  const current = parse(venue("karesuando-simhall"), page.replace("2025-2026", "2026-2027"), "2026-12-10");
  assert.equal(current.hours[0].validTo, "2027-06-10");
  assert.deepEqual(current.hours[0].week[0], [{ start: 990, end: 1230 }]);
  assert.throws(() => parse(venue("karesuando-simhall"), page.replace(" 2025-2026", ""), "2026-12-10"), /Missing Karesuando/u);
});

test("Karesuando still expires hours labelled 2025-2026 when the page was not republished", () => {
  const page = `<main><meta name="rek:moddate" content="2026-05-01">`
    + `<h3>Öppettider 2025-2026</h3><ul><li>Måndag 16.30-20.30</li><li>Onsdag 16.30-20.30</li><li>Söndag 15.00-18.00</li></ul></main>`;
  const section = parse(venue("karesuando-simhall"), page, "2026-12-10");
  assert.equal(section.hours[0].validTo, "2026-06-30");
  assert.deepEqual(section.hours[0].week, [null, null, null, null, null, null, null]);
});

test("Borgholm kallbadhus turns the day-card window into a daily bookable programme", () => {
  const entry = { ...venue("borgholms-kallbadhus"), format: "borgholmKallbadhus" };
  const page = `<main><h4>Dagskort</h4><ul>`
    + `<li>Köp ett dagskort via vår bokningstjänst och få en kod för inpassage.</li>`
    + `<li>Du bokar genom att logga in och välja ett dagskort. I kalendern väljer du vilken dag du vill att dagskortet ska gälla. Du kan ange tid 05:00-23:00, eller den tid du vill vara där.</li>`
    + `<li>Under Sök/Boka kan du också söka enstaka eller återkommande tider.</li></ul>`
    + `<h4>Bastu och relax</h4><ul><li>Bastu och relax bokas via vår bokningstjänst.</li></ul></main>`;
  const section = parse(entry, page, "2026-12-10");
  assert.equal(section.hours.length, 1);
  assert.equal(section.hours[0].label, "Dagskort");
  assert.deepEqual(section.hours[0].week, Array.from({ length: 7 }, () => [
    { start: 300, end: 1380, restricted: true, publicBookable: true, note: "Förbokning krävs" },
  ]));
  assert.equal(section.reservationOnly, true);
  const members = parse(entry, page.replace("Under Sök/Boka kan du också söka enstaka eller återkommande tider.",
    "Dagskort är endast för medlemmar."), "2026-12-10");
  assert.equal(members.hours[0].week[0][0].publicBookable, undefined);
  const missingPurchase = parse(entry, page.replace("Köp ett dagskort via vår bokningstjänst och få en kod för inpassage.",
    "Kontakta föreningen om dagskort."), "2026-12-10");
  assert.equal(missingPurchase.hours[0].week[0][0].publicBookable, undefined);
});

test("Bäckefors keeps the published bookable week and Christmas closures", () => {
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const times = [
    "13.30-14.30<br>14.30-15.30<br>17.30-18.30<br>18.30-19.30",
    "07.30-08.30<br>08.30-09.30<br>13.00-14.00",
    "08.00-09.00<br>10.00-11.00<br>11.00-12.00<br>13.00-14.00",
    "09.00-10.00<br>10.00-11.00<br>11.00-12.00",
    "14.00-15.00<br>15.00-16.00<br>17.00-18.00<br>18.00-19.00",
    "08.00-09.00<br>09.00-10.00<br>10.00-11.00<br>11.00-12.00<br>13.00-14.00<br>14.00-15.00",
    "08.00-09.00<br>09.00-10.00<br>10.00-11.00<br>11.00-12.00<br>13.00-14.00<br>14.00-15.00",
  ];
  const page = `<main><h2>Boka som privatperson (ej förening)</h2><p>Privatpersoner kan boka badtid under vissa bemannade tider. Då badar du tillsammans med andra.</p><h3>Bokningsbara tider</h3><table><tbody>`
    + `<tr><th>Veckodag</th><th>Badtid</th></tr>`
    + days.map((day, index) => `<tr><td>${day}</td><td>${times[index]}</td></tr>`).join("")
    + `</tbody></table><p>24-27 december: Bassängen är stängd</p><p>31 december - 3 januari: Bassängen är stängd</p>`
    + `<h2>Hyra bassängen (enstaka tillfälle)</h2><dl><dt>Senast uppdaterad:</dt><dd>29 oktober 2026</dd></dl></main>`;
  const section = parse(venue("backefors-varmvattenbassang"), page, "2026-12-10");
  assert.deepEqual(weekOf(section, "Bokningsbart bad")[0], [
    { start: 810, end: 870, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 870, end: 930, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 1050, end: 1110, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 1110, end: 1170, restricted: true, publicBookable: true, note: "Förbokning krävs" },
  ]);
  const withdrawn = parse(venue("backefors-varmvattenbassang"), page.replace("Boka som privatperson (ej förening)", "Endast föreningar"), "2026-12-10");
  assert.equal(weekOf(withdrawn, "Bokningsbart bad")[0][0].publicBookable, undefined);
  const unscoped = parse(venue("backefors-varmvattenbassang"), page.replace("<h3>Bokningsbara tider</h3>", "<h2>Privat hyra</h2><h3>Bokningsbara tider</h3>"), "2026-12-10");
  assert.equal(weekOf(unscoped, "Bokningsbart bad")[0][0].publicBookable, undefined);
  const hiddenTime = parse(venue("backefors-varmvattenbassang"), page.replace(times[0], times[0] + "<span hidden><br>21.00-22.00</span>"), "2026-12-10");
  assert.deepEqual(weekOf(hiddenTime, "Bokningsbart bad"), weekOf(section, "Bokningsbart bad"));
  const cellCorrection = page.replace(times[0], times[0] + "<br>Endast föreningar, allmänheten får inte boka.");
  const contradicted = parse(venue("backefors-varmvattenbassang"), cellCorrection, "2026-12-10");
  assert.ok(weekOf(contradicted, "Bokningsbart bad").flat().every(interval => interval.publicBookable === undefined));
  for (const altered of [
    page.replace("<th>Badtid</th>", "<th>Badtid – Endast föreningar</th>"),
    page.replace("<td>" + times[0], '<td rowspan="2">' + times[0]),
  ]) {
    const changed = parse(venue("backefors-varmvattenbassang"), altered, "2026-12-10");
    assert.ok(weekOf(changed, "Bokningsbart bad").flat().every(interval => interval.publicBookable === undefined));
  }
  assert.deepEqual(section.exceptions, [
    { from: "2026-12-24", to: "2026-12-27", intervals: [] },
    { from: "2026-12-31", to: "2027-01-03", intervals: [] },
  ]);
});

test("Streteredsbadet keeps public swim and rehab times on their own days", () => {
  const page = `<main><h3>Tider för rehabbad</h3>`
    + `<p>Måndag 08.00-11.00,<br>Tisdag 13.00-15.00,<br>Torsdag 13.00-15.00, 16.00-17.00,<br>Fredag 10.00-13.00,<br>Söndag 13.00-14.00, 17.00-18.00</p>`
    + `<p>19 juni - 16 augusti har Streteredsbadets rehabbad stängt på grund av underhåll.</p>`
    + `<h2>Allmänhetens bad</h2><h3>Tider för allmänhetens bad</h3>`
    + `<p>Torsdag 17.00-18.00, 18.00-19.00<br>Söndag 14.00-15.00, 15.00-16.00, 16.00-17.00</p>`
    + `<p>Vill du boka dig på allmänhetens bad eller våra rehabtider, mejla: streteredsbadet@molndal.se</p></main>`;
  const section = parse(venue("streteredsbadet"), page, "2026-12-10");
  assert.deepEqual(weekOf(section, "Allmänhetens bad")[3], [
    { start: 1020, end: 1080, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 1080, end: 1140, restricted: true, publicBookable: true, note: "Förbokning krävs" },
  ]);
  assert.deepEqual(weekOf(section, "Allmänhetens bad")[6], [
    { start: 840, end: 900, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 900, end: 960, restricted: true, publicBookable: true, note: "Förbokning krävs" },
    { start: 960, end: 1020, restricted: true, publicBookable: true, note: "Förbokning krävs" },
  ]);
  const hiddenTime = parse(venue("streteredsbadet"), page.replace("18.00-19.00<br>Söndag 14.00", "18.00-19.00<span hidden>, 21.00-22.00</span><br>Söndag 14.00"), "2026-12-10");
  assert.deepEqual(weekOf(hiddenTime, "Allmänhetens bad"), weekOf(section, "Allmänhetens bad"));
  const withdrawn = parse(venue("streteredsbadet"), page.replace("Vill du boka dig på allmänhetens bad eller våra rehabtider", "Allmänheten får inte boka denna tid"), "2026-12-10");
  assert.equal(weekOf(withdrawn, "Allmänhetens bad")[3][0].publicBookable, undefined);
  for (const [extra, expected] of [
    ["<p>Allmänheten får inte boka denna tid. Endast föreningar.</p>", undefined],
    ['<section><div class="notice">Allmänheten får inte boka denna tid. Endast föreningar.</div></section>', undefined],
    ["<h5>Allmänheten får inte boka denna tid. Endast föreningar.</h5>", undefined],
    ["<p hidden>Allmänheten får inte boka denna tid. Endast föreningar.</p>", true],
  ]) {
    const changed = parse(venue("streteredsbadet"), page.replace("<h3>Tider för allmänhetens bad", extra + "<h3>Tider för allmänhetens bad"), "2026-12-10");
    assert.equal(weekOf(changed, "Allmänhetens bad")[3][0].publicBookable, expected);
  }
  assert.deepEqual(weekOf(section, "Rehabbad")[0], [
    { start: 480, end: 660, restricted: true, note: "Rehabbad — behov av rehabilitering eller anpassat bad" },
  ]);
  assert.deepEqual(weekOf(section, "Rehabbad")[3], [
    { start: 780, end: 900, restricted: true, note: "Rehabbad — behov av rehabilitering eller anpassat bad" },
    { start: 960, end: 1020, restricted: true, note: "Rehabbad — behov av rehabilitering eller anpassat bad" },
  ]);
});

test("Ramsele reports closed until further notice, not its listed hours", () => {
  const page = `<main><div class="lp-expandable-content"><h2>Ramsele badhus</h2>`
    + `<p>Stängt tills vidare.</p><p>Öppettider:</p>`
    + `<p>Tisdagar 17:00-20:00 (motionssim)</p><p>Torsdagar 17:00-19:00 (bad &amp; lek)</p></div></main>`;
  const section = parse(venue("ramsele-badhus"), page, "2026-12-10");
  assert.equal(section.closure.text, "Stängt tills vidare.");
  assert.deepEqual(section.hours, []);
});

test("Risöbadet reports the seasonal closure, not its in-season hours", () => {
  const page = `<main><div class="lp-expandable-content"><h2>Tempererat bad i Sollefteå - Risöbadet</h2>`
    + `<p>Vi har stängt för säsongen! Välkommen åter 2027.</p>`
    + `<p>Öppet alla dagar 10:00-19:00.</p><p>(Kassan stänger 18:00 och du får bada till 18:30).</p>`
    + `<p>Morgonsim Fredagar kl 06:30-08:30 (v26-32)</p></div></main>`;
  const section = parse(venue("risobadet"), page, "2026-12-10");
  assert.equal(section.closure.text, "Vi har stängt för säsongen! Välkommen åter 2027.");
  assert.deepEqual(section.hours, []);
});
