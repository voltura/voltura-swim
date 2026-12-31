import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});

const { availability, hoursFor, publicHoursFor, plannedSwimWindows } = await import("../src/availability.ts");
const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const catalogue = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json", import.meta.url), "utf8"));
const venue = id => registry.find(entry => entry.id === id);
const today = "2026-12-10";
const stamp = "2026-12-10T21:00:00Z";
const now = new Date("2026-12-10T21:00:00Z");
const parse = (id, html, extra, previous, calendar) =>
  parseRegistered(venue(id), html, undefined, today, stamp, extra, previous, calendar).sections[0];
const opens = section => availability({ sections: [section] }, now, true).kind;

// 2026-12-10 is a Thursday. Fixtures are modelled on the live pages fetched 2026-12-10.

test("Arvika accepts klockan in the ordinary swimming schedule", () => {
  const html = `<main><h2>Avvikande öppettider</h2><p>17 december öppnar simhallen klockan 16.00</p>
    <p>Onsdag 23 december: klockan 8.00-19.00</p><p>Julafton: Stängt</p>
    <h2>Ordinarie öppettider</h2><p>Måndag, onsdag, fredag: klockan 8.00-19.00</p>
    <p>Tisdag och torsdag: klockan 6.15-19.00</p><p>Lördag: klockan 11.00-15.00</p><p>Söndag: klockan 12.00-16.00</p>
    <p>Du får bada 30 min efter receptionens stängning.</p>
    <h2>Ändrade öppettider under året</h2>
    <p>Simhallen har stängt julafton, juldagen, nyårsafton, nyårsdagen, långfredag, påskafton, påskdagen, 1 maj, Kristi himmelsfärdsdag, nationaldagen 6 juni, midsommarafton, midsommardagen samt vecka 25 -27.</p>
    <p>Simhallen har öppet kl 11.00-15.00 annandag jul, trettondag jul, annandag påsk och alla helgonsdag.</p>
    <h2>Öppettider</h2><p>De tider som anges är kombibassängen öppen för allmänheten.</p></main>`;
  const section = parse("arvika-simhall", html);
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 375, end: 1140 }]);
});

test("Eyrabadet skips the dated weekly tables and uses the ordinary table", () => {
  const table = rows => `<table><tr><th>Dag</th><th>Reception och torrbastu</th><th>Simhallen</th><th>Lilla bassängen</th><th>Gym</th></tr>${rows}</table>`;
  const datedRow = d => `<tr><td>${d}</td><td>6.15–20</td><td>7.30–19</td><td>7.30–16.30</td><td>6.15–21</td></tr>`;
  const ordRow = (d, r, s, l, g) => `<tr><td>${d}</td><td>${r}</td><td>${s}</td><td>${l}</td><td>${g}</td></tr>`;
  const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const html = `<main><h2>Öppettider</h2><h3>Avvikande öppettider i december</h3>
    <p><em>Vecka 50, 7 december–13 december</em></p>
    ${table(days.map((d, i) => datedRow(`${d} ${7 + i} december`)).join(""))}
    <p><em>Vecka 52, 21 december–27 december</em></p>
    ${table(datedRow("Måndag 21 december") + datedRow("Tisdag 22 december") + datedRow("Onsdag 23 december")
      + `<tr><td>Torsdag 24 december</td><td>Stängt</td><td>Stängt</td><td>Stängt</td><td>Stängt</td></tr>`)}
    <h2>Ordinarie öppettider</h2><p><em>Ordinarie öppettider</em></p>
    ${table(ordRow("Måndag", "6.15–20", "7.30–19", "7.30–8.30", "6.15–21")
      + ordRow("Tisdag", "6.15–20", "6.15–20", "6.15–8.30", "6.15–21")
      + ordRow("Onsdag", "6.15–20", "7.30–20", "7.30–8.30", "6.15–21")
      + ordRow("Torsdag", "6.15–18", "6.15–18", "6.15–8.30", "6.15–20")
      + ordRow("Fredag", "6.15–19", "6.15–19", "6.15–19", "6.15–19")
      + ordRow("Lördag", "8.15–15.30", "8.15–15.30", "8.15–15.30", "8.15–17")
      + ordRow("Söndag", "9–15.30", "9–15.30", "9–15.30", "9–17"))}</main>`;
  const section = parse("eyrabadet", html);
  assert.equal(opens(section), "opens");
  const swim = section.hours.find(group => group.label === "Simhall");
  // The dated week-50 table is the current published timetable, so its
  // Thursday (7.30–19) wins over the ordinary Thursday (6.15–18).
  assert.deepEqual(hoursFor(section, swim, "2026-12-10"), [{ start: 450, end: 1140 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
});

test("Strömsund uses one Allmänbad label across both terms", () => {
  const html = `<main><p>Gratis bad i alla simhallar!</p><h2>Öppettider allmänna badet i Strömsund</h2>
    <p>(31 augusti–21 december 2026 och 4 januari–30 maj 2027) med reservation för ändringar</p>
    <p><strong>Tisdag</strong></p><p>17.00–19.00 Familjebad, alla åldrar</p><p>19.00–20.00 Motionssim</p>
    <h2>Ordningsregler i simhallarna</h2><ul><li>Max 30 personer får bada samtidigt.</li></ul></main>`;
  const section = parse("stromsunds-simhall", html);
  assert.equal(opens(section), "opens");
  assert.deepEqual(section.hours.map(group => group.label), ["Allmänbad", "Allmänbad"]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-08"), [
    { start: 1020, end: 1140, note: "Familjebad, alla åldrar" },
    { start: 1140, end: 1200, note: "Motionssim" },
  ]);
});

function gullmarsborgFixture({ regular = true } = {}) {
  const ordinary = [
    ["Måndag", "Morgonsim|06.30-08.30"], ["Tisdag", "Morgonsim|06.30-08.30"], ["Onsdag", "Kvällssim|18.00-20.30"],
    ["Torsdag", "Morgonsim|06.30-08.30"], ["Fredag", "Morgonsim|06.30-08.30"], ["Lördag", ""], ["Söndag", ""],
  ];
  const weekdayTables = ordinary.slice(0, 5).map(([label, motion]) => {
    const [activity, time] = motion.split("|");
    return `<div class="sv-vertical"><div class="sv-text-portlet"><h3>${label}</h3></div><div class="sv-text-portlet"><table>
      <tr><td>Obs! Se avvikande öppettider</td><td><br></td></tr><tr><td>Kassa</td><td>06.30-20.00</td></tr>
      <tr><td>${activity}</td><td>${time}</td></tr><tr><td>Simhall</td><td>11.00-20.30</td></tr>
      <tr><td>Gym</td><td>06.30-20.30</td></tr></table></div></div>`;
  }).join("");
  const weekend = ["Lördagar", "Söndagar"].map(label => `<div class="sv-text-portlet"><table>
    <tr><th><p>${label}</p><p>Obs! Se avvikande öppettider</p></th><th><br></th></tr>
    <tr><td>Kassa</td><td>11.00-14.30</td></tr><tr><td>Simhall &amp; gym</td><td>11.00-15.00</td></tr></table></div>`).join("");
  const from = Date.parse("2026-12-19");
  const days = ["Sönd", "Månd", "Tisd", "Onsd", "Torsd", "Fred", "Lörd"];
  const itinerary = Array.from({ length: 23 }, (_, offset) => {
    const date = new Date(from + offset * 86_400_000);
    const open = offset === 5 || offset === 12 ? "09.00" : "11.00";
    return `<p>${days[date.getUTCDay()]} ${date.getUTCDate()}/${date.getUTCMonth() + 1}</p>
      <p>Kassa/insläpp ${open}-14.30</p><p>${open}-15.00 Lek (inga motionsbanor finns tillgängliga)</p>
      <p>${open}-15.00 Gymmet</p>
      ${offset === 2 ? "<p>06.30-11.00 Motionssim (ingen lek)</p>" : ""}`;
  }).join("");
  return `<main><div><div class="sv-text-portlet"><h2>Avvikande öppettider JULLOVET 19/12 - 10/1</h2></div>
    <div><p>Gullmarsborg jullovet 2026/2027</p><p>Hinderbanan är i bassängen 21/12 - 10/1</p>${itinerary}</div></div>
    ${regular ? `<div class="sv-text-portlet"><h2>Ordinarie öppettider</h2>
      <p>Tiderna gäller från den 7 september 2026 och tillsvidare.</p></div>
      <div class="sv-vertical">${weekdayTables}<div class="sv-vertical">
      <div class="sv-text-portlet"><h3>Lördag &amp; söndag</h3></div>${weekend}</div></div>` : ""}</main>`;
}

test("Gullmarsborg replaces an accumulated timetable with one group set for ordinary and dated holiday hours", () => {
  const previous = structuredClone(catalogue.facilities.find(facility => facility.id === "gullmarsborgs-simhall").sections[0]);
  previous.hours = [...previous.hours, ...previous.hours, ...previous.hours];
  const html = gullmarsborgFixture();
  const id = "gullmarsborgs-simhall";
  const first = parse(id, html, undefined, previous);
  const second = parse(id, html, undefined, first);
  const third = parse(id, html, undefined, second);
  assert.deepEqual(second, first);
  assert.deepEqual(third, first);
  assert.equal(first.hours.length, 4);
  assert.equal(first.exceptions.length, 92);
  const [entry, general, motion, gym] = first.hours;
  assert.equal(general.facilityOnly, true);
  assert.deepEqual(hoursFor(first, general, "2026-12-10"), [{ start: 660, end: 1230 }]);
  assert.deepEqual(hoursFor(first, general, "2026-12-13"), [{ start: 660, end: 900 }]);
  assert.deepEqual(hoursFor(first, gym, "2026-12-13"), [{ start: 660, end: 900 }]);
  assert.deepEqual(hoursFor(first, motion, "2026-12-21"), [{ start: 390, end: 660 }]);
  assert.deepEqual(hoursFor(first, motion, "2026-12-24"), []);
  assert.deepEqual(hoursFor(first, general, "2026-12-24"), [{ start: 540, end: 900 }]);
  assert.deepEqual(hoursFor(first, entry, "2026-12-24"), [{ start: 540, end: 870 }]);
  assert.deepEqual(hoursFor(first, general, "2027-01-11"), [{ start: 660, end: 1230 }]);
  assert.equal(first.notices[0].to, "2027-01-10");
  const changedHtml = html.replaceAll("11.00-20.30</td></tr>", "12.00-20.30</td></tr>");
  const changed = parse(id, changedHtml, undefined, third);
  assert.equal(changed.hours.length, 4);
  assert.deepEqual(hoursFor(changed, changed.hours[1], "2026-12-10"), [{ start: 720, end: 1230 }]);
  assert.deepEqual(changed.exceptions, first.exceptions);
  assert.throws(() => parse(id, "<main></main>", undefined, changed), /No current Gullmarsborg/u);
  assert.throws(() => parse(id, html.replace("<p>Torsd 24/12</p>", ""), undefined, changed), /Ambiguous|Missing Gullmarsborg/u);
});

test("Gullmarsborg collector retains changed last-good hours and their original timestamp when HTML is blank", async () => {
  const operator = venue("gullmarsborgs-simhall");
  const refresh = async (html, prior, checkedAt) => {
    const fetch = async url => {
      if (url === operator.url) return html;
      throw new Error("Unrelated source");
    };
    const trySource = async (_, attempt, fallback) => {
      try { return await attempt(); } catch { return fallback; }
    };
    const result = await importRegistered(fetch, trySource, { facilities: prior ? [prior] : [] }, checkedAt, today);
    return result.find(facility => facility.id === operator.id);
  };
  const lastGood = await refresh(gullmarsborgFixture().replaceAll("11.00-20.30</td></tr>", "12.00-20.30</td></tr>"), undefined, stamp);
  const blank = await refresh("<main></main>", lastGood, "2026-12-10T22:00:00Z");
  assert.deepEqual(blank.sections[0].hours, lastGood.sections[0].hours);
  assert.deepEqual(blank.sections[0].exceptions, lastGood.sections[0].exceptions);
  assert.deepEqual(blank.sections[0].sources.hours, { url: operator.url, checkedAt: stamp });
});

test("Gullmarsborg seasonal-only publication expires without using stale ordinary hours", () => {
  const html = gullmarsborgFixture({ regular: false });
  const entry = venue("gullmarsborgs-simhall");
  const holiday = parse(entry.id, html);
  assert.equal(holiday.hours.length, 4);
  assert.equal(hoursFor(holiday, holiday.hours[1], "2026-12-18"), null);
  assert.equal(hoursFor(holiday, holiday.hours[1], "2027-01-11"), null);
  assert.throws(() => parseRegistered(entry, html, undefined, "2027-01-11", stamp, undefined, holiday), /No current Gullmarsborg/u);
});

test("Högevall reads the new lund.se tables and treats Abonnerat as closed", () => {
  const html = `<main><h2>Öppettider jul och nyår 2026 (21 dec – 10 jan)</h2>
    <h3>Receptionen</h3><table><tr><td>21–23 december</td><td>8.30–18.00</td></tr>
    <tr><td>24 december (julafton)</td><td>8.30–12.00</td></tr></table>
    <h3>Motionssim</h3><table><tr><td>21–22 december</td><td>6.30–18.00*</td></tr>
    <tr><td>24 december</td><td>8.00–12.00*</td></tr></table>
    <h3>Äventyrsbadet</h3><table><tr><td>21 december</td><td>9.00–12.00<br>12.30–15.30<br>16.00–19.00</td></tr>
    <tr><td>22 december</td><td>Abonnerat</td></tr></table>
    <p>*Du får stanna kvar i bassängen 30 minuter efter angivet klockslag i tabellen.</p>
    <h2>Ordinarie öppettider</h2>
    <h3>Receptionens öppettider</h3><p>Måndag till fredag: 7–20</p><p>Lördag till söndag: 8–18</p>
    <h3>Motionssimmets öppettider</h3><table><tr><th>Dag</th><th>Tider</th></tr>
    <tr><td>Måndag–tisdag</td><td>6.30–20</td></tr><tr><td>Onsdag</td><td>12–20</td></tr>
    <tr><td>Torsdag–fredag</td><td>6.30–19</td></tr><tr><td>Lördag–söndag</td><td>8–15</td></tr></table>
    <p>Tiderna visar när insläppet till motionssimmet är öppet. Vid stängning får du vara kvar i poolen ytterligare 30 minuter.</p>
    <h3>Äventyrsbadets öppettider</h3><h4>Vardagar</h4><table><tr><th>Dag</th><th>Tid</th></tr>
    <tr><td>Måndag–tisdag</td><td>11–19</td></tr><tr><td>Onsdag</td><td>Stängt</td></tr>
    <tr><td>Torsdag–fredag</td><td>11–19</td></tr></table>
    <h4>Helger, helgdagar och lov</h4><p>Vi släpper tider för de olika bokningsbara passen tidigast sju dagar i förväg.</p>
    <table><tr><td>Pass 1</td><td>9–12</td></tr><tr><td>Pass 2</td><td>12.30-15.30</td></tr><tr><td>Pass 3</td><td>16–19</td></tr></table>
    <h3>Fyra dagar om året håller vi stängt</h3><p>Dagar vi håller stängt under 2026:</p>
    <ul><li>21 januari</li><li>4 mars</li><li>27 maj</li><li>23 september</li></ul></main>`;
  const section = parse("hogevall", html);
  assert.equal(opens(section), "opens");
  const [laps, leisure] = section.hours;
  assert.deepEqual(hoursFor(section, laps, "2026-12-10"), [{ start: 390, end: 1140 }]);
  assert.deepEqual(hoursFor(section, leisure, "2026-12-22"), []);
  assert.deepEqual(hoursFor(section, laps, "2026-12-24"), [{ start: 480, end: 720 }]);
});

test("Klarälvsbadet reads the flat headings and the Christmas list", () => {
  const html = `<main><h2>Ordinarie öppettider</h2>
    <p>Tisdag: 15-19</p><p>Onsdag: 15-19* (23/12 endast öppet 10-13)</p><p>Torsdag: 15-19</p>
    <p>Fredag: 15-19</p><p>Lördag: 10-15</p><p>Söndag: 12-16</p><p>* Multibassängen stänger kl. 18.20</p>
    <h2>Öppettider under högtider och röda dagar</h2>
    <p>26 december (Annandag jul) öppet kl. 10-15</p><p>31 december (Nyårsafton) öppet kl. 10-15</p>
    <p>6 januari (Trettondedag jul) öppet kl. 10-15</p>
    <h2>Öppettider under jullovet</h2>
    <p>23 december öppet 10-13</p><p>26 december öppet 10-15</p><p>29 december öppet 10-19</p>
    <p>30 december öppet 10-13 &amp; 15-19</p><p>31 december öppet 10-15</p><p>2 januari öppet 10-15</p>
    <p>3 januari öppet 12-16</p><p>5 januari öppet 10-19</p><p>6 januari öppet 10-15</p>
    <p>Från den 7 januari är det ordinarie öppettider, badet öppnar för allmänhetens bad kl.15</p>
    <h2>Allmänhetens bad är för alla</h2>
    <p>Receptionen/kassa och insläpp stänger en halvtimme före badtidens slut.</p>
    <h2>Öppettider</h2><p>Måndag: 13-18.30</p><p>Torsdag: 19-20 (stängt 24/12 och 31/12)</p>
    <p>Fredag: 06-08 (stängt 25/12 och 1/1)</p>
    <p><strong>Infaller motionssim på en röd dag eller helgdag så är det stängt.</strong> Under tiden för motionssim är belysningen dämpad. Ålder från 14 år.</p>
    <h2>Öppettider</h2><p>Onsdag: 13-15 (6 januari trettondedag jul, ej pensionärsbad)</p>
    <h2>Öppettider</h2><p>Måndag: 13-18.30</p>
    <h2>Öppettider</h2><p>Måndag: 13-18.00, Tisdag: 15-18.30, Onsdag: 13-18.30, Torsdag: 15-19.30, Fredag: 15-18.30, Lördag: 10-14.30, Söndag: 10-15.30</p>
    <h2>Öppettider</h2><p>Alla dagar: 05-23</p></main>`;
  const section = parse("klaralvsbadet", html);
  assert.equal(opens(section), "opens");
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-10"), [
    { start: 900, end: 1140 },
    { start: 1140, end: 1200, restricted: true, note: "Motionssim från 14 år" },
  ]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-23"), [{ start: 600, end: 780 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, entry, "2026-12-10"), [{ start: 900, end: 1170 }]);
});

test("Nora reads the h2 ordinary rows and closes on unlisted Christmas dates", () => {
  const html = `<main><article><h2>Ordinarie öppettider</h2>
    <p><strong>Måndag</strong> 13–14 pensionärsbad</p>
    <p><strong>Tisdag</strong> 6–8 motionssim, 15–19 alla</p>
    <p><strong>Onsdag</strong> 15–18 alla, 18–19 motionssim</p>
    <p><strong>Torsdag</strong> 15–19 alla</p>
    <p><strong>Fredag</strong> 6–8 motionssim, 15–17 alla, 17–19 motionssim</p>
    <p><strong>Lördag</strong> 8.30–9.30 motionssim, 9.30–13 alla</p>
    <p><strong>Söndag</strong> Stängt</p>
    <p>Öppet från 13.00 tisdag-fredag höstlov, sportlov, påsklov och jullov.</p>
    <p>Dag före helgdag stänger simhallen 18.00, helgdagar stängt.</p>
    <p>Simhallen är stängd lördagar i juni, juli och augusti.</p>
    <h2>Öppettider under jul och nyår 2026</h2>
    <p>Vecka 52</p><p>21 december 13–14 pensionärsbad</p><p>22 december 6–8 motionssim, 13–19 alla</p>
    <p>23 december 13–17</p><p>29 december 6–8 motionssim, 13–19 alla</p>
    <div>5 januari 13-18 öppet för alla</div><p>Övriga dagar och tider stängt. Ordinarie öppettider från 11 januari.</p></article></main>`;
  const school = `<main><article><h3>Höstterminen 2026</h3><p>Terminsstart: onsdag 19 augusti</p>
    <p>Höstlov: vecka 44 (26 – 30 oktober)</p><p>Jullov: måndag 21 december – fredag 8 januari 2027</p>
    <h3>Vårterminen 2027</h3><p>Sportlov: vecka 8 (22 – 26 februari)</p><p>Påsklov vecka 13 (29 mars – 2 april)</p></article></main>`;
  const section = parse("nora-simhall", html, school);
  const january = parseRegistered(venue("nora-simhall"), html, undefined, "2027-01-02", "2027-01-02T05:10:00Z", school).sections[0];
  assert.deepEqual(hoursFor(january, january.hours[0], "2027-01-05"), [{ start: 780, end: 1080 }]);
  assert.equal(january.exceptions.some(item => item.from.startsWith("2028")), false);
  assert.throws(() => parse("nora-simhall", html, school.replace("<h3>Höstterminen 2026</h3>", "")), /term year/u);
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 900, end: 1140 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-22"), [
    { start: 360, end: 480, restricted: true, note: "Motionssim från 16 år" },
    { start: 780, end: 1140 },
  ]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-13"), []);
});

test("Nossebro closes the outdoor pool for the season and parses the Christmas row", () => {
  const html = `<main><h2>Öppettider</h2><p>vecka 36-50 (31 augusti - 13 December)</p>
    <p>Avvikande öppettider jul och nyår: Julafton stängt, Juldagen stängt, Nyårsafton stängt, Nyårsdagen stängt, Trettondagsafton stängt</p>
    <p>Allmänhetens bad inomhus:</p><p>Onsdag 13.00–16.00</p><p>Fredag 13.00–19.00</p>
    <p>Fredag 19.00–20.00 relax barnfritt motionssim</p><p>Söndag 12–15.30</p>
    <p>Motionssim:</p><p>Måndag 06.30–08.30</p><p>Fredag 06.30–08.30</p>
    <p>Fredagar kl 19.00-20.00, Vattengymnastik med ledare:, Måndag kl 11.00-11.45, Tisdag kl 18.35-19.20, Tisdag kl 19.25-20.10, Onsdag kl 11.00-11.45, Torsdag kl 18.15-19.00 (Cirkelfys), Söndag kl 15.45-16.30 (Cirkelfys)</p></main>`;
  const indoor = parse("nossebrobadet", html);
  assert.equal(opens(indoor), "opens");
  assert.deepEqual(hoursFor(indoor, indoor.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(indoor, indoor.hours[0], "2026-12-25"), []);
  const outdoor = parse("nossebrobadet-utebad", html);
  assert.equal(outdoor.closure.text, "Utomhusbadet är stängt för säsongen");
  assert.equal(outdoor.closure.from, "2026-12-10");
  assert.equal(outdoor.sources.hours.checkedAt, stamp);
});

test("Storfors reads term dates from the school table and the Thursday drop-in", () => {
  const hours = `<main><p>Hösten 2026 bedrivs följande verksamhet:</p>
    <p>motionssim för vuxna på torsdagar klockan 19.00-20.00. Bastu finns. Drop-in</p>
    <p>OBS! Inga kurser eller motionssim under skolans lov.</p></main>`;
  const school = `<main><table><tr><td>Elevernas hösttermin</td><td>2026-08-17 – 2026-12-21</td></tr>
    <tr><td>Elevernas vårtermin</td><td>2027-01-11 – 2027-06-11</td></tr>
    <tr><td>Höstlov</td><td>v. 44</td></tr><tr><td>Sportlov</td><td>v. 9</td></tr>
    <tr><td>Påsklov</td><td>v. 13</td></tr></table></main>`;
  const storfors = { ...venue("storfors-simbassang"),
    hoursCalendarUrl: "https://storfors.se/barnomsorgochutbildning/lasarstider.684.html" };
  const section = parseRegistered(storfors, hours, undefined, today, stamp, undefined, undefined, school).sections[0];
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 1140, end: 1200, note: "Drop-in för vuxna" }]);
  // 24 December falls between the autumn and spring terms; the parser emits
  // no between-term closure, so there are no hours that day.
  assert.equal(hoursFor(section, section.hours[0], "2026-12-24"), null);
});

test("Pilängen skips the Christmas tables and uses the ordinary panel tables", () => {
  const t = rows => `<table>${rows.map(([d, v]) => `<tr><td>${d}</td><td>${v}</td></tr>`).join("")}</table>`;
  const html = `<main><div class="Preview_column__a"><h1>Julöppettider</h1>
    <h2>Stora bassängen &amp; bastu</h2>${t([["Ons 23/12", "6.30–14.45"], ["Tors 24/12", "STÄNGT"], ["Fre 25/12", "STÄNGT"]])}
    <h2>Lilla bassängen</h2>${t([["Ons 23/12", "8.30–14.45"], ["Tors 24/12", "STÄNGT"]])}
    <h1>Pilängsbadet</h1>
    <h2>Stora bassängen</h2>${t([["Måndag", "06:30–08:30 12:00–19:45"], ["Tisdag", "13:45–15:45"], ["Onsdag", "06:30–08:30 14:00–19:45"], ["Torsdag", "06:30–08:30 12:45–19:45"], ["Fredag", "06:30–08:30 12:00–18:45"], ["Lördag", "09:00–13:45"], ["Söndag", "11:00–14:45"]])}
    <p>* En motionsbana 14:45–18:30, endast vuxna efter 18:30.</p>
    <h2>Lilla bassängen</h2>${t([["Måndag", "06:30–19:45"], ["Tisdag", "13:45–15:45"], ["Onsdag", "06:30–19:45"], ["Torsdag", "06:30–19:45"], ["Fredag", "06:30–18:45"], ["Lördag", "09:00–13:45"], ["Söndag", "11:00–14:45"]])}
    <h2>Bastu</h2>${t([["Måndag", "06:30–19:45"]])}
    <h2>Reception</h2>${t([["Måndag", "06:30–19:45"], ["Tisdag", "13:45–15:45"], ["Onsdag", "06:30–19:45"], ["Torsdag", "06:30–19:45"], ["Fredag", "06:30–18:45"], ["Lördag", "09:00–13:45"], ["Söndag", "11:00–14:45"]])}
    </div></main>`;
  const section = parse("pilangsbadet", html);
  assert.equal(opens(section), "opens");
  const swim = section.hours.find(group => group.label === "Stora bassängen");
  assert.deepEqual(hoursFor(section, swim, "2026-12-10"), [{ start: 390, end: 510 }, { start: 765, end: 1185 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
});

test("Pontusbadet reads tables headed by paragraphs, not captions", () => {
  const html = `<main><h2>Öppettider jullov (23/12–12/1)</h2>
    <table><tr><th>Datum</th><th>Stora</th><th>Lilla</th><th>Café</th></tr>
    <tr><td>23/12</td><td>6.30–14.45</td><td>8.30–14.45</td><td>9.00–14.45</td></tr>
    <tr><td>24/12</td><td>Stängt</td><td>Stängt</td><td>Stängt</td></tr></table>
    <h2>Öppettider bassänger</h2>
    <table><tr><th>Dag</th><th>Stora bassängen</th><th>Lilla bassängen</th></tr>
    <tr><td>Måndag</td><td>11.30–16.30 Motionssim och lek, 18.30–21.00 Endast motionssim</td><td>11.30–21.00</td></tr>
    <tr><td>Tisdag</td><td>6.30–8.30 Endast motionssim, 8.30–19.00 Motionssim och lek</td><td>14.00–19.00</td></tr>
    <tr><td>Onsdag</td><td>8.30–16.30 Motionssim och lek, 18.30–21.00 Endast motionssim</td><td>14.00–21.00</td></tr>
    <tr><td>Torsdag</td><td>8.30–18.30 Motionssim och lek, 18.30–21.00 Endast motionssim</td><td>14.00–21.00</td></tr>
    <tr><td>Fredag</td><td>6.30–8.30 Endast motionssim, 8.30–16.30 Motionssim och lek, 16.30–19.00 Endast lek</td><td>14.00–19.00</td></tr>
    <tr><td>Lördag</td><td>9.00–12.00 Motionssim och lek, 12.00–15.30 Motionssim och lek</td><td>9.00–15.30</td></tr>
    <tr><td>Söndag</td><td>12.00–17.00 Motionssim och lek</td><td>12.00–17.00</td></tr></table>
    <h2>Avvikande öppettider Pontusbadet</h2>
    <table><tr><th>Datum</th><th>Öppettider</th><th>Orsak</th></tr>
    <tr><td>2026</td><td></td><td></td></tr>
    <tr><td>23 december</td><td>6.30–14.45</td><td>Jullov</td></tr>
    <tr><td>24 december</td><td>Stängt</td><td>Julafton</td></tr>
    <tr><td>2 januari</td><td>9.00–15.30</td><td>Jullov</td></tr></table>
    <h2>Öppettider café och kassa</h2>
    <table><tr><th>Dag</th><th>Tider</th></tr>
    <tr><td>Måndag</td><td>11.30–21.00</td></tr><tr><td>Tisdag</td><td>6.30–19.00</td></tr>
    <tr><td>Onsdag</td><td>8.30–21.00</td></tr><tr><td>Torsdag</td><td>8.30–21.00</td></tr>
    <tr><td>Fredag</td><td>6.30–19.00</td></tr><tr><td>Lördag</td><td>9.00–15.30</td></tr>
    <tr><td>Söndag</td><td>12.00–17.00</td></tr></table>
    <h2>Aktuellt på badet</h2><p>Tisdag 15 december stänger badet klockan 18.00 istället för 19.00 på grund av personalutbildning.</p></main>`;
  const section = parse("pontusbadet", html);
  assert.equal(opens(section), "opens");
  const [big, small] = section.hours;
  assert.deepEqual(hoursFor(section, big, "2026-12-10"), [{ start: 510, end: 1110 }, { start: 1110, end: 1260 }]);
  assert.deepEqual(publicHoursFor(section, big, "2026-12-10"), [{ start: 510, end: 1110 }, { start: 1110, end: 1260 }]);
  assert.deepEqual(hoursFor(section, big, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, small, "2026-12-10"), [{ start: 840, end: 1260 }]);
});

const filipstadFixture = `<main><table><caption><strong>Öppettider jul och nyår 2026/2027</strong></caption><tr><th>Dag</th><th>Öppettid</th><th>Typ av bad</th></tr>
    <tr><td>Måndag 21/12</td><td>Stängt</td><td></td></tr>
    <tr><td>Tisdag 22/12</td><td>10-20<br>12-14</td><td>Allmänt bad<br>Rehab</td></tr>
    <tr><td>Onsdag 23/12</td><td>10-16</td><td>Allmänt bad</td></tr>
    <tr><td>Torsdag 24/12 Julafton</td><td>Stängt</td><td></td></tr>
    <tr><td>Lördag 26/12 Annandag jul</td><td>10-16</td><td>Allmänt bad</td></tr>
    <tr><td>Söndag 3/1</td><td>10-14</td><td>Allmänt bad</td></tr>
    <tr><td>Söndag 27/12</td><td>10-14</td><td>Allmänt bad</td></tr>
    <tr><td>Torsdag 7/1</td><td>6-20</td><td>Vuxenbad 18+</td></tr></table>
    <ul><li>Uppstigning ur bassängerna 30 minuter innan badet stänger.</li></ul>
    <h2>Öppettider</h2><p><em>Avvikande öppettider under jul och nyår - se rubriken "Aktuellt"!</em></p>
    <h3>Måndag</h3><ul><li>6-9 Morgonsim</li><li>6-11 Knattebad, Relax</li><li>12-14 Rehab, Relax</li></ul>
    <h3>Tisdag</h3><ul><li>8-9 Morgonsim</li><li>8-11 Knattebad, Relax</li><li>12-14 Rehab, Relax</li><li>14-20 Allmänt bad, Relax</li></ul>
    <h3>Onsdag</h3><ul><li>8-9 Morgonsim</li><li>8-11 Knattebad, Relax</li><li>12-13 Rehab, Relax</li><li>14-20 Allmänt bad, Relax</li></ul>
    <h3>Torsdag</h3><ul><li>6-20 Vuxenbad från 18 år, Relax</li></ul>
    <h3>Fredag</h3><ul><li>12-14 Pensionärsbad, Relax</li><li>14-20 Allmänt bad, Relax</li></ul>
    <h3>Lördag</h3><ul><li>10-16 Allmänt bad, Relax</li></ul>
    <h3>Söndag</h3><ul><li>Uthyrning</li></ul>
    <h2>Avvikande öppettider 2026</h2><p><strong>21/12</strong> Stängt</p><p><strong>23/12</strong> Badet stänger 16.00</p>
    <p><strong>24/12</strong> Stängt</p><p><strong>25/12</strong> Stängt</p><p><strong>28/12</strong> Stängt</p><p><strong>31/12</strong> Stängt</p></main>`;

test("Spångbergshallen ignores the italic Avvikande note and parses the Christmas table", () => {
  const html = filipstadFixture;
  const section = parse("spangbergshallen-bad", html);
  assert.equal(opens(section), "opens");
  const [all, motion, rehab, knatte, adult] = section.hours;
  assert.deepEqual(hoursFor(section, all, "2026-12-22"), [{ start: 600, end: 1170 }]);
  assert.deepEqual(hoursFor(section, rehab, "2026-12-22"), [{ start: 720, end: 840, restricted: true, note: "Avsatt tid för rehabträning i multibassängen" }]);
  assert.deepEqual(hoursFor(section, all, "2026-12-24"), []);
  for (const date of ["2026-12-23", "2026-12-26", "2026-12-27", "2027-01-03"]) {
    const end = date < "2026-12-27" ? 930 : 810;
    assert.deepEqual(hoursFor(section, all, date), [{ start: 600, end }]);
    assert.deepEqual(hoursFor(section, motion, date), [{ start: 600, end }]);
    assert.deepEqual(hoursFor(section, knatte, date), []);
  }
  assert.equal(hoursFor(section, all, "2026-12-29"), null);
  assert.equal(hoursFor(section, motion, "2026-12-29"), null);
  assert.equal(knatte.poolName, "Leklandet");
  assert.equal(rehab.poolName, "Multibassängen");
  assert.ok(knatte.week.flat().every(slot => slot.restricted));
  assert.equal(plannedSwimWindows(section, rehab, now, { date: "2026-12-22", minute: 750, duration: 20 }).length, 0);
  const incomplete = parse("spangbergshallen-bad", html.replace("Allmänt bad<br>Rehab", "Allmänt bad"));
  assert.equal(hoursFor(incomplete, incomplete.hours[0], "2026-12-22"), null);
  const duplicated = parse("spangbergshallen-bad", html.replace("</table>", "<tr><td>Onsdag 23/12</td><td>10-16</td><td>Allmänt bad</td></tr></table>"));
  assert.equal(hoursFor(duplicated, duplicated.hours[0], "2026-12-23"), null);
  assert.deepEqual(hoursFor(section, adult, "2027-01-07"), [{ start: 360, end: 1170, restricted: true, note: "Vuxenbad 18+" }]);
});

test("Spångbergshallen importer retains verified holiday rows and stamp after partial loss", async () => {
  const operator = venue("spangbergshallen-bad");
  const refresh = async (html, prior, checkedAt = stamp, date = today) => {
    const fetch = async url => {
      if (url === operator.url) return html;
      throw new Error("Unrelated source");
    };
    const trySource = async (_, attempt, fallback) => {
      try { return await attempt(); } catch { return fallback; }
    };
    const result = await importRegistered(fetch, trySource, { facilities: prior ? [prior] : [] }, checkedAt, date);
    return result.find(facility => facility.id === operator.id);
  };
  const first = await refresh(filipstadFixture);
  for (const html of [filipstadFixture.replace("Onsdag 23/12", "Onsdag 33/12"),
    filipstadFixture.replace("<caption>", "<caption hidden>").replace("Öppettider jul och nyår 2026/2027", "Tabell saknas")]) {
    const cold = (await refresh(html)).sections[0];
    assert.equal(hoursFor(cold, cold.hours[0], "2026-12-23"), null);
    const retained = (await refresh(html, first, "2026-12-10T22:00:00Z")).sections[0];
    assert.equal(retained.sources.hours.checkedAt, stamp);
    assert.deepEqual(retained.exceptions, first.sections[0].exceptions);
    assert.deepEqual(hoursFor(retained, retained.hours[0], "2026-12-23"), [{ start: 600, end: 930 }]);
  }
  const later = (await refresh(filipstadFixture.replace("2026/2027", "2027/2028"), first,
    "2027-01-11T12:00:00Z", "2027-01-11")).sections[0];
  assert.equal(later.sources.hours.checkedAt, "2027-01-11T12:00:00Z");
  assert.equal(later.exceptions.some(rule => rule.from === "2026-12-23"), false);
});

test("Tranås reads strong headings and two-column Christmas rows", () => {
  const blk = (summary, rows) => `<p><strong>${summary}</strong></p><table><tr><th>Veckodag</th><th>Tid</th></tr>${rows.map(([d, v]) => `<tr><td>${d}</td><td>${v}</td></tr>`).join("")}</table>`;
  const html = `<main><h2>Öppettider jullov 2026/2027</h2>
    <p>Här hittar du öppettiderna mellan 23 december och 11 januari.</p>
    ${blk("Motionssim", [["23 december", "06.15 – 07.45, 14.00 – 19.00"]])}
    ${blk("Familjebad", [["23 december", "15.00 – 19.00"]])}
    ${blk("Crawl/snabbsim", [["23 december", "Stängt"]])}
    ${blk("Minibad och intygsbad", [["23 december", "Stängt"]])}
    ${blk("Seniorbad", [["23 december", "Stängt"]])}
    <h2>Ordinarie öppettider</h2>
    ${blk("Motionssim", [["Måndag", "14:00–16:30"], ["Tisdag", "06:15–07:45, 14:00–19:30"], ["Onsdag", "14:00–19:00"], ["Torsdag", "06:15–07:45, 14:00–19:30"], ["Fredag", "06:15–07:45, 15:00–17:00"], ["Lördag", "08:00–10:00"], ["Söndag", "07:30–09:30"]])}
    ${blk("Familjebad", [["Onsdag", "15:00–19:00"], ["Fredag", "15:00–17:00"], ["Lördag", "10:30–13:30"], ["Söndag", "12:30–15:30"]])}
    ${blk("Crawl/snabbsim", [["Lördag", "07:00–08:00"]])}
    ${blk("Minibad och intygsbad", [["Torsdag", "14:00–17:00"], ["Lördag", "08:00–10:00"]])}
    ${blk("Seniorbad", [["Fredag", "13:00–15:00"]])}</main>`;
  const section = parse("tranas-simhall", html);
  assert.equal(opens(section), "opens");
  const [motion, family] = section.hours;
  assert.deepEqual(hoursFor(section, motion, "2026-12-10"), [{ start: 375, end: 465 }, { start: 840, end: 1170 }]);
  assert.deepEqual(hoursFor(section, motion, "2026-12-23"), [{ start: 375, end: 465 }, { start: 840, end: 1140 }]);
  assert.deepEqual(hoursFor(section, family, "2026-12-23"), [{ start: 900, end: 1140 }]);
  assert.deepEqual(hoursFor(section, motion, "2026-12-25"), []);
});

test("Strandbadet accepts the v. 50-5 week wrap and no holiday section", () => {
  const table = rows => `<table><tr><th>Dag</th><th>Tid</th></tr>${rows.map(([day, time]) => `<tr><td>${day}</td><td>${time}</td></tr>`).join("")}</table>`;
  const html = `<main><time datetime="2026-12-08T15:56:13+01:00">2026-12-08</time>
    <div class="sv-text-portlet"><h3>Öppettider Allmänhetens bad</h3>${table([["Måndag", "09.00–14.00"], ["Tisdag", "11.30–19.30"], ["Onsdag", "11.30–19.30"], ["Torsdag", "11.30–16.00"], ["Fredag", "11.30–19.30"], ["Lördag", "09.00–15.00"], ["Söndag", "10.00–15.00"]])}</div>
    <div class="sv-text-portlet"><h3>Öppettider Djungelbadet</h3>${table([["Måndag", "09.00–14.00"], ["Tisdag", "11.30–19.30"], ["Onsdag", "11.30–19.30"], ["Torsdag", "11.30–16.00"], ["Fredag", "11.30–19.30"], ["Lördag", "09.00–15.00"], ["Söndag", "09.00–15.00"]])}</div>
    <div class="sv-text-portlet"><h3>Öppettider Motionssim utan allmänhetens bad</h3>${table([["Tisdag", "06.15–08.00, 10.30–11.30"], ["Onsdag", "06.15–08.00"], ["Torsdag", "16.00 - 19.30 (v. 50-5)"], ["Fredag", "06.15–08.00, 09.30–11.30"], ["Söndag", "09.00–10.00"]])}</div>
    <div class="sv-text-portlet"><h3>Gym/träningspassets ordinarie öppettider</h3>${table([["Måndag", "06.00–21.00"], ["Tisdag", "06.00–21.00"], ["Onsdag", "06.00–21.00"], ["Torsdag", "06.00–21.00"], ["Fredag", "06.00–21.00"], ["Lördag", "06.00–21.00"], ["Söndag", "06.00–21.00"]])}</div></main>`;
  const section = parse("strandbadet-karlskoga", html);
  assert.equal(opens(section), "opens");
  assert.throws(() => parse("strandbadet-karlskoga", html.replace(/<time.*?<\/time>/u, "")), /publication date/u);
  const january = parseRegistered(venue("strandbadet-karlskoga"), html, undefined, "2027-01-02", "2027-01-02T05:10:00Z").sections[0];
  assert.deepEqual(january.exceptions, section.exceptions);
  assert.deepEqual(section.exceptions.map(item => item.from), ["2026-12-10", "2026-12-17", "2026-12-24", "2026-12-31",
    "2027-01-07", "2027-01-14", "2027-01-21", "2027-01-28", "2027-02-04"]);
  const noWeek53 = parse("strandbadet-karlskoga", html.replaceAll("2026-12-08", "2027-12-08"));
  assert.equal(noWeek53.exceptions.length, 8);
  assert.equal(new Set(noWeek53.exceptions.map(item => item.from)).size, 8);
  const motion = section.hours.find(group => group.label === "Motionssim utan allmänhetens bad");
  assert.deepEqual(hoursFor(section, motion, "2026-12-10"), [{ start: 960, end: 1170 }]);
  assert.deepEqual(hoursFor(section, motion, "2026-12-11"), [{ start: 375, end: 480 }, { start: 570, end: 690 }]);
});

test("Vattufjäll strips the parenthesised closure note from the day cell", () => {
  const html = `<main><h2>Här hittar du alla våra ordinarie öppettider för säsongen 2026/2027</h2>
    <h2><strong>Säsongen 2026/2027 är 10 december – 11 april</strong></h2>
    <h3>Badcafé &amp; Gym</h3>
    <table><tr><td>Bad och café</td><td>Måndag - lördag (torsdag 10 dec bad stängt)</td><td>11.00–20.00</td></tr>
    <tr><td>Bad och café</td><td>Söndag</td><td>11.00–19.00</td></tr>
    <tr><td>Bad och café - Avvikande öppettider</td><td>Julafton</td><td>Öppnar 24/12 (11:00–16:00)</td></tr>
    <tr><td>Bad och café - Avvikande öppettider</td><td>Nyårsafton</td><td>Öppnar 31/12 (11:00–19:00)</td></tr></table></main>`;
  const section = parse("vattufjall-stoten", html);
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-11"), [{ start: 660, end: 1200 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), [{ start: 660, end: 960 }]);
});

test("Vetlanda reads the flat h2 sections for both the bath and Myresjö", () => {
  const html = `<main><h2>Öppettider i Myresjö simhall</h2>
    <h4>Ordinarie öppettider</h4><ul><li>Måndag: Motionssim 6.15–8</li></ul>
    <h2>Öppettider i Vetlanda badhus</h2>
    <h4>Ordinarie öppettider</h4><ul>
    <li>Måndag: Motionssim 6.15–8 och 16–18</li><li>Tisdag: Motionssim 6.15–8, Allmänbad 16–19, Motionssim 19–20.30</li>
    <li>Onsdag: Allmänbad 14–16, Motionssim 19–21</li><li>Torsdag: Motionssim 6.15–8</li>
    <li>Fredag: Motionssim 6.15–8, Allmänbad 16–18, Motionssim 18–19.30</li>
    <li>Lördag: Allmänbad 10–14</li><li>Söndag: Stängt</li></ul>
    <p>Under skolans lovdagar öppnar simhallen klockan 12.</p>
    <h4>Rehabbassängen</h4><p>Morgonbad varje måndag, tisdag, torsdag och fredag klockan 6.15–8. Utöver det:</p>
    <ul><li>Måndag 16.30-17.30 – Endast remiss/intyg</li><li>Torsdag 16.45-18.00 – Endast remiss/intyg</li>
    <li>Fredag 14–18 – Allmänbad</li><li>Lördag 10–14 – Allmänbad</li></ul>
    <h4>Jultider</h4><p>Veckorna 52, 53 och 1 är det jullov i Vetlanda kommun. Dessa öppettider gäller för stora bassängen i Vetlanda.</p>
    <p>Vecka 52</p><ul><li>Måndag: Motionssim 6.15–8, Allmänbad 12–16, Motionssim 16–18</li>
    <li>Tisdag: Motionssim 6.15–8, Allmänbad 14–18</li><li>Onsdag: Motionssim 6.15–8, Allmänbad 12-15</li>
    <li>Julafton: Stängt</li><li>Juldagen: Stängt</li><li>Annandagen: Stängt</li></ul>
    <p>Vecka 53</p><ul><li>Måndag: Motionssim 6.15–8, Allmänbad 12–16, Motionssim 16–18</li>
    <li>Tisdag: Motionssim 6.15–8, Allmänbad 12–19, Motionssim 19–20.30</li><li>Onsdag: Allmänbad 12–15</li>
    <li>Nyårsafton: Stängt</li><li>Nyårsdagen: Stängt</li><li>Lördag: Allmänbad 10–14</li></ul>
    <p>Vecka 1</p><ul><li>Måndag: Motionssim 6.15–8, Allmänbad 12–16, Motionssim 16–18</li>
    <li>Trettondagsafton: Stängt</li><li>Trettondagen: Stängt</li><li>Torsdag: Motionssim 6.15–8</li>
    <li>Fredag: Motionssim 6.15–8, Allmänbad 16–18, Motionssim 18–19.30</li><li>Lördag: Allmänbad 10–14</li></ul>
    <h4>Ordinarie öppettider</h4><ul><li>Måndag: 6.15–21</li></ul>
    <h2>Gymma med egen tagg</h2></main>`;
  const section = parse("vetlanda-badhus", html);
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 375, end: 480, note: "Motionssim" }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-21"), [
    { start: 375, end: 480, note: "Motionssim" },
    { start: 720, end: 960, note: "Allmänbad" },
    { start: 960, end: 1080, note: "Motionssim" },
  ]);
});

test("Västervik reads the flat weekday rows and the comma-separated deviations", () => {
  const html = `<main><h1>Öppettider</h1><h2>Öppettider i bassängerna 17 augusti till och med 11 juni</h2>
    <p>Måndagar 13.00-15.30</p>
    <p>Tisdagar 6.00-20.30 Vuxenkväll från klockan 18.30</p>
    <p>Onsdagar 6.00-12.00, 14.00-19.30, Torsdagar 6.00-20.30, Fredagar 8.00-19.30, Lördagar 9.00-15.30, Söndagar 9.00-14.30</p>
    <p><strong>Kassan stänger 1 timme innan bassängen stänger.</strong></p>
    <p><strong>Omklädningsrummen och anläggningen stänger 30 minuter efter bassängen.</strong></p>
    <h2>Avvikande öppettider:</h2>
    <p>23 december 6.00-10.30, 14.00-17.30</p>
    <p>24 december Stängt, 25 december 9.00-14.30, 26 december 9.00-14.30, 30 december 6.00-17.30, 31 december 9.00-12.30, 1 januari Stängt, 5 januari 6.00-17.30, 6 januari 9.00-14.30</p><p>Sidan senast granskad den 18 november 2026</p></main>`;
  const section = parse("vasterviks-simhall", html);
  assert.equal(opens(section), "opens");
  const slash = html.replace(/(\d{1,2}) december/gu, "$1/12").replace(/(\d{1,2}) januari/gu, "$1/1")
    .replace("23/12", "2 3/12").replace("1/1 Stängt", "1 / 1 Stängt");
  const slashSection = parse("vasterviks-simhall", slash);
  assert.deepEqual(slashSection.exceptions, section.exceptions);
  // Full holiday list from the alternate indexed municipal edition. It
  // uses slash dates and earlier versions of these specific opening times.
  const indexedRows = `<p>5/12 Stängt för allmänheten på grund av tävling.</p><p>2 3/12 6.00-18.00</p><p>24/12 Stängt</p>
    <p>25/12 9.00-15.00</p><p>26/12 9.00-15.00</p><p>30/12 6.00-18.00</p>
    <p>31/12 9.00-13.00</p><p>1/1 Stängt</p>`;
  const variant = parse("vasterviks-simhall", html.replace(/(<h2>Avvikande öppettider:<\/h2>)[\s\S]*?(?=<p>Sidan senast)/u, "$1" + indexedRows));
  assert.deepEqual(hoursFor(variant, variant.hours[0], "2026-12-23"), [{ start: 360, end: 1080 }]);
  assert.deepEqual(publicHoursFor(variant, variant.hours[0], "2026-12-23"), [{ start: 360, end: 1020 }]);
  for (const date of ["2026-12-25", "2026-12-26"]) {
    assert.deepEqual(hoursFor(variant, variant.hours[0], date), [{ start: 540, end: 900 }]);
    assert.deepEqual(hoursFor(variant, variant.hours[1], date), [{ start: 540, end: 840 }]);
  }
  assert.deepEqual(hoursFor(variant, variant.hours[0], "2026-12-31"), [{ start: 540, end: 780 }]);
  for (const date of ["2026-12-05", "2026-12-24", "2027-01-01"]) for (const group of variant.hours) assert.deepEqual(hoursFor(variant, group, date), []);
  for (const date of ["2027-01-05", "2027-01-06"]) for (const group of variant.hours) assert.equal(hoursFor(variant, group, date), null);
  const omit = [
    "23 december 6.00-10.30, 14.00-17.30",
    "24 december Stängt, ", "25 december 9.00-14.30, ", "26 december 9.00-14.30, ",
    "30 december 6.00-17.30, ", "31 december 9.00-12.30, ", "1 januari Stängt, ",
    "5 januari 6.00-17.30, ", "6 januari 9.00-14.30",
  ];
  const missing = parse("vasterviks-simhall", omit.reduce((page, row) => page.replace(row, ""), html));
  for (const date of [...["23", "24", "25", "26", "30", "31"].map(day => "2026-12-" + day),
    ...["01", "05", "06"].map(day => "2027-01-" + day)]) {
    for (const group of missing.hours) assert.equal(hoursFor(missing, group, date), null);
  }
  for (const closure of ["Stängt för allmänheten", "Stängt för allmänheten (simtävling)", "Stängt för allmänheten på grund av simtävling"]) {
    const scoped = parse("vasterviks-simhall", slash.replace("24/12 Stängt", "24/12 " + closure));
    for (const group of scoped.hours) assert.deepEqual(hoursFor(scoped, group, "2026-12-24"), []);
  }
  assert.throws(() => parse("vasterviks-simhall", slash.replace("24/12 Stängt", "24/12 Stängt i receptionen – schema uppdateras")), /Unconfirmed Västervik holiday row/u);
  assert.throws(() => parse("vasterviks-simhall", slash.replace("24/12 Stängt", "24/12 Öppettider uppdateras")), /Unconfirmed Västervik holiday row/u);
  assert.throws(() => parse("vasterviks-simhall", html.replace("17 augusti till", "17 augusti 2027 till")), /Conflicting Västervik/u);
  assert.throws(() => parse("vasterviks-simhall", html.replace("11 juni</h2>", "11 juni 2028</h2>")), /unambiguous/u);
  const january = parseRegistered(venue("vasterviks-simhall"), html, undefined, "2027-01-02", "2027-01-02T05:10:00Z").sections[0];
  assert.deepEqual(january.exceptions, section.exceptions);
  assert.deepEqual([january.hours[0].validFrom, january.hours[0].validTo], ["2026-08-17", "2027-06-11"]);
  assert.deepEqual(hoursFor(january, january.hours[0], "2027-01-05"), [{ start: 360, end: 1050 }]);
  assert.deepEqual(hoursFor(january, january.hours[1], "2027-01-05"), [{ start: 360, end: 990 }]);
  assert.deepEqual(hoursFor(january, january.hours[0], "2027-01-06"), [{ start: 540, end: 870 }]);
  assert.deepEqual(hoursFor(january, january.hours[1], "2027-01-06"), [{ start: 540, end: 810 }]);
  assert.equal(hoursFor(january, january.hours[0], "2028-01-06"), null);
  assert.equal(hoursFor(january, january.hours[0], "2027-06-12"), null);
  assert.throws(() => parse("vasterviks-simhall", html.replace(/<p>Sidan senast.*?<\/p>/u, "")), /unambiguous/u);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 360, end: 1230 }]);
  assert.deepEqual(publicHoursFor(section, section.hours[0], "2026-12-10"), [{ start: 360, end: 1170 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-23"), [{ start: 360, end: 630 }, { start: 840, end: 1050 }]);
});

test("Näsåker splits the one-line weekday row and parses the Christmas rows", () => {
  const html = `<main><div class="lp-expandable-content"><h2>Näsåkers badhus</h2>
    <p>Öppettider jul &amp; nyår:</p>
    <p>21/12 17:30-20:30 (från 15 år)</p><p>22/12 15:00-20:30</p><p>23/12 13:00-16:00</p>
    <p>24/12-27/12 STÄNGT</p><p>28/12 17.30-20.30 (från 15 år)</p><p>29/12 15:00-20:30</p>
    <p>30/12 13:00-16.00</p><p>31/12-3/1 STÄNGT</p><p>4/1 17:30-20:30 (från 15 år)</p>
    <p>5/1 15:00-18:00</p><p>6/1 STÄNGT</p><p>7/1 Nu gäller ordinarie öppettider igen</p>
    <p>Öppettider:, Måndag: 17:30-20:30*, Tisdag: 15:00-20:30, Onsdag: 13:00 -16:00, Torsdag: 05:30-08:20**, Fredag: 15:00-20:30</p>
    <p>*Inget hopp eller lek, åldersgräns 15 år</p><p>** Inget hopp eller lek.</p>
    <p>Insläpp stänger 60 min före utsatt tid.</p><p>Simhallen &amp; kassan stänger 30 min före utsatt tid.</p></div></main>`;
  const section = parse("nasakers-badhus", html);
  assert.equal(opens(section), "opens");
  const [swim, entry] = section.hours;
  assert.deepEqual(hoursFor(section, swim, "2026-12-10"), [{ start: 330, end: 470 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-10"), [{ start: 330, end: 440 }]);
  assert.deepEqual(section.hours[0].notes, ["Inget hopp eller lek, åldersgräns 15 år", "Inget hopp eller lek."]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-21"), [{ start: 1050, end: 1200, restricted: true, note: "Från 15 år" }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, swim, "2027-01-11"), [{ start: 1050, end: 1200, restricted: true, note: "Från 15 år" }]);
  assert.deepEqual(hoursFor(section, entry, "2027-01-11"), [{ start: 1050, end: 1170, restricted: true, note: "Från 15 år" }]);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2027-01-11", minute: 1080, duration: 30 }), []);
  assert.equal(plannedSwimWindows(section, swim, now, { date: "2027-01-14", minute: 350, duration: 30 }).length, 1);
  assert.throws(() => parse("nasakers-badhus", html.replace("åldersgräns 15 år", "se villkor")), /Unclear Näsåker age restriction/u);
});

test("Sollefteå Aquarena scans the page for the weekday rows", () => {
  const html = `<main><h1>Öppettider</h1>
    <p><strong>Måndag:</strong> 06.00-20.00, <strong>Tisdag:</strong> 08.00-20.00,
    <strong>Onsdag:</strong> 06.00-20.00, <strong>Torsdag:</strong> 08.00-20.00,
    <strong>Fredag:</strong> 06.00-20.00, <strong>Lördag:</strong> 10.00-16.00, <strong>Söndag:</strong> 10.00-16.00</p>
    <h2>Gym:</h2><p>Öppet 24/7 för dig med gymmedlemskap. I övrigt gäller simhallens öppettider.</p>
    <h2>Avvikande öppettider/Julens öppettider:</h2>
    <p><strong>23 december:</strong> 06.00-16.00</p>
    <p><strong>Julafton, 24 december:</strong> STÄNGT</p>
    <p><strong>25-31 december:</strong> 10.00-16.00</p>
    <p><strong>Nyårsdagen,1 januari:</strong> STÄNGT</p>
    <p><strong>2-3 januari:</strong> 10.00-16.00</p>
    <p><strong>Trettondagen, 6 januari:</strong> 10.00-16.00</p></main>`;
  const section = parse("solleftea-aquarena", html);
  assert.equal(opens(section), "opens");
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-10"), [{ start: 480, end: 1200 }]);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-25"), [{ start: 600, end: 960 }]);
});

test("Tanumstrand Spa Horisont uses verified capacity-dependent drop-in, not booking-only", () => {
  const spa = venue("tanumstrand-spa-horisont");
  const summer = "2027-07-14";
  const checkedAt = summer + "T10:00:00Z";
  const opening = `<head><link rel="canonical" href="${spa.hoursUrl}"></head>
    <main id="content"><h1>Öppettider &amp; Priser</h1>
    <p>SPA Horisont är öppet året om. Vi tar emot drop in i mån av plats, men vi rekommenderar varmt att du förbokar din SPA-entré innan ankomst.</p>
    <div class="elementor-widget-container"><p>Öppettider alla dagar om året:</p>
    <p>Kl 9.00-11.30</p><p>Kl. 11.30-14.00</p><p>Kl 14.30-17.00</p><p>Kl 17.30-20.00</p></div></main>`;
  const section = parseRegistered(spa, opening, undefined, summer, checkedAt).sections[0];
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(hoursFor(section, section.hours[0], summer), [
    { start: 540, end: 690 }, { start: 690, end: 840 }, { start: 870, end: 1020 }, { start: 1050, end: 1200 },
  ]);
  assert.equal(section.sources.hours.checkedAt, checkedAt);
  assert.throws(() => parseRegistered(spa, "<main><h1>Dagspa</h1><p>Boka dagspa.</p></main>", undefined, summer, checkedAt),
    /Unrecognized Spa Horisont hours page/u);
});

test("Spångbergshallen reads the replacement holiday list without backdating the January timetable", () => {
  const opening=[
    ["Måndag 21/12","Stängt"],["Tisdag 22/12","10-20 Allmänt bad, Relax","12-14 Rehab i multibassängen"],
    ["Onsdag 23/12","10-16 Allmänt bad, Relax","12-13 Rehab i multibassängen"],["Torsdag 24/12 - Fredag 25/12","Stängt"],
    ["Lördag 26/12","10-16 Allmänt bad, Relax"],["Söndag 27/12","10-14 Allmänt bad, Relax"],["Måndag 28/12","Stängt"],
    ["Tisdag 29/12","10-20 Allmänt bad, Relax","12-14 Rehab i multibassängen"],
    ["Onsdag 30/12","10-20 Allmänt bad, Relax","12-13 Rehab i multibassängen"],["Torsdag 31/12 - Fredag 1/1","Stängt"],
    ["Lördag 2/1","10-16 Allmänt bad, Relax"],["Söndag 3/1","10-14 Allmänt bad, Relax"],["Måndag 4/1","Stängt"],
    ["Tisdag 5/1","10-20 Allmänt bad, Relax","12-14 Rehab i multibassängen"],
    ["Onsdag 6/1","10-20 Allmänt bad, Relax","12-13 Rehab i multibassängen"],
    ["Torsdag 7/1","6-20 Vuxenbad från 18 år, Relax"],["Fredag 8/1","12-14 Pensionärsbad, Relax","14-20 Allmänt bad, Relax"],
    ["Lördag 9/1","10-16 Allmänt bad, Relax"],["Söndag 10/1","10-14 Allmänt bad, Relax"],
  ].map(([label,...slots])=>"<h3>"+label+"</h3><ul>"+slots.map(s=>"<li>"+s+"</li>").join("")+"</ul>").join("");
  const heading='<div class="sv-text-portlet"><h2>Öppettider 21/12 2026 - 10/1 2027</h2>'+opening+'</div>';
  const updated='<link rel="canonical" href="https://www.filipstad.se/toppmeny/upplevaochgora/sportochfritid/simhallenspangbergshallenbad.1504.html">'
    +filipstadFixture.replace(/<table>[\s\S]+?<\/table>/u,heading).replace("<h2>Öppettider</h2>","<h2>Öppettider från 11/1 2027</h2>").replace("<li>6-9 Morgonsim</li><li>6-11 Knattebad, Relax</li><li>12-14 Rehab, Relax</li>","<li>6-9 Morgonsim<br>6-11 Knattebad, Relax<br>12-14 Rehab, Relax</li>");
  const s=parse("spangbergshallen-bad",updated);
  const [all,lap,rehab,,adult]=s.hours;
  assert.equal(s.exceptions.filter(x=>x.from>="2026-12-21"&&x.to<="2027-01-10").length,105);
  assert.equal(hoursFor(s,all,"2026-12-20"),null);
  assert.deepEqual(hoursFor(s,all,"2026-12-25"),[]);
  assert.deepEqual(hoursFor(s,lap,"2026-12-29"),[{start:600,end:1170}]);
  assert.deepEqual(hoursFor(s,rehab,"2026-12-29"),[
    {start:720,end:840,restricted:true,note:"Avsatt tid för rehabträning i multibassängen"}]);
  assert.deepEqual(hoursFor(s,adult,"2027-01-07"),[
    {start:360,end:1170,restricted:true,note:"Vuxenbad från 18 år"}]);
  assert.deepEqual(hoursFor(s,all,"2027-01-10"),[{start:600,end:810}]);
  assert.deepEqual(hoursFor(s,lap,"2027-01-11"),[{start:360,end:540}]);
  assert.throws(()=>parse("spangbergshallen-bad",updated.replace("<li>12-14 Rehab i multibassängen</li>","")),
    /Incomplete Spångbergshallen/u);
  assert.throws(()=>parse("spangbergshallen-bad",updated.replace("Torsdag 31/12 - Fredag 1/1","Torsdag 31/12 - Lördag 1/1")),
    /Invalid Spångbergshallen/u);
});
