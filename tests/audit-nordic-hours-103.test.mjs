import assert from "node:assert/strict";
import test from "node:test";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { bergenHoursUrl, parseBergenPool, parseStavangerPool, stavangerHoursUrl } from "../scripts/nordic-public-hours.mjs";

const checkedAt = "2026-12-30T12:00:00Z";
const bergenSource = { url: bergenHoursUrl, checkedAt };
const bergen = (hall, holidayRows, regular) => `
  <div class="accordion__item"><h2>Åpningstider jul og nyttår</h2>
    <h3>Garnes svømmehall - Åpningstider jul og nyttår</h3><ul><li>Stengt</li></ul>
    <h3>${hall} svømmehall – Åpningstider jul og nyttår</h3>
    <ul>${holidayRows.map(row => `<li>${row}</li>`).join("")}</ul>
  </div>
  <div class="accordion__item"><h2>${hall} svømmehall</h2><p>${regular.join("<br>")}</p></div>`;

test("Bergen named winter breaks and returns keep the two Ortun programmes distinct", () => {
  const page = bergen("Ortun", [
    "21. desember: Kl. 14.30–17.30",
    "22. desember–1. januar: Stengt",
    "Fra 2. januar: Kl. 09.00–14.30 (ordinære åpningstider)",
  ], [
    "Treningsbasseng - temperatur: 27 grader",
    "Onsdag: Klokken 18.00–21.30",
    "Lørdag: Klokken 09.00–14.30",
    "Søndag: Klokken 10.00–14.30",
    "Opplæringsbasseng - temperatur: over 30 grader",
    "Mandag: Klokken 14.30–17.30",
    "Lørdag: Klokken 09.00–14.30",
    "Søndag: Klokken 10.00–14.30",
  ]);
  const parse = html => parseBergenPool(html, bergenSource, "no-ortun");
  const section = { ...parse(page), holidays: [] };
  for (const programme of section.hours) {
    assert.deepEqual(hoursFor(section, programme, "2026-12-30", "no"), []);
    assert.deepEqual(hoursFor(section, programme, "2027-01-02", "no"), [{ start: 540, end: 870 }]);
  }
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-04", "no"), []);
  assert.deepEqual(hoursFor(section, section.hours[1], "2027-01-04", "no"), [{ start: 870, end: 1050 }]);
  assert.throws(() => parse(page.replace("1. januar:", "3. januar:")), /requires review/);
  assert.throws(() => parse(page.replace("Ortun svømmehall –", "Stemmemyren svømmehall –")), /requires review/);
});

test("Bergen leaves contradictory Åstveit reopening times unconfirmed", () => {
  const page = bergen("Åstveit", ["21. desember–4. januar: Stengt", "Fra 5. januar: Kl. 10.00–14.30 (ordinære åpningstider)"],
    ["Tirsdag og torsdag: Klokken 17.30 - 21.30", "Lørdag: Klokken 10.00 - 14.30", "Søndag: Klokken 10.00 - 14.30"]);
  const section = { ...parseBergenPool(page, bergenSource, "no-astveit-svommehall"), holidays: [] };
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-03", "no"), []);
  assert.equal(hoursFor(section, section.hours[0], "2027-01-05", "no"), null);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-07", "no"), [{ start: 1050, end: 1290 }]);
});

const stavangerId = "no-kvernevik-svommehall";
const stavangerSource = { url: stavangerHoursUrl(stavangerId), checkedAt };
function stavanger(weeks, notice = "") {
  const names = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
  const rows = names.map((name, i) => `<dt>${name}</dt>${i === 2 ? "<dd>16.00 – 20.00</dd>"
    : '<dd class="openinghours__hours--closed">Stengt</dd>'}`).join("");
  const lists = weeks.map((week, i) => `<dl class="openinghours__list ${i ? "" : "active"}"
    id="openinghours-week-${week}" aria-label="${["Denne uken", "Neste uke", "Om to uker"][i]}">${rows}</dl>`).join("");
  return `<main><div class="openinghours"><h2>Åpningstider:</h2>${lists}
    <p class="openinghours__after">Billettsalget stenger en time før stengetid!${notice}</p></div>
    <p>Billetten er gyldig i 1,5 time, og alle må ut av bassenget 30 minutter før hallen stenger.</p></main>`;
}

test("Stavanger week 53 keeps only the dated active tab when subsequent tab IDs skip week one", () => {
  const parse = page => parseStavangerPool(page, stavangerSource, stavangerId);
  const page = stavanger([53, 2, 3]);
  const result = parse(page);
  assert.equal(result.length, 2);
  assert.equal(result[0].validFrom, "2026-12-28");
  assert.equal(result[0].validTo, "2027-01-03");
  assert.deepEqual(result[0].week[2], [{ start: 960, end: 1170 }]);
  assert.deepEqual(result[1].week[2], [{ start: 960, end: 1140 }]);
  assert.equal(parse(stavanger([53, 1, 2])).length, 6);
  assert.throws(() => parse(stavanger([52, 2, 3])), /out of date/);
  assert.throws(() => parse(page.replace("Denne uken", "Neste uke")), /out of date/);
  assert.throws(() => parse(page.replace("16.00 – 20.00", "16.00 – 20.00 annet")), /schedule note/);
  assert.throws(() => parseStavangerPool(page, { ...stavangerSource, checkedAt: "2027-01-03T23:10:00Z" }, stavangerId), /out of date/);
});

test("Stavanger swim time limits and partial training are carried only by the supporting page", () => {
  const notice = "*På onsdager mellom klokken 17.00 - 20.00 og på torsdag morgen så er det organisert svømmetrening i deler av bassenget.";
  const page = stavanger([53, 2, 3], notice);
  const [swim, entry] = parseStavangerPool(page, stavangerSource, stavangerId);
  assert.deepEqual(swim.notes, ["Billetten gjelder i 90 minutter.",
    "Deler av bassenget brukes til svømmetrening onsdager kl. 17–20 og torsdag morgen."]);
  assert.deepEqual(entry.notes, []);
  assert.deepEqual(parseStavangerPool(page.replace(notice, "").replace("1,5 time", "én time"), stavangerSource, stavangerId)[0].notes, []);
});

import { readFile } from "node:fs/promises";
import { danishPools } from "../scripts/danish-pool-hours-registry.mjs";
import { faaborgPool, faaborgProgramme } from "../scripts/faaborg-pool-hours.mjs";
import { furesoePools } from "../scripts/furesoe-pool-hours.mjs";
import { horsensId, horsensUrl } from "../scripts/horsens-pool-hours.mjs";

async function danishVenue(id) {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  return snapshot.facilities.find(facility => facility.id === id);
}

test("Aqua Forum resolves its two named programmes against the reviewed pool inventory", async () => {
  const venue = await danishVenue(horsensId);
  const section = venue.sections[0];
  const entry = danishPools.find(pool => pool.id === horsensId);
  const source = { url: horsensUrl, checkedAt };
  const main = { kind: "swim", label: "Aqua Forum", poolName: "Motionsbassin", source };
  const long = { kind: "swim", label: "50m bassin", poolName: "50 m bassin", source };
  section.hours = [main, long];
  entry.applyDetails(venue, section);
  assert.equal(main.poolName, "Motionsbassin 25m");
  assert.equal(long.poolName, "50 meter bassin");
  for (const group of section.hours) assert.equal(section.pools.filter(pool => pool.name === group.poolName).length, 1);
  section.pools.push({ name: "50 m bassin", length: 50, kind: "lap" });
  long.poolName = "50 m bassin";
  entry.applyDetails(venue, section);
  assert.equal(long.poolName, "50 m bassin");
});

test("Farum adds measured pool identities only with the checked winter edition and preserves later corrections", async () => {
  const farum = furesoePools.find(pool => pool.id === "dk-farum-svoemmehal");
  const venue = await danishVenue(farum.id);
  const section = venue.sections[0];
  section.pools = [];
  delete section.sources.poolMeasurements;
  section.amenities.hotTub = { available: null };
  const source = { url: farum.url, checkedAt };
  const result = { hours: [{ source }] };
  farum.applyDetails(venue, section, result);
  assert.deepEqual(section.pools, []);
  farum.applyDetails(venue, section, { ...result, farumWinter: true });
  assert.equal(section.pools[0].length, 50);
  assert.deepEqual(section.pools[1].temperature, [32, 32]);
  assert.equal(section.pools[2].name, "Varmtvandsbassinet");
  assert.deepEqual(section.pools[2].temperature, [34, 34]);
  assert.deepEqual(section.amenities.hotTub, { available: true, source });
  section.pools[2].temperature = [33, 33];
  section.amenities.hotTub = { available: false, source };
  farum.applyDetails(venue, section, { ...result, farumWinter: true });
  assert.deepEqual(section.pools[2].temperature, [33, 33]);
  assert.equal(section.amenities.hotTub.available, false);
});

test("Faaborg updated winter PDFs keep the rental dates and pool temperatures separate", async () => {
  const venue = await danishVenue(faaborgPool.id);
  const section = venue.sections[0];
  const programme = faaborgProgramme([
    { from: "2026-12-21", to: "2027-01-03", index: 1 },
    { from: "2027-01-04", to: "2027-02-14", index: 2 },
  ], { url: faaborgPool.url, checkedAt });
  Object.assign(section, programme);
  const [holidays, , lap, warm] = programme.hours;
  const get = (group, day) => hoursFor(section, group, day, "dk");
  assert.ok(holidays.source.url.endsWith("/2026/12/Juleferie27_opdateret.pdf"));
  assert.ok(lap.source.url.endsWith("/2026/12/2027.pdf"));
  assert.deepEqual(get(holidays, "2026-12-29"), [{ start: 360, end: 525 }, { start: 600, end: 840 }]);
  assert.deepEqual(get(holidays, "2026-12-30"), []);
  assert.deepEqual(get(lap, "2027-01-12"), [{ start: 360, end: 585 }, { start: 840, end: 930 }]);
  assert.deepEqual(get(warm, "2027-01-12").at(-1), { start: 720, end: 750 });
  assert.deepEqual(get(lap, "2027-01-19")[1], { start: 660, end: 750 });
  for (const group of [lap, warm]) assert.deepEqual(get(group, "2027-02-06"), [{ start: 360, end: 525 }]);
  faaborgPool.applyDetails(venue, section, programme);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[27, 27], [30, 30], [32.5, 32.5]]);
  assert.equal(section.pools[2].name, warm.poolName);
  assert.equal(section.pools[0].lanes, 6);
  assert.ok(section.sources.poolMeasurements.checkedAt < checkedAt);
  const prior = structuredClone(section);
  faaborgPool.applyDetails(venue, section, programme);
  assert.deepEqual(section, prior);
  await assert.rejects(() => faaborgPool.collect({ facility: venue, section, source: { checkedAt },
    fetchImpl: async () => new Response("<main><h1>Åbningstider Svømmehal</h1>forumfaaborg.dk</main>"),
  }), /timetable link changed/);
});

import { winterAccessEditions, winterAccessPools, winterDocument, winterPool } from "../scripts/finnish-winter-access-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { nordicRoute, planNordicSections } from "../scripts/nordic-routes.mjs";

const winterFixture = "<title>Municipal pool</title><main><p>Talviuinti klo 12–17</p></main>";
const supplement = "<title>Sauna</title><p>Talvikausi loka–huhtikuu</p>";
const winterSample = id => {
  const spec = winterAccessEditions.find(entry => entry.id === id);
  const entry = winterPool({ ...spec, proof: winterDocument(winterFixture).digest, extraProof: winterDocument(supplement).digest });
  const result = entry.parse(winterFixture, { url: spec.url, checkedAt }, spec.id, supplement);
  return { ...result, holidays: [] };
};

test("Finnish winter schedules have one importer per exact venue and share the admin route", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  for (const pool of winterAccessPools) {
    const facility = snapshot.facilities.find(item => item.id === pool.id);
    assert.deepEqual(finnishPools.filter(entry => entry.id === pool.id), [pool]);
    const now = new Date(checkedAt);
    const route = nordicRoute("fi", facility, now, false);
    assert.equal(route?.finnish, pool, pool.id);
    const plan = [];
    planNordicSections(route, facility, (...args) => plan.push(args));
    assert.deepEqual(plan.filter(([, field]) => field === "hours").map(row => row[3]), [pool.url]);
    if (pool.extraUrl) assert.equal(plan.find(([, field]) => field === "hoursSupplement")[3], pool.extraUrl);
    const [section] = facility.sections;
    assert.equal(pool.matches(facility, { ...section, website: "https://example.test/other" }), false);
    const schedule = winterSample(pool.id);
    assert.ok(schedule.hours.every(h => h.week.length === 7 && h.source.url === pool.url), pool.id);
    assert.throws(() => pool.parse(winterFixture, { url: pool.url, checkedAt }, pool.id, supplement), /review/);
  }
});

test("Finnish winter source proof rejects a missing season page, altered shifts, hidden notices and later closures", () => {
  const spec = winterAccessEditions.find(entry => entry.id === "fi-kakarlammen-talviuintipaikka");
  const pool = winterPool({ ...spec, proof: winterDocument(winterFixture).digest, extraProof: winterDocument(supplement).digest });
  const source = { url: pool.url, checkedAt };
  const expected = pool.parse(winterFixture, source, spec.id, supplement);
  assert.throws(() => pool.parse(winterFixture, source, spec.id), /review/);
  assert.throws(() => pool.parse(winterFixture, source, spec.id, supplement.replace("huhtikuu", "maaliskuu")), /review/);
  for (const html of [
    winterFixture.replace(/12–17/u, "12–15"),
    winterFixture.replace("<p>", "<p hidden>"),
    winterFixture.replace("<p>", '<p style="display: none">'),
    winterFixture + "<p>Suljettu 15.1.</p>",
    winterFixture + '<a href="/joulunajat.pdf">Joulu</a>',
    winterFixture + '<meta http-equiv="refresh" content="0">',
  ]) assert.throws(() => pool.parse(html, source, pool.id, supplement));
  assert.throws(() => pool.parse(winterFixture, { ...source, checkedAt: "2027-05-31T21:00:00Z" }, pool.id, supplement), /review/);
  const last = { sources: { hours: source }, hours: expected.hours, exceptions: [{ from: "2027-01-01", to: "2027-01-01", intervals: [] }] };
  assert.equal(pool.ownsPrevious(last, expected, checkedAt), false);
});

test("Finnish winter programmes distinguish swim time, arrival, adult hours and partial morning access", () => {
  const rastila = winterSample("fi-rastilan-talviuintipaikka-helsinki");
  assert.deepEqual(hoursFor(rastila, rastila.hours[0], "2027-01-10", "fi"), [{ start: 750, end: 960 }]);
  assert.deepEqual(hoursFor(rastila, rastila.hours[1], "2027-01-10", "fi"), [{ start: 750, end: 870 }]);
  assert.equal(hoursFor(rastila, rastila.hours[0], "2027-01-03", "fi"), null);
  const kakola = winterSample("fi-kakola-spa");
  assert.deepEqual(hoursFor(kakola, kakola.hours[0], "2026-12-31", "fi"),
    [{ start: 660, end: 1020 }, { start: 1020, end: 1245, restricted: true, note: "K18" }]);
  assert.equal(kakola.hours[0].week[5][0].restricted, true);
  assert.equal(kakola.hours[0].week[5][0].end, 1305);
  const saana = winterSample("fi-kuopion-saana");
  assert.deepEqual(hoursFor(saana, saana.hours[0], "2027-01-01", "fi"), [{ start: 720, end: 1080 }]);
  assert.equal(saana.hours[0].week[1][1].restricted, true);
  const night = winterSample("fi-ouluntullin-avantosaunat");
  assert.deepEqual(night.hours[0].week[0], [{ start: 0, end: 60 }, { start: 420, end: 1440 }]);
  const bomba = winterSample("fi-bomba-spa");
  assert.equal(hoursFor(bomba, bomba.hours[0], "2027-01-05", "fi")[0].start, 600);
  assert.equal(hoursFor(bomba, bomba.hours[0], "2027-01-09", "fi")[0].start, 420);
  assert.equal(hoursFor(bomba, bomba.hours[0], "2027-01-12", "fi")[0].end, 570);
  assert.equal(hoursFor(bomba, bomba.hours[0], "2026-12-30", "fi")[1].restricted, true);
});

import { urheiluhallitPools } from "../scripts/urheiluhallit-pool-hours.mjs";
import { urheiluhallitScopedProgramme } from "../scripts/urheiluhallit-scoped-pool-hours.mjs";
import { holidayClubPools } from "../scripts/holiday-club-pool-hours.mjs";

const winterHall = (name, rows) => `<h1>${name} AUKIOLOAJAT</h1>
  <div class="elementor-tab-content">
    <p><strong>Juhlapyhät ja poikkeuspäivät:</strong> asiakaspalvelu sulkeutuu puoli tuntia ennen hallin sulkemista. Uintiaika päättyy 30 min ennen hallin sulkeutumista.</p>
    <p>31.12. uudenvuodenaatto Hallit suljetaan klo 17</p>
    <p>2027</p>
    <p>1.1.2027 uudenvuodenpäivä Hallit suljettu</p>
    <p>6.1. ke loppiainen Pasila avoinna klo 14.00-22.00 Muilla halleilla su aukioloaika</p>
    <p>26.3. pe pitkäperjantai Hallit suljettu</p>
    <p>27.3. la pääsiäislauantai Halleilla la aukioloaika</p>
    <p>28.3. su pääsiäispäivä Mäkelänrinne, Töölö ja Vuosaari avoinna su aukioloajoin. Muut hallit suljettu.</p>
    <p>29.3. ma 2. pääsiäispäivä Halleilla su aukioloaika Pasila avoinna klo 14.00-22.00</p>
  </div>
  <div class="elementor-widget-heading">Uimahalli</div>
  <div class="elementor-widget-text-editor"><div class="elementor-widget-container">
    ${rows.map(text => `<p>${text}</p>`).join("")}
  </div></div>`;

test("Urheiluhallit keeps required holidays when the operator archives Christmas and changes Kallio school access", () => {
  const cutoff = "Uintiaika päättyy 30 min ennen sulkemista.";
  const cases = [
    ["fi-urheiluhallit-kallio", "KALLION", ["ma–pe 6.15–21.00 la–su 8.00–21.00",
      "7.1.2027 alkaen ma–ti 6.15–21.00 ke–pe 6.15–9.00 ja 14.00–21.00 la–su 8.00–21.00",
      "Uimahalli on koululaisten käytössä ke-pe klo 8.30-14.00. Joululomalla 21.12.2026 – 6.1.2027 ei ole koululaisuinteja.",
      "Lastenallas on varattu 11.1.2027 alkaen esikoululaisten uinninopetukseen ma ja ti klo 9.00-10.30. Muut altaat avoinna normaalisti.",
      "Uintiaika päättyy 30 min ennen uimahallin sulkemista. Pesu- ja saunatilat suljetaan 15 min ennen uimahallin sulkemista"], /9–10\.30/u],
    ["fi-kontulan-uimahalli", "KONTULAN", ["ma–pe 6.15–21.00 la–su 7.00–21.00", cutoff,
      "Koululaisuinnit Uimahalli on koululaisten käytössä keskiviikkoisin klo 8.45-13.45. Joululomalla 21.12.-6.1.2027 ei ole koululaisuinteja.",
      "Koululaisuintien aikana muiden asiakkaiden käytössä on isossa altaassa yksi uintirata ja yksi vesijuoksurata.",
      "Virtuaalivesi ei ole käytössä koululaisuintien aikana.",
      "HUOM! Lastenallas on varattu kokonaan esikoululaisten uinninopetukseen koululaisuintien aikana."], /yksi uintirata.*Lastenallas/u],
    ["fi-malmin-uimahalli", "MALMIN", ["ma–pe 6.15–22.00 la–su 7.00–21.00", "Höyrysaunojen pesu päivittäin klo 13.30-14.00.", cutoff], /13\.30-14\.00/u],
    ["fi-makelanrinteen-uintikeskus", "MÄKELÄNRINTEEN", ["ma–pe 6.15–22.00 la–su 8.00–21.00",
      "Höyrysaunat ma-pe klo 6.15-20.00 la-su klo 8.00-19.00. Höyrysaunojen pesu päivittäin klo 12.25-12.45.", cutoff], /8\.00-19\.00.*12\.25-12\.45/u],
    ["fi-toolon-uimahalli", "TÖÖLÖN", ["ma–pe 6.15–22.00 la 7.00–21.00 su 8.00–21.00", cutoff], /30 minuut/u],
  ];
  for (const [id, name, rows, note] of cases) {
    const pool = urheiluhallitPools.find(p => p.id === id);
    const page = winterHall(name, rows);
    const parse = (html, at = checkedAt) => pool.parse(html, { url: pool.url, checkedAt: at }, id);
    const section = parse(page);
    const swim = date => hoursFor(section, section.hours[0], date, "fi");
    assert.match(section.hours[0].notes.join(" "), note);
    assert.deepEqual(swim("2026-12-31"), [{ start: 375, end: 990 }]);
    assert.deepEqual(swim("2027-01-01"), []);
    assert.deepEqual(swim("2027-01-06"), section.hours[0].week[6]);
    assert.throws(() => parse(page, "2026-12-26T14:00:00Z"));
    assert.throws(() => parse(page.replace("31.12.", "30.12.")));
    assert.throws(() => parse(page.replace("</div></div>", "<p>Huolto 12.1.</p></div></div>")));
    if (name === "KALLION") {
      assert.deepEqual(swim("2026-12-30"), [{ start: 375, end: 1230 }]);
      assert.deepEqual(swim("2027-01-07"), [{ start: 375, end: 510 }, { start: 840, end: 1230 }]);
      assert.throws(() => parse(page.replace("7.1.2027 alkaen", "5.1.2027 alkaen")));
    }
  }
});

test("Siltamäki migrates to the published January hours and Vuosaari keeps its basin restrictions", () => {
  for (const id of ["fi-siltamaen-uimahalli", "fi-vuosaaren-uimahalli"]) {
    const pool = urheiluhallitPools.find(p => p.id === id);
    const previous = { url: pool.url, checkedAt: "2026-12-28T10:00:00Z" };
    const source = { url: pool.url, checkedAt };
    const prior = { ...urheiluhallitScopedProgramme(id, previous), sources: { hours: previous }, holidays: [] };
    const current = urheiluhallitScopedProgramme(id, source);
    assert.equal(pool.ownsPrevious(prior, current, new Date(checkedAt)), true);
    prior.exceptions.push({ from: "2027-01-12", to: "2027-01-12", intervals: [] });
    assert.equal(pool.ownsPrevious(prior, current, new Date(checkedAt)), false);
    assert.equal(pool.ownsPrevious({ ...current, sources: { hours: source }, holidays: [] }, current, new Date(checkedAt)), true);
    const swim = current.hours.filter(h => h.kind === "swim");
    if (id.includes("siltamaen")) {
      assert.deepEqual(hoursFor(current, swim[1], "2027-01-05", "fi"), [{ start: 390, end: 690 }, { start: 780, end: 1230 }]);
      assert.deepEqual(hoursFor(current, swim[1], "2027-01-07", "fi"), [{ start: 390, end: 510 }, { start: 750, end: 1230 }]);
      assert.deepEqual(hoursFor(current, swim[2], "2027-01-11", "fi"), [{ start: 780, end: 1230 }]);
      assert.deepEqual(hoursFor(current, swim[2], "2027-01-12", "fi"), [{ start: 390, end: 510 }, { start: 780, end: 1230 }]);
      assert.equal(hoursFor(current, swim[2], "2027-02-01", "fi"), null);
      assert.equal(hoursFor(current, current.hours[5], "2027-01-12", "fi"), null);
    } else {
      assert.match(swim[1].notes.join(" "), /Hyppytorni.*17\.45.*pe klo 8\.30–14.*höyrysauna vasta klo 8/u);
    }
  }
});

test("Holiday Club binds explicit Christmas exceptions to Salla and Katinkulta with separate entry and pool cutoffs", () => {
  const cutoffs = "<p>Lipunmyynti sulkeutuu tuntia aiemmin ja altaat suljetaan 30 minuuttia ennen kylpylän ilmoitettua sulkeutumisaikaa.</p>";
  const salla = holidayClubPools.find(p => p.id === "fi-holiday-club-salla");
  const kat = holidayClubPools.find(p => p.id === "fi-katinkullan-kylpyla");
  const s = "<h1>Sallan kylpylä</h1><p>ma - su klo 14-20<br>* jouluaattona 24.12. avoinna klo 12 - 16</p>" + cutoffs;
  const k = "<h1>Katinkullan kylpylä ja hoidot</h1><p>Kylpylä avoinna su–to klo 11–20 ja pe–la klo 11–21.</p>" +
    "<p>Huom! 20.12.-9.1.avoinna päivittäin klo 11-21. Poikkeuksena 24.12.jolloin kylpylä avoinna klo 10-18 (savusauna klo 10-17).</p>" + cutoffs;
  const next = "<p>Joulun 2027 menut ja kattaukset julkaisemme lähempänä joulua.</p>";
  const parse = (pool, html, extra) => pool.parse(html, { url: pool.url, checkedAt }, pool.id, extra);
  const a = parse(salla, s);
  const b = parse(kat, k, next);
  assert.deepEqual(hoursFor(a, a.hours[0], "2026-12-24", "fi"), [{ start: 720, end: 900 }]);
  assert.deepEqual(hoursFor(a, a.hours[1], "2026-12-24", "fi"), [{ start: 720, end: 930 }]);
  assert.equal(hoursFor(a, a.hours[1], "2027-01-01", "fi"), null);
  assert.deepEqual(hoursFor(b, b.hours[1], "2026-12-24", "fi"), [{ start: 600, end: 1050 }]);
  assert.deepEqual(hoursFor(b, b.hours[1], "2027-01-01", "fi"), [{ start: 660, end: 1230 }]);
  assert.throws(() => parse(kat, k, ""));
  assert.throws(() => parse(kat, k, next + "<p>Kylpylä avoinna klo 9</p>"));
  assert.throws(() => parse(kat, k.replace("10-18", "10-19"), next));
  assert.throws(() => parse(salla, s + "<p>Suljettu 1.1.</p>"));
});

import { norwegianFirstProgrammes, norwegianScheduleDocument, norwegianWinterEditions, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { narvikPools } from "../scripts/norwegian-narvik-pool-hours.mjs";

const municipalPanel = (heading, i) => `<div class="faq">
  <div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-expanded="false"
    aria-controls="faq_abc_svar_${i}">${heading}</button></div>
  <div class="divFaqSvar" aria-hidden="true" id="faq_abc_svar_${i}">Onsdag 13–19</div></div>`;
const skienSelectors = `<div class="openingHoursWidget">
  <span class="openingHoursWidget__day" data-date="2026-12-30">I dag</span>
  <span class="openingHoursWidget__activity">Bad</span>
  <div class="openingHoursWidget__activityTime"><time>10:00-21:00</time></div></div>`.repeat(3);

function norwayWinterSample(id) {
  const spec = norwegianWinterEditions.find(entry => entry.id === id) ?? norwegianFirstProgrammes.find(entry => entry.id === id);
  // The actual Kvinnherad source contains a known rotating five-link list;
  // synthesize that exact structure so all generic identity, changed-source,
  // and date-boundary assertions still exercise its real normalizer.
  const related = spec.kvinnherad ? '<ul class="normal">' + [
    "/prisregulativ-2026/kultur-og-fritid/symjehall",
    "/prisregulativ-2026/helse-og-omsorg/varmebasseng",
    "/prisregulativ/kultur-og-fritid/symjehall",
    "/prisregulativ/helse-og-omsorg/varmebasseng",
    "/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/varmebasseng",
  ].map(url => '<li><a href="' + url + '">Related link</a></li>').join("") + '</ul>' : "";
  const pageFor = text => text && text + (spec.panels ?? []).map(municipalPanel).join("") + (spec.skien ? skienSelectors : "") + related;
  const supplementalPage = text => spec.extraPlain ? text : pageFor(text);
  const pool = winterNorwegianPool({
    ...spec, proof: norwegianScheduleDocument(pageFor(winterFixture), spec).digest,
    extraProof: (spec.extraPlain ? winterDocument(supplement) : norwegianScheduleDocument(supplementalPage(supplement), spec)).digest,
  }, new Date(checkedAt));
  const source = { url: spec.url, checkedAt };
  const parse = (page = winterFixture, extra = supplement, at = checkedAt) =>
    pool.parse(pageFor(page), { ...source, checkedAt: at }, id, supplementalPage(extra));
  const result = parse();
  const hours = (date, kind = "swim") => hoursFor(result, result.hours.find(h => h.kind === kind), date, "no");
  return { spec, pool, result, source, parse, hours };
}

test("Norwegian winter renewals bind exact venue, evidence and previous programme without accepting changed closures", () => {
  for (const { id } of norwegianWinterEditions) {
    const { spec, pool, source, result, parse } = norwayWinterSample(id);
    const section = {
      id, name: spec.name, website: spec.website ?? spec.url, environment: "indoor", holidays: [],
      hours: [], exceptions: [], sources: { hours: { ...source, checkedAt: "2026-12-10T12:00:00Z" } },
    };
    const f = { id, name: spec.name, operator: spec.operator, municipalityCode: spec.code, sections: [section] };
    const route = nordicRoute("no", f, new Date(checkedAt));
    assert.equal(route.norwegian.id, id);
    const plan = [];
    planNordicSections(route, f, (...item) => plan.push(item));
    assert.ok(plan.some(([sectionId, field, , url]) =>
      sectionId === id && field === (spec.closure ? "status" : "hours") && url === spec.url));
    assert.equal(pool.matches(f, { ...section, website: "https://example.test/other" }), false);
    assert.throws(() => parse(winterFixture + "<p>Stengt i januar</p>"), /review/u);
    assert.throws(() => parse(winterFixture, supplement, "2027-01-31T23:00:00Z"), /review/u);
    if (spec.extraUrl) {
      assert.throws(() => parse(winterFixture, ""), /review/u);
      assert.throws(() => parse(winterFixture, supplement + "<p>Endret</p>"), /review/u);
      assert.equal(result.hoursSupplement.url, spec.extraUrl);
    }
    if (spec.closure) continue;
    const seed = {...section,sources:{hours:{url:section.website,checkedAt:""}}};
    assert.equal(pool.matches(f,seed),true,id);
    assert.equal(pool.matches(f,{...seed,exceptions:[{from:"2027-01-03",to:"2027-01-03",intervals:[]}]}),false,id);
    assert.equal(pool.matches(f,{...seed,website:"https://other.invalid"}),false,id);
    assert.ok(result.hours.every(h => h.week.length === 7 && (h.kind !== "swim" || h.facilityOnly)));
    const prior = { ...section, ...result, sources: { hours: source } };
    assert.ok(pool.matches(f, prior), id);
    prior.exceptions.push({ from: "2027-01-02", to: "2027-01-02", intervals: [] });
    assert.equal(pool.matches(f, prior), false, id);
  }
});

test("Narvik and Bjerkvik use the two Christmas columns while Ballangen remains closed until further notice", () => {
  const ballangen = norwayWinterSample("no-ballangen-svommehall");
  assert.equal(ballangen.result.closure.from, "2026-12-15");
  assert.equal(ballangen.result.closure.to, undefined);
  const legacy = narvikPools.find(p => p.id === "no-ballangen-svommehall");
  assert.throws(() => legacy.parse("<main><p>Stengt inntil videre</p></main>",
    { url: ballangen.spec.url, checkedAt: "2026-12-16T10:00:00Z" }, legacy.id), /changed/u);
  for (const id of ["no-bjerkvik-svommehall", "no-narvik-svommehall"]) {
    const { hours } = norwayWinterSample(id);
    assert.deepEqual(hours("2026-12-30"), [{ start: 540, end: 840 }]);
    assert.deepEqual(hours("2027-01-01"), []);
    assert.deepEqual(hours("2027-01-05"), id.includes("bjerkvik")
      ? [{ start: 1020, end: 1140 }] : [{ start: 420, end: 510 }]);
  }
});

test("Norwegian winter closures, adult hours, ticket deadlines and service windows stay separate", () => {
  const raholt = norwayWinterSample("no-raholt-bad");
  assert.equal(raholt.hours("2026-12-30")[1].start, 600);
  assert.equal(raholt.hours("2027-01-06")[1].start, 660);
  assert.equal(raholt.hours("2027-01-06", "entry")[1].end, 1170);
  assert.equal(raholt.hours("2027-01-06", "entry")[0].end, 480);
  assert.deepEqual(raholt.hours("2026-12-31", "entry"), []);
  const sanitetsbadet = norwayWinterSample("no-sanitetsbadet-hammerfest");
  assert.deepEqual(sanitetsbadet.hours("2027-01-04", "entry"), []);
  assert.equal(sanitetsbadet.hours("2027-01-05", "entry")[1].end, 1110);
  assert.equal(sanitetsbadet.hours("2027-01-05")[1].restricted, true);
  assert.equal(norwayWinterSample("no-osbadet").hours("2026-12-30")[0].end, 1005);
  assert.equal(norwayWinterSample("no-atlanterhavsbadet").hours("2026-12-30")[0].end, 1050);
  assert.deepEqual(norwayWinterSample("no-kvinabadet").hours("2027-01-01"), [{ start: 720, end: 1020 }]);
  assert.equal(norwayWinterSample("no-kvinabadet").hours("2027-01-04"), null);
  assert.equal(norwayWinterSample("no-kulturbadet-sandnessjoen").hours("2026-12-30"), null);
  assert.equal(norwayWinterSample("no-muritunet-svommebasseng").hours("2027-01-06"), null);
  assert.equal(norwayWinterSample("no-hitrahallen-svommebasseng").hours("2026-12-30"), null);
  assert.equal(norwayWinterSample("no-fjellhamar").hours("2026-12-30")[0].restricted, true);
  assert.deepEqual(norwayWinterSample("no-frolandia-bad").hours("2027-01-04"), []);
  assert.match(norwayWinterSample("no-frolandia-bad").hours("2027-01-05")[2].note, /17 år/u);
  assert.match(norwayWinterSample("no-vennesla-svommehall").result.hours[0].notes.join(" "), /to baner.*3 og 5 meter/u);
  assert.equal(norwayWinterSample("no-andalsnes-svommehall").hours("2027-01-04")[1].restricted, true);
  assert.equal(norwayWinterSample("no-sunnmorsbadet-fosnavag-as").hours("2026-12-31")[0].end, 840);
  assert.equal(norwayWinterSample("no-leknes-svommehall").hours("2027-01-05")[0].restricted, true);
});

import { parseIsafjardarbaerPool, isafjardarbaerUrl } from "../scripts/isafjardarbaer-pool-hours.mjs";
import { parseHafnarfjordurPool, hafnarfjordurPoolUrl, hafnarfjordurHolidayUrl } from "../scripts/finnish-icelandic-pool-hours.mjs";
import { budardalurForRefresh } from "../scripts/budardalur-pool-hours.mjs";
import { parseSecretLagoonHours, parseHrunalaugHours, secretHoursUrl, hrunalaugHoursUrl } from "../scripts/south-iceland-lagoon-hours.mjs";
import { parseGeoSeaHours, geoSeaHoursUrl } from "../scripts/north-iceland-pool-hours.mjs";
import { parseGrundarfjordur, grundarfjordurUrl } from "../scripts/grundarfjordur-pool-hours.mjs";
import { partialWinterPools } from "../scripts/iceland-partial-winter-hours.mjs";
import { parseBolungarvikPool, bolungarvikHoursUrl } from "../scripts/bolungarvik-pool-hours.mjs";
import { icelandWinterPools } from "../scripts/iceland-winter-hours.mjs";

const isSource = url => ({url, checkedAt});
const paragraphs = lines => lines.map(value => `<p>${value}</p>`).join("");
const cells = rows => "<table>" + rows.map(row => "<tr><td>" + row.join("</td><td>") + "</td></tr>").join("") + "</table>";

test("Ísafjarðarbær reads holiday rows ahead of the week and isolates sauna rotations", () => {
  const page = `<main><div class="item"><div class="content"><div class="description"><div class="intro">
    <h3>Sundhöll Ísafjarðar</h3><h3>Opnunartímar</h3>
    <p>Jólaopnun 31. desember-1. janúar<br>Fimmtudagur 31.Des 9-12<br>Föstudagur 01. jan Lokað vegna námskeiðishalds</p>
    <p>Sumaropnun, frá 2. júní:<br>Virkir dagar: 10-21<br>Helgar: 10-17</p>
    <p>Vetraropnun, frá 23. ágúst:<br>Virkir dagar: 7-8 og 16-21<br>Helgar: 10-17</p>
    ${paragraphs(["Sánabað:", "Aðgangur að sánabaðinu í Sundhöll Ísafjarðar er takmarkaður við annan búningsklefann.",
      "Kvennaklefi", "þriðjudagar", "fimmtudagar", "sunnudagar",
      "föstudagar í vikum með sléttri tölu (t.d. vika 2, 4, 6 o.s.frv.)",
      "Karlaklefi", "mánudagar", "miðvikudagar", "laugardagar",
      "föstudagar í oddavikum (t.d. vika 1, 3, 5 o.s.frv.)", "Vikunúmerum má fletta upp á www.vikunúmer.is.",
      "Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar."])}
    </div></div></div></div></main>`;
  const parse = html => parseIsafjardarbaerPool(html, isSource(isafjardarbaerUrl), "sundholl-isafjardar");
  const result = parse(page);
  assert.deepEqual(result.exceptions.map(e => e.intervals), [[{start:540,end:720}], []]);
  assert.match(result.hours[0].notes[0], /sléttum vikum.*oddavikum/);
  assert.throws(() => parse(page.replace("oddavikum", "sléttum vikum")), /sauna/);
});

test("Búðardalur refresh tolerates only its expired undated placeholders", () => {
  const pool = budardalurForRefresh();
  const old = {url:pool.url, checkedAt:"2026-12-27T12:00:00Z"};
  const previous = pool.parse(paragraphs([
    "Opnunartími á við bæði sali og sundlaug.", "Athugið hætt er að hleypa ofan í sundlaugina hálftíma fyrir lokun.",
    "Lokað er á stórhátíðardögum!", "Vetraropnunartími:", "Mánudaga – föstudaga: 07:00-21:00",
    "Laugardaga og sunnudaga: 10:00-16:00 (einnig aðra frídaga)", "Sumaropnunartími 1.júní – 31. ágúst",
    "Mánudaga – föstudaga: 07:00-21:00", "Laugardaga og sunnudaga: 10:00-18:00 (einnig aðra frídaga)",
  ]), old);
  const section = {...previous, sources:{hours:old}, holidays:[]};
  const day = {from:"2026-12-24",to:"2026-12-24",unconfirmed:true};
  section.exceptions.push(day);
  assert.equal(pool.owns(section, isSource(pool.url)), true);
  day.kind = "entry";
  assert.equal(pool.owns(section, isSource(pool.url)), false);
  section.exceptions.pop();
  section.exceptions.push({from:day.from,to:day.to,intervals:[]});
  assert.equal(pool.owns(section, isSource(pool.url)), false);
});

test("Hafnarfjörður uses the correct pool column of the dated winter notice", () => {
  const notice = "<main><h1>Opnunartími sundlauganna um jól og áramót</h1>" + cells([
    ["Dagur", "Ásvallalaug og Suðurbæjarlaug", "Sundhöll Hafnarfjarðar"],
    ["Þorláksmessa Mið. 23. des.", "06:30–18:00", "06:30–18:00"],
    ["Aðfangadagur Fim. 24. des.", "06:30–13:00", "06:30–11:00"],
    ["Jóladagur Fös. 25. des.", "Lokað", "Lokað"],
    ["Annar í jólum Lau. 26. des.", "08:00–18:00", "Lokað"],
    ["Gamlársdagur Fim. 31. des.", "06:30–13:00", "06:30–11:00"],
    ["Nýársdagur Fös. 1. jan. 2027", "Lokað", "Lokað"],
  ]) + "</main>";
  for (const [id,label,short] of [["is-asvallalaug","Ásvallalaug",false], ["is-sudurbaejarlaug","Suðurbæjarlaug",false],
    ["is-sundholl-hafnarfjardar","Sundhöll Hafnarfjarðar",true]]) {
    const groups = short ? ["Mánudaga–föstudaga","Laugardag–sunnudag"] : ["Mánudaga–fimmtudaga","Föstudaga","Laugardaga","Sunnudaga"];
    const page = `<main><h1>${label}</h1><aside><div class="days">Almennur opnunartími</div>${groups.map(name =>
      `<div><div class="days">${name}</div><div class="time">08:00–18:00</div></div>`).join("")}</aside></main>`;
    const parse = (main, holiday) => parseHafnarfjordurPool(main, isSource(hafnarfjordurPoolUrl(id)), id, holiday);
    const result = parse(page, notice);
    assert.equal(result.specialHours.url, hafnarfjordurHolidayUrl);
    assert.deepEqual(result.exceptions[4].intervals, [{start:390,end:short ? 660 : 780}]);
    assert.deepEqual(result.exceptions[5].intervals, []);
    assert.throws(() => parse(page,notice.replace("2027","2026")));
    assert.throws(() => parse(page.replace('class="time"','class="time" hidden'),notice));
    assert.throws(() => parse(page.replace(label,"Unknown"),notice));
  }
});

test("Iceland lagoon notices separate explicit New Year hours, withdrawn hours and disputed weekends", () => {
  const page = paragraphs(["New Year’s Eve and New Year’s Day opening", "December 31st: Open from 10:00 to 16:00",
    "January 1st: Open from 11:00 to 20:00", "All other days: Open from 10:00 to 20:00",
    "Winter season November 1st - March 14th", "10:00 - 20:00", "Access outside opening hours is not permitted"]);
  const hrun = html => parseHrunalaugHours(html, isSource(hrunalaugHoursUrl));
  assert.deepEqual(hrun(page).exceptions[1].intervals,[{start:660,end:1200}]);
  assert.throws(() => hrun(page.replace("11:00","10:00")));
  const secret = paragraphs(["Winter season", "1st of October to 31st of May", "Open daily: 10:00 to 19:00",
    "*on 24rd of December open from 10:00 to 18:00"]);
  const faq = "How long can guests swim in the pool after purchasing a ticket? Our regular closing time is a natural limit.";
  const parse = html => parseSecretLagoonHours(html, faq, isSource(secretHoursUrl));
  assert.equal(parse(secret).exceptions[1].unconfirmed,true);
  assert.throws(() => parse(secret + "<p>31st of December</p>"));
  const native = paragraphs(["desember - 28. febrúar","16:00 - 22:00 (mán-fimmt)","10:00 - 22:00 (föst-sun)",
    "Gestir geta notið baðanna til 21:45"]);
  const english = paragraphs(["December 1st - February 28th","16:00 - 22:00 (Monday - Thursday)",
    "12:00 - 22:00 (Friday - Sunday)","Guests are able to enjoy the baths","until 21:45"]);
  const spa = parseGeoSeaHours(native,english,isSource(geoSeaHoursUrl));
  assert.equal(spa.hours[0].week[0][0].end,1305);
  assert.equal(spa.hours[0].week[4],null);
  assert.throws(() => parseGeoSeaHours(native,english.replace("21:45","22:00"),isSource(geoSeaHoursUrl)));
});

test("Bolungarvík and Grenivík keep separate holiday blocks out of ordinary hours", () => {
  const card = `<main id="mainContent"><div class="subpageAbove"><h1>Musteri vatns og vellíðunar</h1><div class="addressInfo">
    <div class="address">Höfðastígur 1, 415 Bolungarvík</div><div class="email"><a href="mailto:sundlaug@bolungarvik.is"></a></div>
    <div class="openingHours"><p>Virkir dagar 06:00-21:00<br>Helgar 10:00-18:00</p>
    <p>Jólaopnun<br>Þorláksmessa 06:00-21:00<br>Aðfangadagur 10:00-12:00<br>Jóladagur Lokað<br>Annar í jólum 10:00-18:00<br>
    Gamlársdagur 10:00-12:00<br>Nýársdagur Lokað</p></div></div></div></main>`;
  const parse = html => parseBolungarvikPool(html,{...isSource(bolungarvikHoursUrl),checkedAt:"2026-12-16T12:00:00Z"},"bolungarvik");
  assert.deepEqual(parse(card).hours[0].week[5],[{start:600,end:1080}]);
  assert.equal(parse(card).exceptions[0].unconfirmed,true);
  assert.throws(() => parse(card.replace("12:00","12:30")));
  const pool = icelandWinterPools.find(p => p.slug === "sundlaugin-grenivik");
  const dates = ["16:00-19:00","09:00-11:00","lokað","11:00-15:00","11:00-15:00","12:00-16:00",
    "12:00-16:00","12:00-16:00","lokað"].map((value,i) => (23+i) + ". desember, " + value + ".").join(" ");
  const page = `<title>Sundlaug opnunartími | Grenivík</title><main>Opnunartímar um jól og áramót: ${dates} 1. janúar, lokað.
    Vetraropnun frá 1. nóvember 2026: Mán: 16:00-19:00 Þri: 08:00-10:00 og 16:00-19:00 Mið: 16:00-19:00
    Fim: kvöldopnun 17:00-21:00 Fös: 16:00-19:00 Lau: 11:00-15:00 Sun: 11:00-15:00 Gjaldskrá</main>`;
  const read = html => pool.parse(html,isSource(pool.url));
  assert.deepEqual(read(page).exceptions[7].intervals,[{start:720,end:960}]);
  assert.deepEqual(read(page).exceptions[8].intervals,[]);
  assert.throws(() => read(page.replace("28. desember","29. desember")));
});

test("Grundarfjörður requires matching translations before restoring Saturday swimming", () => {
  const page = local => `<h1>${local ? "Sundlaug og íþróttamiðstöð Grundarfjarðar" : "Swimming Pool and Sports Center in Grundarfjörður"}</h1>
    <div class="entryContent"><p>${local ? "Opnunartími sundlaugar" : "The pool is open all year."}</p>${cells([
      local ? ["Dagur","Vetur<br>1. okt – 30. apríl","Sumar<br>1. maí – 30. sept."] :
        ["Day","Winter<br>1 Oct – 30 Apr","Summer<br>1 May – 30 Sep"],
      [local ? "Mánudagar til föstudaga" : "Monday to Friday","07:00–08:00 " + (local ? "og" : "and") + " 15:00–21:00","07:00–21:00"],
      [local ? "Laugardagar" : "Saturday","11:00–17:00","10:00–18:00"],
      [local ? "Sunnudagar" : "Sunday",local ? "Lokað" : "Closed","10:00–18:00"],
    ]).replace("<table>", "<table><caption>" + (local ? "Opnunartími eftir árstíð" : "Swimming pool opening hours by season") + "</caption>")}</div>`;
  const parse = english => parseGrundarfjordur(page(true),isSource(grundarfjordurUrl),"grundarfjordur",english);
  assert.deepEqual(parse(page(false)).hours[0].week[5],[{start:660,end:1020}]);
  assert.throws(() => parse(page(false).replace("11:00","12:00")));
  assert.throws(() => parse(page(false).replace("1 Oct","1 Nov")));
});

test("Askja isolates the facial treatment phrase from real maintenance notices", () => {
  const pool = partialWinterPools.find(v => v.slug === "natura-spa");
  const html = (url,body) => `<title>Reykjavik Spa Askja - Reykjavík Spa</title><meta property="og:url" content="${url}"><p>${body}</p>`;
  const first = html(pool.url, "viðhalda unglegum ljóma. Opnunartími Virkir dagar & föstudagar 11:00–19:00* Fimmturdagar 11:00–20:00* Laugardagar 10:00–18:00* Sunnudagar 10:00–17:00* *Ath. síðasti aðgangur að laugarsvæði er 30 mínútum fyrir lokun. Opnunartímar yfir hátíðirnar 24. desember: 8:30–12:30 26. desember: 10:00 - 16:30 31. desember: 8:30–13:00 Lokað 25. desember og 1. janúar");
  const second = html(pool.extraUrl, "Opening hours Mondays - Wednesdays & Fridays 11:00–19:00* Thurdays 11:00-20:00* Saturdays 10:00–18:00* Sundays 10:00–17:00* *Last admission to the spa area is 30 minutes before closing. Holiday opening hours December 24th: 8:30 am - 12:30 pm December 26th: 10 am - 4:30 pm December 31st: 8:30 am - 1:00 pm December 25th and January 1st: Closed");
  const parse = page => pool.parse(page,isSource(pool.url),pool.slug,second);
  assert.equal(parse(first).hours[1].week[0][0].end,1110);
  assert.throws(() => parse(first + "<p>Viðhald á laug</p>"));
});

import { karhulaPoolUrl, parseKarhulaPool } from "../scripts/finnish-pool-hours-kotka-tammisaari.mjs";
import { katariinaPoolUrl, parseKatariinaPool } from "../scripts/finnish-pool-hours-r2.mjs";

test("Kotka winter hours reassemble both layouts, distinguish the year and separate entry from swimming", () => {
  for (const [id,resolve,parse,karhula] of [
    ["fi-karhulan-uimahalli",karhulaPoolUrl,parseKarhulaPool,true],
    ["fi-kotkan-uimala-katariina",katariinaPoolUrl,parseKatariinaPool,false],
  ]) {
    const source = {url:resolve(id), checkedAt};
    const lines = karhula ?
      ["Syksyn aukioloajat 24.8. alkaen:", "Ma klo 12-20","Ti klo 6.30-21","Ke klo 6.30-20","To ja pe klo 6.30-21","La ja su klo 9-16"] :
      ["Aukioloajat","Ma-ti klo 6.30–21.00","Ke klo 12.00–20.00","To-pe klo 6.30–21.00","La-su klo 11.00–18.00"];
    const block = paragraphs([...lines, "Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.",
      "Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista.",
      "Arkisin omalla rannekkeella pääsee kulkemaan sisälle jo 30 min ennen kassojen avautumista (pl." +
        (karhula ? "maanantai ja kesä aukioloaikoina)." : "keskiviikko).")]);
    const html = `<link rel="canonical" href="${source.url}"><main><h1>${karhula ? "Karhulan uimahalli" : "Uimala Katariina"}</h1>
      ${block}${paragraphs([karhula ? "Invapuku- ja pesutilat ovat poissa käytöstä keskiviikkoisin ja perjantaisin klo 6-7 siivouksen vuoksi." :
        "Uintiaika 1 tunti 30 minuuttia (pl. maauimalan auki ollessa, jolloin ei uintiaikaa)",
        "Poikkeusaukioloajat " + (karhula ? "2027:" : "2026:"), "1.1 Suljettu",
        karhula ? "6.1. Suljettu (Loppiainen)" : "6.1. klo 11-18 (Loppiainen)",
        "Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00."])}${block}</main>`;
    const run = text => parse(text,source,id);
    const result = run(html);
    const [swim,entry] = result.hours;
    assert.equal(swim.week[0][0].start,karhula ? 720 : 390);
    assert.equal(swim.week[0][0].end-entry.week[0][0].end,30);
    if (!karhula) assert.match(swim.notes[0],/90 minuut/);
    assert.match(entry.notes[0],karhula ? /ti–pe/ : /ma, ti, to ja pe/);
    const date = (from,kind) => result.exceptions.find(e => e.from === from && e.kind === kind);
    assert.equal(date("2026-12-31","entry").intervals[0].end,1020);
    for (const kind of ["swim","entry"]) {
      for (const from of ["2027-01-01","2027-01-06"]) {
        if (karhula) assert.deepEqual(date(from,kind).intervals,[]);
        else assert.equal(date(from,kind).unconfirmed,true);
      }
    }
    if (karhula) assert.equal(date("2027-01-05","swim").intervals[0].end,1050);
    else assert.equal(date("2027-01-05","swim").unconfirmed,true);
    for (const bad of [html.replace("klo 6.30","klo 7.30"),html.replace("30 min ennen","20 min ennen"),
      html.replace("1.1 Suljettu","1.1 Avoinna"),html.replace(source.url,"https://other.invalid/"),
      html.replace("<main>","<main><p>Suljettu huoltotöiden vuoksi</p>")]) assert.throws(() => run(bad));
  }
});

import { parseSkeidgnupPool, skeidgnupHoursUrls } from "../scripts/skeidgnup-pool-hours.mjs";
import { sudurnesjabaerVenuesForRefresh } from "../scripts/sudurnesjabaer-pool-hours.mjs";

test("Skeiðalaug separates winter weekends and holiday ticket cutoffs, Neslaug leaves the March typo unresolved", () => {
  const page = (title,body) => `<h1>${title}</h1><div class="entryContent">${body}
    <p>Hætt er að selja ofan í laugina hálftíma fyrir lokun.</p></div>`;
  const parse = (slug,html) => parseSkeidgnupPool(html,isSource(skeidgnupHoursUrls[slug]),slug);
  const nes = page("Neslaug í Árnesi",cells([["Jól & áramót 2026",""],["23. - 26. desember","Lokað"],
    ["27. desember","10:00-17:00"],["28.- 31. mars 2027","Lokað"]]) +
    paragraphs(["Nýr opnunartími í Neslaug 2027", "1.janúar - 31.mars: Lokað", "1.apríl - 31.maí: Laugardaga 10:00-16:00",
      "1.júní - 31.ágúst: Alla daga 11:00 -18:00", "1.sept -31.okt: Laugardaga 10:00-16:00", "1.nóv -31.des: Lokað"]).replaceAll("</p>", "</p> "));
  const first = parse("neslaug",nes);
  assert.equal(first.exceptions.find(e => e.from === "2026-12-30").unconfirmed,true);
  assert.deepEqual(first.hours[0].week[5],[]);
  assert.deepEqual(first.hours[2].week[5],[{start:600,end:960}]);
  assert.equal(first.hours[2].week[6],null);
  assert.deepEqual(first.hours[5].week[0],[{start:660,end:1050}]);
  assert.throws(() => parse("neslaug",nes.replace("28.- 31. mars","28.- 31. desember")));
  const skeid = page("Skeiðalaug í Brautarholti", paragraphs(["Opnunartímar yfir jól og áramót 2026:",
    "23 Desember: 16:00–22:00","24 Desember: 10:00–14:00","25-26 Desember: Lokað","27 Desember: 10:00–22:00",
    "28–30 Desember: 16:00–22:00","31 Desember: 10:00–14:00","1 Janúar: 16:00–22:00"]).replaceAll("</p>", "</p> ") +
    cells([["Opnunartímar 1. janúar - 31. maí","Kl"],["Alla daga vikunnar","16:00-22:00"]]) +
    cells([["Opnunartímar 1. júní - 31. ágúst",""],["Alla virka daga","16:00-22:00"],["Laugardaga & Sunnudaga","10:00-22:00"]]) +
    cells([["Opnunartímar 1. september - 31. desember",""],["Alla daga vikunnar","16:00-22:00"]]));
  const second = parse("skeidalaug",skeid);
  assert.equal(second.hours[0].week[6][0].start,960);
  assert.equal(second.exceptions.find(e => e.from === "2026-12-31" && e.kind === "entry").intervals[0].end,810);
  assert.throws(() => parse("skeidalaug",skeid.replace("hálftíma","klukkustund")));
  assert.throws(() => parse("skeidalaug",skeid.replace("16:00-22:00","10:00-22:00")));
});

test("Suðurnesjabær updates the 2027 calendar without moving its Christmas dates a year early", () => {
  const holidays = [
    "Páskar 2027 Íþróttamiðstöðvar Suðurnesjabæjar",
    "Skírdagur 25. mars. Opið í Garði 10:00 -16:00. Lokað í Sandgerði",
    "26. mars. Föstudagurinn langi Lokað",
    "Laugardagur 27. mars . Lokað í Garði . Opið í Sandgerði 10:00 - 16:00",
    "28. mars. Páskadagur Lokað",
    "29. mars. Annar í páskum Opið í Garði 10:00 -16:00. Lokað í Sandgerði",
    "22. apríl Sumardagurinn fyrsti Lokað í Garði . Opið í Sandgerði 10:00 - 16:00",
    "1.Maí Lokað",
    "6. maí Uppstigningardagur Opið í Garði 10:00 -16:00. Lokað í Sandgerði",
    "16. maí Hvítasunnudagur Lokað",
    "17. maí Annar í Hvítasunnu mánudagur Lokað í Garði. Opið í Sandgerði 10:00 - 16:00",
    "17.júní Lokað",
    "2. ágúst Frídagur Verslunnarmanna Opið í Garði 13:00 - 20:00. Lokað í Sandgerði",
    "Jólin 2027",
  ];
  for (const pool of sudurnesjabaerVenuesForRefresh()) {
    const gardur = pool.slug === "gardur";
    const source = isSource(pool.url);
    const page = paragraphs([...(gardur ? [
      "Vetraropnunartími er frá 1.sept - 31.maí: Garður Mánudaga- föstudaga 06:00-08:00 og 14:30-21:00 (Þrek og ljós frá 06:00 - 21:00) Laugardaga og sunnudaga 10:00 - 16:00",
      "Sumaropnunartími er frá 1.júní – 22.ágúst Garður",
      "Mánudaga-föstudaga 06:00 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00",
      "( 06:00 - 08:00 og 14:30 -21:00 23.ágúst - 31 ágúst )",
    ] : ["Sandgerði 2027 Mánudaga- föstudaga 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00"]), ...holidays]);
    const parse = text => pool.parse(text,source,pool.slug);
    const updated = parse(page);
    const previous = {
      hours:[{...updated.hours[0],source:{url:pool.url,checkedAt:"2026-12-29T11:00:00Z"},validFrom:"2026-09-01"}],
      exceptions:[{kind:"swim",from:"2026-12-31",to:"2026-12-31",intervals:gardur ? [{start:360,end:660}] : []}],
    };
    assert.equal(pool.owns(previous,source,updated),true);
    assert.deepEqual(updated.exceptions[0],previous.exceptions[0]);
    assert.deepEqual(updated.hours[0].source,previous.hours[0].source);
    assert.equal(updated.hours[0].validTo,"2026-12-31");
    assert.equal(updated.hours[1].week[0].at(-1).end,1260);
    assert.equal(updated.exceptions.find(e=>e.from==="2027-03-25").intervals.length,gardur ? 1 : 0);
    assert.equal(updated.exceptions.find(e=>e.from==="2027-03-27").intervals.length,gardur ? 0 : 1);
    assert.throws(() => parse(page.replace("27. mars","28. mars")));
  }
});

import { parseLahtiPool, lahtiPoolUrl, parseKuopioPool, kuopioPoolUrl, parseTamperePool,
  tamperePoolUrl } from "../scripts/finnish-municipal-pool-hours.mjs";
import { lappeenrantaPools } from "../scripts/lappeenranta-pool-hours.mjs";

test("Finnish municipal archives require every remaining date after Christmas", () => {
  const kivimaa = "fi-kivimaan-uimahalli";
  const page = paragraphs(["Uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen.", "Sisäänpääsyajat",
    "ma-ke klo 6–20", "to-pe klo 13–20", "la-su klo 8–14", "Poikkeusaukioloajat", "31.12. kassa suljetaan klo 16",
    "1.1. suljettu","6.1. suljettu","25.3. kassa suljetaan klo 16","26.3. suljettu",
    "30.4. kassat suljetaan klo 16","1.5. suljettu","6.5. suljettu"]);
  const lahti = text => parseLahtiPool(text,{url:lahtiPoolUrl(kivimaa),checkedAt},kivimaa);
  const a = lahti(page);
  assert.equal(a.hours[0].validFrom,"2026-12-30");
  assert.deepEqual(a.exceptions[0].intervals,[{start:780,end:990}]);
  assert.throws(() => lahti(page.replace("6.1. suljettu","")));
  assert.throws(() => lahti(page.replace("1.5. suljettu","2.5. suljettu")));
  const lippumaki = "fi-lippumaen-uimahalli";
  const notice = paragraphs(["Uimahallin aukioloajat", "MA, KE, PE klo 8–22 (kassa auki klo 8–21)",
    "TI, TO klo 6–22 (kassa auki klo 6–21)", "LA, SU klo 8–21 (kassa auki klo 8–20)",
    "Uintiaika jatkuu 30 min kassan sulkemisen jälkeen.", "Poikkeusaukioloajat:",
    "To 31.12.2026, uudenvuoden aatto: avoinna klo 6.00–14.00. Kassa ja kuntosali palvelee klo 6.00–13.00, uintiaika klo 13.30 asti, hallista poistuttava klo 14.00 mennessä.",
    "Pe 1.1.2027, uudenvuodenpäivä: SULJETTU.",
    "Ke 6.1.2027, loppiainen: Avoinna klo 13.00–21.00. Kassa ja kuntosali palvelee klo 13.00–20.00, uintiaika klo 20.30 asti, hallista poistuttava klo 21.00 mennessä.",
    "Uimahalli suljetaan remontin ajaksi viikolla 3 (18.1.2027 alkaen), ja se avautuu asiakkaille viimeistään 1.7.2027.",
    "Liikuntahalli"]);
  const kuopio = html => parseKuopioPool(html,{url:kuopioPoolUrl(lippumaki),checkedAt},lippumaki);
  const b = kuopio(notice);
  for (const kind of ["swim","entry"]) assert.deepEqual(b.exceptions.find(e => e.from === "2027-01-18" && e.kind === kind).intervals,[]);
  assert.throws(() => kuopio(notice.replace("18.1.2027","19.1.2027")));
  assert.throws(() => kuopio(notice.replace("Liikuntahalli","<p>12.1. suljettu</p>Liikuntahalli")));
});

test("Hervanta January timetable keeps the restricted Monday session and its earlier door cutoff separate", () => {
  const id = "fi-hervannan-uimahalli";
  const week = (mon,sat) => ["Maanantai: " + mon, "Tiistai: 6.00-21.00","Keskiviikko: 6.00-21.00",
    "Torstai: 6.00-21.00","Perjantai: 6.00-21.00","Lauantai: " + sat,"Sunnuntai: 10.00-18.00"];
  const page = paragraphs(["Aukioloajat 10.1. saakka:", ...week("13.00-21.00","10.00-18.00"),
    "Aukioloajat 11.1.–10.5.2027:", ...week("13.00-17.00","12.00-18.00"), "Poikkeusaukioloajat",
    "uudenvuodenaatto 31.12.2026 6.00–18.00","uudenvuodenpäivä 1.1.2027 suljettu","loppiainen 6.1.2027 10.00–18.00",
    "Sisäänpääsy loppuu 1 tunti 15 minuuttia ennen sulkemista, allastiloista poistuttava 30 minuuttia ennen sulkemista.",
    "Naisten uinnit kevätkaudella 11.1.–10.5.2027 maanantaisin klo 18.30–21. Ei vuoroa 1.3.",
    "• ikäraja 17 v • sisäänpääsy klo 18.30 alkaen, ovet suljetaan ja lipunmyynti päättyy klo 19",
    "• uimahallin yleinen vuoro päättyy ma klo 17 (sisäänpääsy päättyy klo 15.45)."]);
  const parse = html => parseTamperePool(html,{url:tamperePoolUrl(id),checkedAt},id);
  const [first,,swim,entry] = parse(page).hours;
  assert.equal(first.validTo,"2027-01-10");
  assert.equal(swim.validFrom,"2027-01-11");
  assert.equal(swim.week[0][1].restricted,true);
  assert.equal(entry.week[0][0].end,945);
  assert.equal(entry.week[0][1].end,1140);
  assert.equal(swim.week[5][0].start,720);
  assert.throws(() => parse(page.replace("ikäraja 17 v","ikäraja 18 v")));
  assert.throws(() => parse(page.replace("1.1.2027","2.1.2027")));
  const januaryPage=page.replace("<p>uudenvuodenaatto 31.12.2026 6.00–18.00</p>","")
    .replace("loppiainen 6.1.2027 10.00–18.00","loppiainen 6.1.2027 10.00–18.00</p><p>uudenvuodenaatto 31.12.2027 6.00–18.00");
  const januarySource={url:tamperePoolUrl(id),checkedAt:"2027-01-02T01:28:00Z"};
  const renewal=html=>parseTamperePool(html,januarySource,id);
  const reopened=renewal(januaryPage);
  assert.equal(reopened.hours[0].validFrom,"2027-01-01");
  assert.deepEqual(reopened.hours.slice(2).map(h=>h.week),[swim.week,entry.week]);
  assert.ok(reopened.exceptions.every(e=>e.from>="2027-01-01"&&e.from<="2027-01-31"));
  assert.deepEqual(reopened.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="entry").intervals,[{start:600,end:1005}]);
  assert.throws(()=>renewal(januaryPage.replace("6.1.2027 10.00–18.00","6.1.2027 10.00–17.00")));
  assert.throws(()=>renewal(januaryPage.replace("1.1.2027 suljettu","2.1.2027 suljettu")));
  assert.throws(()=>parseTamperePool(januaryPage,{...januarySource,checkedAt:"2026-12-31T12:00:00Z"},id));

});

test("Lappeenranta holiday rollover retains the January swimming competition closure", () => {
  const pool = lappeenrantaPools.find(p => p.id === "fi-lappeenrannan-uimahalli");
  const rule = "Lipunmyynti päättyy 45 min ennen uimahallin sulkemisaikaa. Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika 2 tuntia.";
  const shared = `<h1>Uimahallien aukioloajat</h1><h1>Lappeenrannan uimahalli ja kuntosali</h1><p>${rule}</p>`;
  const page = `<h1>Lappeenrannan uimahalli</h1><h3 id="alkaen">10.8.2026 alkaen</h3><ul>
    <li>ma, ke, to klo 6-20</li><li>ti, pe klo 12-20</li><li>la klo 11-19</li><li>su klo 10-18</li></ul><p>${rule}</p>
    <h3 id="poikkeavat-aukioloajat">Poikkeavat aukioloajat</h3><ul><li>31.12. klo 6-16</li>
    <li>1.1. suljettu</li><li>6.1. klo 10-18</li><li>23.1. suljettu, uintikilpailut</li></ul>`;
  const parse = text => pool.parse(text,{url:pool.url,checkedAt},pool.id,shared);
  assert.deepEqual(parse(page).exceptions.find(e => e.from === "2027-01-23" && e.kind === "swim").intervals,[]);
  assert.throws(() => parse(page.replace("23.1.","24.1.")));
});

import { spaAdditions } from "../scripts/fi-spa-additions.mjs";
const spaAdapter = id => spaAdditions.find(p => p.id === "fi-" + id);
const spaDocument = ({url,title},body) =>
  `<title>${title}</title><link rel="canonical" href="${url}"><body>${body}</body>`;
const parseSpa = (pool, body, extra) =>
  pool.parse(spaDocument(pool,body),{url:pool.url,checkedAt},pool.id,extra);

test("Sunborn week 53 respects the verified holiday source and the limits of the printed week", () => {
  const pool = spaAdapter("naantalin-kylpyla");
  const rows = "Kassa ja info: Spa & Wellness Center Ma-To 8-19.45 Pe-La 8-20.45 Su 8-19.45 Saunat ja altaat Pe-la klo 20-22 ikäraja 18 vuotta Ma-To 8-20.45 Pe-La 8-21.45 Su 8-20.45";
  const extra = spaDocument({url:pool.extraUrl,title:"Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel"},rows);
  const parse = () => parseSpa(pool,"28.12.2026-3.1.2027 (vko 53) " + rows,extra);
  const result = parse();
  const proof = {url:pool.url,checkedAt:"2026-12-12T23:35:00.000Z"};
  const prior = {sources:{hours:proof},hours:[{kind:"swim",source:proof}],exceptions:[
    {from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:480,end:1260}]},
    {from:"2027-01-06",to:"2027-01-06",kind:"entry",unconfirmed:true}]};
  assert.ok(pool.ownsPrevious(prior,result,new Date(checkedAt)));
  assert.equal(result.hours[0].validTo,"2027-01-03");
  assert.equal(result.hours[0].week[5][1].restricted,true);
  assert.equal(result.hours[1].week[5][1].end,1245);
  assert.deepEqual(result.exceptions[0].source,proof);
  assert.equal(result.exceptions.at(-1).unconfirmed,true);
  prior.exceptions[0].intervals[0].end = 1230;
  assert.equal(pool.ownsPrevious(prior,parse(),new Date(checkedAt)),false);
  assert.throws(() => parseSpa(pool,"28.12.2026-3.1.2027 (vko 53) " + rows,extra.replace("Pe-La 8-20.45","Pe-La 8-20.00")));
});

test("Tahko Spa follows pool exit rather than hotel hours before and after the January switch", () => {
  const pool = spaAdapter("tahko-spa");
  const body = "Aukioloajat (3.1. asti) (24.12. olemme auki 10-16, allasosasto 10-15) Vastaanotto, keilaus, kuntosali, kahvio, Shop, hohtominigolf. Allasosastolla erilliset aukioloajat. Ma-La Klo 10-22 Su Klo 10-22 Allasosasto Ma-La 12-20 Su 12-20 Huom! Allasosasto tyhjennetään puoli tuntia ennen sulkemista. Saunat pysyvät auki. Tulevat aukioloajat: 4.1. eteenpäin Tahko Spa Hotel Ma-La 10-21 Su 10-20 Allasosaston aukioloajat Ma-La 12-20 Su 10-18 Pidätämme oikeuden muutoksiin aukioloaikoihin liittyen.";
  const result = parseSpa(pool,body);
  assert.equal(result.hours.length,1);
  assert.equal(result.exceptions[0].to,"2027-01-03");
  assert.deepEqual(result.exceptions[0].intervals,[{start:720,end:1170}]);
  assert.deepEqual(result.hours[0].week[6],[{start:600,end:1050}]);
  assert.equal(pool.matches({id:pool.id},{id:pool.id,sources:{hours:{url:pool.url}},hours:[{kind:"entry"}]}),false);
  assert.throws(() => parseSpa(pool,body.replace("puoli tuntia","tunti")));
});

test("Lähde carries a public New Year session past midnight with the adult restriction", () => {
  const pool = spaAdapter("hotelli-lahteen-kylpyla");
  const body = "Kylpylä on avoinna ma-to klo 10-20, pe-la 10-23, su 10-20. Uudenvuoden aatto to 31.12. 10-01, pe 1.1. 10-23 Kylpylävuoro kestää max. 2 tuntia kerrallaan. Kylpylän ikäraja päivittäin klo 18 jälkeen on 18-vuotta. Voit suorittaa maksun kylpylän kassalle saapuessasi. Huom! allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.";
  const result = parseSpa(pool,body);
  assert.equal(result.exceptions[0].intervals[1].end,1440);
  assert.equal(result.exceptions[1].intervals[0].restricted,true);
  assert.equal(result.exceptions[1].intervals[0].end,30);
  assert.equal(result.exceptions[1].intervals[1].start,600);
  assert.throws(() => parseSpa(pool,body.replace("10-01","10-02")));
});

test("Runni only offers the published day-pass sessions from its stated reopening", () => {
  const pool = spaAdapter("runnin-kylpyla");
  const body = "Spa Hotel Runni hiljentyy vuodenvaihteen ajaksi ja avaa ovensa jälleen torstaina 14.1.2027. Altaat ovat hotellivieraiden käytettävissä päivittäin vastaanoton aukioloaikojen mukaisesti. Kylpylä savusauna Nauti aidon suomalaisen savusaunan pehmeistä ja tunnelmallisista löylyistä. Torstai klo 16-22 Perjantai-lauantai klo 14-22 Huomioithan, että yksityistilaisuudet voivat vaikuttaa aukioloaikoihin. Päivälippu 20 € / henkilö, sisältää pääsyn spa-osastolle.";
  const result = parseSpa(pool,body);
  assert.equal(result.exceptions[0].to,"2027-01-13");
  assert.equal(result.exceptions[0].unconfirmed,true);
  assert.equal(result.hours[0].week[0],null);
  assert.equal(result.hours[0].week[3][0].start,960);
  assert.throws(() => parseSpa(pool,body.replace("14.1.2027","21.1.2027")));
});

import { danish42Edition, danish42Pools } from "../scripts/danish-42-pool-hours.mjs";
import { revisedDanishTimetable, winterEditions, winterWaterTime, retainSkaerbaekHoliday } from "../scripts/danish-42-winter-hours.mjs";

test("renewed Danish editions reject a new closure or a wrong destination before updating times", () => {
  for (const id of Object.keys(winterEditions)) {
    const pool = danish42Pools.find(p => p.id === id);
    assert.ok(pool,id);
    const changed = "<title>Svømmehal</title><article>31. december er svømmehallen lukket</article>";
    assert.throws(() => pool.parse(changed,{url:pool.url,checkedAt},id),/edition or visible notice changed/u,id);
    assert.throws(() => pool.parse(changed,{url:pool.url+"?unreviewed",checkedAt},id),/identity changed/u,id);
  }
});

test("Danish water call and sales desk use independent cutoffs, including dated exceptions", () => {
  const section = () => ({
    hours:[{kind:"swim",week:Array.from({length:7},() => [{start:360,end:480},{start:480,end:720}])},
      {kind:"entry",week:Array(7).fill(null)}],
    exceptions:[{kind:"swim",from:"2026-12-31",to:"2026-12-31",intervals:[{start:480,end:720}]},
      {kind:"swim",from:"2027-01-01",to:"2027-01-01",intervals:[]}],
  });
  const herning = winterWaterTime("dk-herning-svoemmehal",section(),null,"der kaldes op af bassinerne 15 min. før lukketid.");
  assert.equal(herning.exceptions[0].intervals[0].end,705);
  assert.deepEqual(herning.exceptions[1].intervals,[]);
  const roedding = winterWaterTime("dk-roedding-centret",section(),null,"der kaldes op af vandet 15 min. før lukketid");
  assert.deepEqual(roedding.hours[0].week[0],[{start:360,end:480},{start:480,end:705}]);
  const thy = section();
  thy.hours[0].week = Array.from({length:7},() => [{start:540,end:960}]);
  winterWaterTime("dk-thyhallens-svoemmecenter",thy,null,
    "billetsalg åbner 10 min. før thy hallens svømmecenter åbner. billetsalg lukker 30 min. før thy hallens svømmecenter lukker.");
  assert.deepEqual(thy.hours[1].week[0],[{start:530,end:930}]);
  assert.deepEqual(thy.exceptions[2].intervals,[{start:470,end:690}]);
  assert.deepEqual(thy.exceptions[3].intervals,[]);
  assert.throws(() => winterWaterTime("dk-herning-svoemmehal",section(),null,"20 min. før lukketid"));
});

test("Vinderup dated swimming supersedes the older weekday timetable for the printed week only", () => {
  const entry = {id:"dk-vinderup-svoemmehal"};
  const text = "onsdag: lukket 30/12 torsdag: lukket 31/12 fredag: lukket 1/1 lørdag: 10.00 - 14.00 2/1 søndag: 10.00 - 14.00 3/1 alle kaldes op af vandet 20 min. før lukketid.";
  const result = revisedDanishTimetable(entry,{checkedAt},text,undefined,"2026-12-30");
  assert.equal(result.hours[0].validTo,"2027-01-03");
  assert.ok(result.hours[0].week.every(day => day === null));
  assert.deepEqual(result.exceptions.slice(0,3).map(e => e.intervals),[[],[],[]]);
  assert.deepEqual(result.exceptions[3].intervals,[{start:600,end:820}]);
  assert.throws(() => revisedDanishTimetable(entry,{checkedAt},text,undefined,"2027-01-04"));
  assert.throws(() => revisedDanishTimetable(entry,{checkedAt},text.replace("20 min.","30 min."),undefined,"2026-12-30"));
});

test("Lystrup holiday hours replace the regular adult and warm pool slots only until 3 January", () => {
  const text = "onsdag d.30 kl. 09:00 - 18.00 torsdag d.31 lukket fredag d.01 lukket lørdag d.02 kl. 09:00 - 18:00 søndag d.03 kl. 09:00 - 18:00";
  const ordinary = {label:"VoksenMotion",kind:"swim",week:Array.from({length:7},() => [{start:480,end:600,restricted:true}])};
  const result = winterWaterTime("dk-lystrup-svoemmehal",{hours:[ordinary],exceptions:[]},{checkedAt},text);
  const section = {...result,holidays:[]};
  assert.deepEqual(hoursFor(section,result.hours[0],"2027-01-02","dk"),[{start:540,end:1080}]);
  assert.equal(hoursFor(section,ordinary,"2027-01-02","dk"),null);
  assert.deepEqual(hoursFor(section,ordinary,"2026-12-31","dk"),[]);
  assert.equal(hoursFor(section,ordinary,"2027-01-04","dk")[0].restricted,true);
});

test("the Danish holiday chart cannot restamp or repeatedly shorten a later ordinary week", () => {
  const pool = danish42Pools.find(p => p.id === "dk-vinderup-svoemmehal");
  const source = {url:pool.url,checkedAt:"2026-12-22T06:15:09.825Z"};
  const week = [[1020,1200],[480,570],[1080,1200],[390,480],[900,1080],[630,780],[600,840]]
    .map(([start,end]) => [{start,end}]);
  const prior = {validFrom:"2026-12-11",validTo:"2027-02-28",notes:[],source};
  const ticket = {kind:"entry",label:"Billetsalg – sidste adgang ikke oplyst",week:Array(7).fill(null),...prior};
  const section = {hours:[{kind:"swim",label:"Offentlig svømning",week,...prior},ticket],exceptions:[]};
  const incoming = {hours:[{validTo:"2027-01-03",source:{url:pool.url,checkedAt}},
    {...ticket,validTo:"2027-01-03",source:{url:pool.url,checkedAt}}],exceptions:[]};
  const x = pool.retainRegular(section,incoming);
  assert.equal(x.hours[2].source.checkedAt,source.checkedAt);
  assert.equal(x.hours[2].validFrom,"2027-01-04");
  assert.equal(x.hours[2].week[0][0].end,1180);
  assert.match(x.hours[2].notes[0],/22\. december 2026/u);
  assert.deepEqual(pool.retainRegular(x,incoming),x);
  assert.equal(pool.retainRegular({hours:[],exceptions:[]},incoming).hours.length,2);
  section.hours[0].week[0][0].end = 1230;
  assert.throws(() => pool.retainRegular(section,incoming),/differ/u);
});

import { poolAccessSummary, statusTimetables } from "../src/status-timetable.ts";
import { oppkokRoute } from "../scripts/oppkok-sauna-hours.mjs";
const saunaFixture = shared => {
  const town = shared ? "Drammen" : "Rauma", place = shared ? town : "Åndalsnes";
  const path = "/badstuer/" + (shared ? "drammen" : "andalsnes");
  const url = "https://www.oppkokbadstue.no" + path;
  const id = "no-oppkok-" + path.split("/").at(-1);
  const name = "OPPKOK " + place;
  const section = {id,name,website:url,spaSource:url,environment:"indoor",reservationOnly:true,booking:[{url}],
    sources:{hours:{url,checkedAt:""}},hours:[],exceptions:[],holidays:[],notices:[]};
  const facility = {id,name,municipalityCode:shared ? "3301" : "1539",sections:[section]};
  const directory = `<title>OPPKOK Badstue — Fjordbadstuer langs norskekysten</title><main>
    <section id="badstuer"><p>Book privat for din gruppe eller bli med på fellesbadstue – åpent hver dag fra 06.00 til 23.00.</p>
    <article><span>${shared ? "Privat & felles" : "Privat"}</span><h3><a href="${path}">${place}</a></h3>
      <span>${town}</span><span>06.00 – 23.00</span>
      ${shared ? '<a href="https://minside.periode.no/booking/a">Fellesbadstue</a>' : ""}
      <a href="https://minside.periode.no/booking/b">${shared ? "Privat booking" : "Book her"}</a>
    </article></section></main>`;
  const offer = shared ? "Privat booking for kr 600,-, eller fellesbadstue for opp til 6 personer" :
    "Kun privat booking: du/din gruppe har badstua alene";
  const booking = `<title>${place} — OPPKOK Badstue</title><main>
    <div><p>Region · ${town}</p><h1>Book tid i ${place} her</h1>
    <ul><li>Økten varer i 90 minutter</li><li>Åpen fra 06.00 – 23.00</li><li>${offer}</li></ul></div>
    <p>Åpningstid</p><p>06.00 – 23.00</p>
    ${shared ? '<div aria-label="Velg fellesbadstue eller privat booking"><button>Fellesbadstue</button><button>Privat booking</button></div>' : ""}
    <p>07:30–09:00</p></main>`;
  return {facility,section,source:{url,checkedAt},directory,booking};
};

test("OPPKOK distinguishes exclusive hire from shared sauna without advertising live inventory", () => {
  const now = new Date(checkedAt);
  for (const shared of [true,false]) {
    const {facility,section,source,directory,booking} = saunaFixture(shared);
    const route = oppkokRoute(facility,section,now);
    assert.ok(route);
    const parse = (page,index = directory) => route.parse(page,source,facility.id,index);
    const result = parse(booking);
    section.hours = result.hours;
    section.exceptions = result.exceptions;
    section.sources = {hours:source,hoursSupplement:result.hoursSupplement};
    route.applyAccess(section);
    assert.equal(poolAccessSummary(facility,[section],now,true)?.kind,shared ? "bookingRequired" : "privateHire");
    assert.equal(availability(facility,now,true).kind,"unconfirmed");
    assert.deepEqual(plannedSwimWindows(section,section.hours[0],now,{date:"2026-12-30",minute:600}),[]);
    assert.deepEqual(statusTimetables(facility,[section],now,true),[]);
    assert.deepEqual(section.hours[0].week[0],[{start:360,end:1380,restricted:true}]);
    assert.ok(oppkokRoute(facility,section,now));
    assert.deepEqual(parse(booking.replace("07:30–09:00","Ingen ledige tider denne dagen")),result);
    assert.throws(() => parse(booking.replace("07:30–09:00","22:30–24:00")));
    assert.throws(() => parse(booking.replace("90 minutter","60 minutter")));
    assert.throws(() => parse(booking,directory.replace("hver dag","på mandager")));
    assert.throws(() => parse(booking,directory.replace("<span>Privat","<span>Felles")));
    assert.throws(() => parse(booking + "<aside>Midlertidig stengt</aside>"));
    section.nonPublicAccess = "schoolClubOnly";
    assert.equal(oppkokRoute(facility,section,now),undefined);
  }
});

test("Norwegian first programmes start from exact blank venues and keep unverified holidays unknown", () => {
  for (const { id } of norwegianFirstProgrammes) {
    // The municipal Friskus event has a dedicated structural fixture in
    // norway-dec31-nesodden-venue.test.mjs. A generic article must fail;
    // still require exact blank-record route registration here. Voss uses its own
    // two-table rolling holiday fixture in norway-dec31-vossabadet-venue.test.mjs;
    // Bømlo requires exact reviewed image bytes (dedicated posterior and visibility tests).
    if (id === "no-nesodden-folkebad" || id === "no-vossabadet" || id === "no-bomlo-symjehall") {
      const spec = norwegianFirstProgrammes.find(row => row.id === id);
      const section = { id, name: spec.name, website: spec.website ?? spec.url, environment: "indoor", address: spec.address,
        location: spec.location, hours: [], exceptions: [], holidays: [], sources: { hours: { url: spec.website ?? spec.url, checkedAt: "" } } };
      const f = { id, name: spec.name, municipalityCode: spec.code, operator: spec.operator, sections: [section] };
      const route = nordicRoute("no",f,new Date(checkedAt));
      assert.equal(route.norwegian.id,id);
      const plan=[];planNordicSections(route,f,(...item)=>plan.push(item));
      assert.ok(plan.some(([key,field])=>key===id&&field==="hours"));
      assert.throws(()=>route.norwegian.parse(winterFixture,{url:spec.url,checkedAt},id),
        spec.voss ? /rolling holiday table needs review/u : spec.posters ? /winter opening hours|timetable images/u : /identity or visibility changed/u);
      continue;
    }
    const { spec, pool, result, parse, source } = norwayWinterSample(id);
    const website = spec.website ?? spec.url;
    const section = {
      id, name: spec.name, website, environment: spec.environment ?? "indoor", address: spec.address, location: spec.location,
      hours: [], exceptions: [], holidays: [], sources: { hours: { url: website, checkedAt: "" } },
      ...(spec.publicBooking ? { reservationOnly: true, nonPublicAccess: "bookingRequired", booking: [{ url: spec.publicBooking }] } : {}),
    };
    const f = { id, name: spec.name, municipalityCode: spec.code, operator: spec.operator, sections: [section] };
    const route = nordicRoute("no", f, new Date(checkedAt));
    assert.equal(route.norwegian.id, id);
    const plan = [];
    planNordicSections(route, f, (...item) => plan.push(item));
    assert.ok(plan.some(([key, field, , url]) => key === id && field === "hours" && url === spec.url));
    assert.ok(pool.matches(f, { ...section, ...result, sources: { hours: source } }), id);
    assert.equal(pool.matches(f, { ...section, reservationOnly: !spec.publicBooking }), false, id);
    if (spec.publicBooking) assert.equal(pool.matches(f, { ...section, booking: undefined }), false, id);
    assert.equal(pool.matches(f, { ...section, website: "https://different.example" }), false, id);
    assert.equal(pool.matches(f, { ...section, exceptions: [{ from: "2027-01-03", to: "2027-01-03", intervals: [] }] }), false, id);
    assert.equal(pool.matches(f, { ...section, environment: "outdoor" }), false, id);
    if (spec.address) assert.equal(pool.matches(f, { ...section, address: "Bjugn" }), false, id);
    if (spec.operator) assert.equal(pool.matches({ ...f, operator: "Another operator" }, section), false, id);
    if (spec.location) assert.equal(pool.matches(f, { ...section, location: [60, 10] }), false, id);
    assert.throws(() => parse(winterFixture + "<p>Stengt for vedlikehold</p>"), /review/u);
    assert.throws(() => parse(winterFixture, supplement, (spec.through ?? "2027-01-31") + "T23:59:59Z"), /review/u);
    if (spec.extraUrl) {
      assert.throws(() => parse(winterFixture, ""), /review/u);
      assert.throws(() => parse(winterFixture, supplement + "<p>Endret skolerute</p>"), /review/u);
      assert.equal(result.hoursSupplement.url, spec.extraUrl);
    }
    assert.ok(result.hours.every(group => group.week.length === 7));
    for (const group of result.hours.filter(g => g.kind === "swim")) {
      assert.equal(group.facilityOnly, spec.waterHours ? undefined : true, id);
    }
  }
});

test("Norwegian first programmes respect ticket deadlines, adults, lane use and pool exits", () => {
  const { hours: bybadet, result: by } = norwayWinterSample("no-bybadet");
  assert.deepEqual(bybadet("2026-12-31"), [{ start: 540, end: 750 }]);
  assert.equal(bybadet("2026-12-31", "entry"), null);
  assert.equal(bybadet("2027-01-02", "entry")[0].end, 1005);
  assert.equal(bybadet("2027-01-04", "entry")[0].end, 1185);
  assert.equal(bybadet("2027-01-04")[0].end, 1230);
  assert.match(by.hours[0].notes.join(" "), /tre baner.+16.45–19.45.+To baner/u);
  const { hours: forde } = norwayWinterSample("no-fordehuset-svommehall");
  assert.equal(forde("2027-01-06")[0].restricted, true);
  assert.equal(forde("2027-01-06")[1].restricted, undefined);
  assert.equal(forde("2027-01-06")[2].restricted, true);
  assert.equal(forde("2027-01-03")[0].start, 840);
  const { hours: stord } = norwayWinterSample("no-stord-svommehall");
  assert.equal(stord("2027-01-02"), null);
  assert.equal(stord("2027-01-07")[0].start, 600);
  assert.equal(stord("2027-01-07")[1].start, 1020);
  const { hours: anker, result } = norwayWinterSample("no-ankerskogen-svommehall-og-idrettspark");
  assert.equal(anker("2026-12-30")[0].end, 990);
  assert.equal(anker("2027-01-02"), null);
  assert.match(result.visitNoteReplacement.after, /4\. januar 2027/u);
  assert.equal(norwayWinterSample("no-elverum-svommehall").hours("2027-01-05")[0].end, 480);
  assert.equal(norwayWinterSample("no-beitostolen-helsesportsenter").hours("2027-01-06")[0].start, 1080);
  assert.equal(norwayWinterSample("no-nannestad-svommehall").hours("2026-12-31")[0].start, 510);
  assert.equal(norwayWinterSample("no-orland-svommehall").hours("2027-01-01"), null);
  assert.equal(norwayWinterSample("no-orland-svommehall").hours("2027-01-06")[1].restricted, true);
  const { hours: tonsberg } = norwayWinterSample("no-tonsberg-svommehall");
  assert.equal(tonsberg("2027-01-02")[0].restricted, true);
  assert.equal(tonsberg("2027-01-02", "entry")[0].start, 660);
  assert.equal(tonsberg("2027-01-06")[1].restricted, true);
  assert.equal(tonsberg("2027-01-06", "entry")[0].end, 480);
  assert.equal(tonsberg("2027-01-06", "entry")[1].end, 1200);
  const { hours: toten } = norwayWinterSample("no-totenbadet");
  assert.equal(toten("2027-01-04")[0].restricted, true);
  assert.equal(toten("2027-01-04")[1].restricted, undefined);
  assert.deepEqual(toten("2026-12-30"), [{ start: 660, end: 1140 }]);
});

test("Only linked municipal answers supply hours, and Skien requires consistent rolling indicators", () => {
  const panel = municipalPanel("Åpningstider", 1);
  const review = html => norwegianScheduleDocument(winterFixture + html, { panels: ["Åpningstider"] }).digest;
  assert.notEqual(review(panel), review(panel.replace("13–19", "Stengt")));
  assert.throws(() => review(panel.replace('aria-controls="faq_abc_svar_1"', 'aria-controls="faq_abc_svar_2"')), /panel/u);
  assert.throws(() => review(panel + panel), /panel/u);
  assert.throws(() => review(panel.replace("Åpningstider", "Privat utleie")), /panel/u);
  const widget = html => norwegianScheduleDocument(winterFixture + html, { skien: true }).digest;
  const tomorrow = skienSelectors.replaceAll("2026-12-30", "2026-12-31").replaceAll("10:00-21:00", "Stengt");
  assert.equal(widget(skienSelectors), widget(tomorrow));
  assert.throws(() => widget(tomorrow.replace("Stengt", "10:00-21:00")), /review/u);
  assert.throws(() => widget(skienSelectors.replace("2026-12-30", "2027-01-03")), /review/u);
  assert.throws(() => widget(skienSelectors.replace("Bad", "Spa")), /review/u);
  assert.notEqual(widget(skienSelectors), widget(skienSelectors + "<p>Stengt 30. desember</p>"));
});

test("Norwegian school closures use municipality-specific dates and separate restricted sessions", () => {
  const sample = (id, day, kind) => norwayWinterSample("no-" + id).hours(day, kind);
  assert.deepEqual(sample("skien-fritidspark", "2027-01-01"), [{ start: 720, end: 1050 }]);
  assert.deepEqual(sample("barentsbadet", "2026-12-30"), [{ start: 780, end: 1140 }]);
  assert.equal(sample("barentsbadet", "2027-01-02"), null);
  assert.equal(sample("ardalshallen", "2026-12-30")[1].restricted, true);
  assert.deepEqual(sample("ardalshallen", "2027-01-02"), []);
  assert.equal(sample("asnes-svommehall", "2027-01-02"), null);
  assert.equal(sample("asnes-svommehall", "2027-01-05")[0].start, 1080);
  assert.equal(sample("smia-svommehall", "2027-01-10")[0].start, 720);
  assert.equal(sample("sola-strand-spa", "2027-01-04")[0].restricted, true);
  assert.equal(sample("sor-aurdal-folkebad", "2027-01-05", "entry"), null);
  assert.equal(sample("sor-aurdal-folkebad", "2027-01-05")[1].start, 1140);
  assert.deepEqual(sample("sor-odal-svommehall", "2027-01-05"), []);
  assert.equal(sample("sor-odal-svommehall", "2027-01-06")[0].start, 1020);
  assert.deepEqual(sample("sortlandshallen-svommehall", "2027-01-01"), []);
  assert.equal(sample("sortlandshallen-svommehall", "2027-01-09"), null);
  assert.equal(sample("eid-svommehall", "2027-01-05")[1].restricted, true);
  assert.equal(sample("stryn-symjehall", "2027-01-02"), null);
  assert.match(sample("sykkylven-svommehall", "2027-01-05")[1].note, /Damebading/u);
  assert.match(sample("sykkylven-svommehall", "2027-01-08")[1].note, /Herrebading/u);
  assert.deepEqual(sample("sivdammen-helsebasseng", "2027-01-03"), []);
  assert.equal(sample("sivdammen-helsebasseng", "2027-01-04")[0].restricted, true);
  assert.equal(sample("sivdammen-helsebasseng", "2027-01-06", "entry"), null);
  assert.equal(sample("tynset-svommehall", "2027-01-05")[0].end, 1260);
  assert.equal(sample("grevlingen-svommehall", "2027-01-02"), null);
});

import { reviewedYearEnd, yearEndPool } from "../scripts/denmark-year-end-hours.mjs";

test("Danish public winter reviews preserve prior regular proof and require unchanged supplementary evidence", async () => {
  for (const spec of reviewedYearEnd) {
    const { id, website, name, code } = spec;
    const url = spec.replacementUrl ?? "https://pool.example/" + id;
    const source = { url, checkedAt: spec.reviewedAt ?? checkedAt }, old = { url, checkedAt: "2026-12-15T10:00:00Z" };
    const previous = stamp => ({
      hours: [{ label: "Offentlig svømning", kind: "swim", facilityOnly: true, source: stamp,
        week: Array.from({ length: 7 }, () => [{ start: 540, end: 840 }]), notes: [] }],
      exceptions: [],
    });
    const section = {
      id, name, website, environment: "indoor", holidays: [], ...previous(old), sources: { hours: old },
      pools: ["25 m bassin", "Babybassin", "Multibassin", "Varmtvandsbassin"].map(name => ({ name })),
    };
    if (spec.destination) section.address = spec.destination[4];
    const facility = { id, name, municipalityCode: code, ...(spec.destination && { operator: spec.destination[1] }), sections: [section] };
    const wrapper = yearEndPool({ id, url }, previous, async (_, poster) => {
      assert.ok(spec.posters.includes(poster));
    }, { ...spec, proof: winterDocument(winterFixture).digest, extraProof: winterDocument(supplement).digest });
    const context = {
      facility, section, source, html: winterFixture,
      fetchImpl: async () => new Response(supplement, { headers: { "content-type": "text/html" } }),
    };
    const receipt = await wrapper.extra(context);
    const parse = html => wrapper.parse(html, source, id, receipt);
    const next = wrapper.retainRegular(section, parse(winterFixture));
    assert.throws(() => parse(winterFixture + "<p>Lukket i dag</p>"), /review/u);
    assert.throws(() => wrapper.parse(winterFixture, source, id, undefined), /review/u);
    assert.throws(() => wrapper.parse(winterFixture, { url, checkedAt: "2027-01-31T23:00:00Z" }, id, receipt), /review/u);
    await assert.rejects(wrapper.extra({ ...context, facility: { ...facility, name: "Other pool" } }), /destination/u);
    if (spec.extraUrl) await assert.rejects(wrapper.extra({
      ...context, fetchImpl: async () => new Response(supplement + "<p>Anden åbningstid</p>"),
    }), /review/u);
    if (spec.last) {
      assert.equal(next.hours[0].validTo, spec.last);
      assert.deepEqual(next.hours[1].source, old);
      assert.match(next.hours[1].notes.join(" "), /15\. december 2026/u);
      const refreshed = { ...section, ...next, sources: { hours: source, hoursSupplement: next.hoursSupplement } };
      assert.deepEqual(wrapper.retainRegular(refreshed, parse(winterFixture)), next);
    }
    const manual = { ...section, exceptions: [{ from: "2027-01-09", to: "2027-01-09", intervals: [] }] };
    assert.throws(() => wrapper.retainRegular(manual, parse(winterFixture)), /independent/u);
  }
});

test("Danish holiday updates separate last tickets, restricted sessions and the new Skanderborg pool key", () => {
  const source = { url: "https://pool.example/", checkedAt };
  const lookup = (key, previous = { hours: [], exceptions: [] }) =>
    reviewedYearEnd.find(spec => spec.id.startsWith("dk-" + key)).schedule(previous, source);
  const aabenraa = lookup("arena-aabenraa", { hours: [{ notes: [] }], exceptions: [
    { kind: "swim", intervals: [{ start: 480, end: 715 }] }, { kind: "entry", label: "Billetsalg", unconfirmed: true },
  ] });
  assert.deepEqual(aabenraa.exceptions[1].intervals, [{ start: 480, end: 690 }]);
  assert.equal(lookup("oestervraa").exceptions.find(e => e.from === "2026-12-30").intervals[0].restricted, true);
  assert.equal(lookup("ringkoebing").exceptions.at(-1).intervals[1].end, 1020);
  assert.equal(lookup("nyborg").exceptions[0].intervals[0].restricted, true);
  assert.equal(lookup("nyborg").exceptions[0].intervals[1].end, 930);
  assert.equal(lookup("nord-als").exceptions.at(-1).to, "2027-01-03");
  const hjallerup = lookup("hjallerup", { hours: [], exceptions: [{ from: "2027-01-02" }] });
  assert.equal(hjallerup.exceptions[0].intervals[0].restricted, true);
  const svendborg = lookup("svendborg");
  assert.deepEqual(svendborg.hours.map(h => hoursFor(svendborg, h, "2026-12-30", "dk")[0].start), [360, 480]);
  const skanderborg = lookup("skanderborg", { hours: [], exceptions: [
    { label: "Offentligt åbent i julen", from: "2026-12-29", intervals: [] },
  ] });
  assert.deepEqual(skanderborg.exceptions[0].intervals, [{ start: 600, end: 1020 }]);
  const [, main, baby, multi, warm] = skanderborg.hours;
  assert.equal(main.validFrom, "2027-01-04");
  assert.equal(main.week[4][1].end, 900);
  assert.match(main.week[2][1].note, /banesvømning/u);
  assert.equal(baby.poolName, "Babybassin");
  assert.equal(baby.week[2][1].note, undefined);
  assert.equal(multi.week[0][1].end, 1305);
  assert.deepEqual(warm.week[3][1], { start: 840, end: 900 });
});

test("Ebeltoft uses the pool page, and Ringsted, Sakskøbing and Frederiksværk expose their actual holiday gates", () => {
  const source = { checkedAt, url: "https://pool.example/" };
  const lookup = (prefix, hours = [], exceptions = []) =>
    reviewedYearEnd.find(spec => spec.id.startsWith("dk-" + prefix)).schedule({ hours, exceptions }, source);
  const old = [{ kind: "swim", label: "Offentlig svømning", notes: [] }, { kind: "entry", label: "Billetsalg", notes: [] }];
  const ebeltoft = lookup("ebeltoft");
  assert.equal(ebeltoft.hours[0].week[0][1].restricted, true);
  assert.deepEqual(ebeltoft.hours[0].week[1], []);
  assert.deepEqual(ebeltoft.hours[0].week[4], [{ start: 360, end: 660 }]);
  assert.deepEqual(hoursFor(ebeltoft, ebeltoft.hours[0], "2026-12-30", "dk"), [{ start: 600, end: 900 }]);
  const ringsted = lookup("ringsted", old, old.map(({ kind, label }) => ({ kind, label, from: "2026-12-30" })));
  assert.equal(ringsted.exceptions[0].intervals[0].end, 1060);
  assert.equal(ringsted.exceptions[1].intervals[0].end, 1020);
  assert.equal(ringsted.hours[2].week[2][0].restricted, true);
  assert.equal(ringsted.hours[2].week[2][0].end, 465);
  assert.deepEqual(lookup("sakskoebing", old).exceptions[0].intervals, []);
  const frederiksvaerk = lookup("frederiksvaerk", old);
  assert.equal(hoursFor(frederiksvaerk, frederiksvaerk.hours[0], "2026-12-30", "dk")[0].end, 930);
  assert.equal(hoursFor(frederiksvaerk, frederiksvaerk.hours[1], "2026-12-30", "dk")[0].end, 900);
  assert.match(frederiksvaerk.hours[0].notes.join(" "), /bane 6/u);
  assert.match(lookup("spektrum-odder", old).hours[0].notes.join(" "), /Vandrutsjebanen/u);
});

import { admissionVisible } from "../src/model.ts";
import { norwegianAuditPool, norwegianAuditRenewals } from "../scripts/norwegian-audit-renewals.mjs";
import { norwayAuditPools, norwayAuditProgramme } from "../scripts/norway-audit-winter-hours.mjs";

function norwegianRenewal(id, html = winterFixture) {
  const renewal = norwegianAuditRenewals.find(spec => spec.id === id);
  const old = norwayAuditPools.find(spec => spec.id === id);
  const source = { url: old.url(id), checkedAt };
  const supplemental = "<title>Municipal school year</title><p>21. desember – 1. januar</p>";
  const pool = norwegianAuditPool({ ...renewal, proof: winterDocument(html).digest,
    extraProof: winterDocument(supplemental).digest }, new Date(checkedAt));
  const parsed = pool.parse(html, source, id, supplemental);
  assert.throws(() => pool.parse(html + "<p>Stengt</p>", source, id, supplemental), /review/u);
  assert.throws(() => pool.parse(html, { ...source, url: "https://example.org/" }, id, supplemental), /review/u);
  assert.throws(() => pool.parse(html, { ...source, checkedAt: "2027-01-31T23:00:00Z" }, id, supplemental), /review/u);
  if (renewal.extraUrl) assert.throws(() => pool.parse(html, source, id, supplemental + "stengt"), /review/u);
  const section = { ...parsed, holidays: [], sources: { hours: source } };
  const rows = (date, index = 0) => hoursFor(section, section.hours[index], date, "no");
  return { rows, pool, source, parsed, old };
}

test("Norwegian renewed calendars separate family sessions, last tickets and the holiday water deadline", () => {
  const today = "2026-12-30", eve = "2026-12-31", saturday = "2027-01-02";
  const { rows } = norwegianRenewal("no-ueneshallen");
  assert.equal(rows(today)[0].note, "Voksne");
  assert.equal(rows(saturday)[0].restricted, true);
  assert.deepEqual(rows(eve), []);
  const tropicana = norwegianRenewal("no-tropicana-badeland");
  assert.deepEqual(tropicana.rows("2027-01-01"), [{ start: 600, end: 1110 }]);
  assert.deepEqual(tropicana.rows("2027-01-01", 1), [{ start: 600, end: 1080 }]);
  assert.equal(tropicana.rows("2027-01-04"), null);
  const remmen = norwegianRenewal("no-remmen-svommehall");
  assert.equal(remmen.rows(today)[0].end, 1240);
  assert.equal(remmen.rows(today, 1)[0].end, 1200);
  assert.deepEqual(remmen.rows(saturday), []);
  assert.deepEqual(remmen.rows(saturday, 1), []);
  assert.deepEqual(norwegianRenewal("no-hardangerbadet").rows(today), [{ start: 660, end: 1050 }]);
  const lier = norwegianRenewal("no-lier-svommehall");
  assert.deepEqual(lier.rows(today), []);
  assert.equal(lier.rows(saturday), null);
  assert.deepEqual(lier.rows("2027-01-04"), [{ start: 1020, end: 1260 }]);
  const jorekstad = norwegianRenewal("no-jorekstad-fritidsbad");
  assert.equal(jorekstad.rows(saturday)[0].end, 1080);
  assert.equal(jorekstad.rows("2027-01-05")[0].start, 780);
  assert.equal(jorekstad.rows("2027-01-12")[0].start, 360);
  assert.deepEqual(norwegianRenewal("no-sorlandsbadet").rows("2027-01-04"),
    [{ start: 360, end: 450 }, { start: 600, end: 1170 }]);
  assert.deepEqual(norwegianRenewal("no-gullbringbadet").rows(today), [{ start: 780, end: 1050 }]);
});

test("Øyatun accepts only reordering the five related links and preserves separate 45 minute sessions", () => {
  const links = [
    "/prisregulativ-2026/kultur-og-fritid/symjehall",
    "/prisregulativ-2026/helse-og-omsorg/varmebasseng",
    "/prisregulativ/kultur-og-fritid/symjehall",
    "/prisregulativ/helse-og-omsorg/varmebasseng",
    "/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/varmebasseng",
  ];
  const render = items => winterFixture + '<ul class="normal">' + items.map(href =>
    '<li><a href="' + href + '">' + href.split("/").at(-1) + "</a></li>").join("") + "</ul>";
  const id = "no-oyatun-svommehall";
  const { rows, pool, source, parsed } = norwegianRenewal(id, render(links));
  assert.deepEqual(pool.parse(render(links.toReversed()), source, id), parsed);
  assert.throws(() => pool.parse(render(links.slice(1)), source, id), /links changed/u);
  assert.deepEqual(rows("2026-12-30").map(slot => [slot.end - slot.start, !!slot.restricted]),
    [[45, true], [45, true], [45, false], [45, true]]);
  assert.equal(rows("2027-01-03"), null);
});

test("Røabadet changes from member-only swimming to two-hour walk-in admission with all price bands", () => {
  const values = [
    ["Når", "Barn 0 – 12 år", "Voksen", "Familie 2 voksne + 2 barn", "Honnør/Student"],
    ["Hverdager før 16 uten Velvære", 100, 140, 384, 125],
    ["Hverdager før 16 med Velvære", 150, 190, 584, 175],
    ["Hverdager etter 16 uten Velvære", 130, 200, 528, 150],
    ["Hverdager etter 16 med Velvære", 230, 300, 928, 250],
    ["Helg uten Velvære", 140, 215, 568, 175],
    ["Helg med Velvære", 240, 315, 968, 275],
  ];
  const html = '<title>Røabadet</title><p>Drop-in</p><table id="tablepress-1" class="tablepress-id-1">' +
    values.map(row => "<tr><td>" + row.join("</td><td>") + "</td></tr>").join("") + "</table>";
  const id = "no-roa-bad", name = "Røabadet", now = new Date(checkedAt);
  const { rows, pool, source, parsed, old } = norwegianRenewal(id, html);
  assert.throws(() => norwegianRenewal(id, html.replace(">215<", ">gratis<")), /ticket table/u);
  assert.throws(() => norwegianRenewal(id, html.replace("Voksen", "Voksen, årskort")), /ticket categories/u);
  const earlier = { url: source.url, checkedAt: "2026-12-16T10:45:09.791Z" };
  const section = {
    id, name, website: source.url, environment: "indoor", address: "Tore Hals Mejdells vei 18, 0751 Oslo, Norge",
    memberSwimming: true, holidays: [], sources: { hours: earlier, visit: earlier },
    ...norwayAuditProgramme(old.schedule(), earlier, name, old.from, old.through),
    visit: {
      notes: ["Ordinær adgang krever medlemskap. Se hvilke abonnement som gir tilgang til badeland.",
        "Ingen drop-in eller ordinært billettsalg. Barnebassenget er 20–50 cm dypt. Virvelbassenget er 1,5 m dypt."],
      links: [{ title: "Medlemskap og adgang", url: source.url }],
    },
  };
  const facility = { id, name, municipalityCode: "0301", sections: [section] };
  assert.equal(pool.matches(facility, section), true);
  assert.equal(pool.matches(facility, { ...section, visit: { notes: ["Independent note"] } }), false);
  assert.equal(pool.matches(facility, { ...section, exceptions: [] }), false);
  assert.equal(pool.matches(facility, { ...section, memberSwimming: undefined }), false);
  assert.equal(pool.matches(facility, { ...section, admission: [{ prices: ["Independent rate"] }] }), false);
  assert.equal(poolAccessSummary(facility, [section], now, true)?.kind, "memberSwimming");
  Object.assign(section, { hours: parsed.hours, exceptions: parsed.exceptions, sources: { ...section.sources, hours: source } });
  pool.applyAccess(section, parsed);
  assert.equal(section.memberSwimming, undefined);
  assert.equal(pool.matches(facility, section), true);
  assert.doesNotMatch(section.visit.notes.join(" "), /Ingen drop-in|krever medlemskap/u);
  assert.match(section.visit.notes.join(" "), /to timer/u);
  assert.notEqual(poolAccessSummary(facility, [section], now, true)?.kind, "memberSwimming");
  assert.equal(rows("2026-12-30")[0].restricted, true);
  assert.deepEqual(rows("2026-12-31")[1], { start: 480, end: 720 });
  assert.deepEqual(rows("2027-01-01"), []);
  assert.equal(section.admission[0].prices.length, 6);
  assert.equal(section.admission[0].prices[4], "Helg uten Velvære · 140 / 215 / 568 / 175 kr");
  assert.equal(admissionVisible(section.admission[0], now), true);
  assert.equal(admissionVisible(section.admission[0], new Date(+now + 86_400_001)), false);
  section.admission[0].prices[4] = "Helg uten Velvære · 140 / 225 / 568 / 175 kr";
  assert.equal(pool.matches(facility, section), false);
});

import { algardWinter } from "../scripts/norwegian-winter-hours.mjs";

test("Ålgård verifies the replacement spring closure without inventing a reopening or Oltedal hours", () => {
  const spec = algardWinter, now = new Date(checkedAt);
  const old = { ...spec.previousClosure };
  const section = {
    id: spec.id, name: spec.name, website: spec.website, address: spec.address, environment: "indoor",
    hours: [], holidays: [], exceptions: [], closure: old,
    sources: { hours: { url: spec.website, checkedAt: "" }, status: { url: old.url, checkedAt: "2026-12-29T08:00:00Z" } },
  };
  const facility = { id: spec.id, name: spec.name, sections: [section], municipalityCode: spec.code };
  const source = { url: spec.url, checkedAt };
  const pool = winterNorwegianPool({ ...spec, proof: winterDocument(winterFixture).digest }, now);
  assert.equal(pool.matches(facility, section), true);
  assert.equal(pool.matches(facility, { ...section, closure: { ...old, to: "2027-02-01" } }), false);
  assert.equal(pool.matches(facility, { ...section, id: "no-oltedal-svommehall" }), false);
  assert.throws(() => pool.parse(winterFixture + "<p>Åpner</p>", source, spec.id), /review/u);
  assert.throws(() => pool.parse(winterFixture, { ...source, url: old.url }, spec.id), /review/u);
  assert.throws(() => pool.parse(winterFixture, { ...source, checkedAt: "2027-04-30T22:00:00Z" }, spec.id), /review/u);
  section.closure = pool.parse(winterFixture, source, spec.id).closure;
  section.sources.status = source;
  assert.equal(pool.matches(facility, section), true);
  assert.equal(section.closure.to, undefined);
  assert.match(section.closure.text, /våren 2027/u);
  assert.equal(availability(facility, now, true, [section], { date: "2027-01-03", minute: 660 }).kind, "closed");
});

import { finnishYearEndEditions, finnishYearEndPool } from "../scripts/finnish-year-end-hours.mjs";

function yearEndFinland(key) {
  const spec = finnishYearEndEditions.find(row => row.id.startsWith("fi-" + key));
  const other = "<title>Poikkeavat ajat</title><p>1.1.2027 suljettu</p>";
  const source = { url: spec.url, checkedAt: spec.from ? spec.from + "T12:00:00Z" : checkedAt };
  const entry = finnishYearEndPool({ ...spec, proof: winterDocument(winterFixture).digest,
    extraProof: winterDocument(other).digest });
  const result = entry.parse(winterFixture, source, spec.id, other);
  const rows = (date, kind = "swim") => hoursFor(result, result.hours.find(group => group.kind === kind), date, "fi");
  return { spec, entry, result, rows, other, source };
}

test("Seinäjoki current exact main and visitor instructions must remain a matched pair",()=>{
  const spec=finnishYearEndEditions.find(r=>r.id==="fi-seinajoen-uimahalli");
  const main2=winterFixture+"<p>New reviewed article edition</p>";
  const extra1="<title>Public visitor rules</title><p>Verified previous rules</p>";
  const extra2=extra1+"<p>New reviewed rules edition</p>";
  const pool=finnishYearEndPool({...spec,proof:winterDocument(winterFixture).digest,
    extraProof:winterDocument(extra1).digest,alternate:winterDocument(main2).digest,
    alternateExtraProof:winterDocument(extra2).digest});
  const old={url:pool.url,checkedAt:"2026-12-31T12:00:00Z"};
  const current={url:pool.url,checkedAt:"2027-01-02T06:04:00Z"};
  const prior=pool.parse(winterFixture,old,pool.id,extra1),next=pool.parse(main2,current,pool.id,extra2);
  assert.equal(finnishPreviousProgramme(prior),finnishPreviousProgramme(next));
  assert.throws(()=>pool.parse(main2,old,pool.id,extra2));
  assert.throws(()=>pool.parse(main2,current,pool.id,extra1));
  assert.throws(()=>pool.parse(winterFixture,current,pool.id,extra2));
});
test("Vesileppis new ordinary review preserves elapsed holiday source dates",()=>{
  const spec=finnishYearEndEditions.find(r=>r.id==="fi-kylpyla-vesileppis");
  const changed=winterFixture+"<p>New reviewed ordinary hours article</p>";
  const pool=finnishYearEndPool({...spec,proof:winterDocument(winterFixture).digest,alternate:winterDocument(changed).digest});
  const old={url:pool.url,checkedAt:"2027-01-01T21:46:38.637Z"},now={url:pool.url,checkedAt:"2027-01-02T06:10:30Z"};
  const prior=pool.parse(winterFixture,old,pool.id),result=pool.parse(changed,now,pool.id);
  const section={...prior,holidays:[],sources:{hours:old}};
  assert.ok(pool.ownsPrevious(section,result,new Date(now.checkedAt)));
  assert.ok(result.exceptions.filter(e=>spec.historicalExceptions.days.includes(e.from)).every(e=>e.source.checkedAt===old.checkedAt));
  assert.deepEqual(result.exceptions.map(({source:_source,...e})=>e),prior.exceptions);
  const after={...section,...result,sources:{hours:now}};
  assert.ok(pool.ownsPrevious(after,result,new Date(now.checkedAt)));
  assert.throws(()=>pool.parse(changed,old,pool.id));
});
test("Finnish holiday changes require both the exact preceding programme and unchanged visible notices", () => {
  for (const spec of finnishYearEndEditions) {
    const { entry, result, source, other } = yearEndFinland(spec.id.slice(3));
    const section = {
      id: spec.id, name: spec.name, website: spec.website ?? spec.url, environment: spec.environment ?? "indoor", holidays: [],
      hours: [], exceptions: [], sources: { hours: { url: spec.website ?? spec.url, checkedAt: "" } },
    };
    const f = { id: spec.id, name: spec.name, municipalityCode: spec.code, sections: [section] };
    const now = new Date(source.checkedAt);
    assert.ok(entry.matches(f, section), spec.id);
    assert.equal(entry.matches(f, { ...section, website: "https://example.test/other" }), false);
    assert.ok(entry.ownsPrevious(section, result, now), spec.id);
    const updated = { ...section, ...result, sources: { hours: source, hoursSupplement: result.hoursSupplement } };
    assert.ok(entry.ownsPrevious(updated, result, now), spec.id);
    updated.exceptions = [...updated.exceptions, { from: "2027-01-21", to: "2027-01-21", intervals: [] }];
    assert.equal(entry.ownsPrevious(updated, result, now), false);
    assert.throws(() => entry.parse(winterFixture + "<p>Suljettu</p>", source, spec.id, other), /review/u);
    assert.throws(() => entry.parse(winterFixture, { ...source, url: "https://other.invalid" }, spec.id, other), /review/u);
    assert.throws(() => entry.parse(winterFixture, { ...source, checkedAt: "2026-12-29T21:59:00Z" }, spec.id, other), /review/u);
    if (spec.extraUrl) assert.throws(() => entry.parse(winterFixture, source, spec.id, other + "<p>10–12</p>"), /review/u);
    for (const group of result.hours) {
      assert.equal(group.week.length, 7);
      assert.equal(group.validFrom, group.label === spec.morningLabel ? "2027-01-11" : spec.from ?? "2026-12-30");
      assert.ok(group.validTo >= group.validFrom);
      assert.deepEqual(group.source, source);
    }
  }
});

test("Kuhmo extends only its published new dates, Muurame restores its corrected spring week, and Vierumäki drops expired holiday evidence", () => {
  const cases = [
    { key: "kuhmon", old(section) {
      section.hours.forEach(h => { h.validTo = "2027-01-10"; });
      section.exceptions = section.exceptions.filter(e => e.to <= "2027-01-10");
    } },
    { key: "muuramen", old(section) {
      section.hours.forEach(h => { h.validTo = "2027-01-06"; h.week = Array(7).fill(null); });
    } },
    { key: "vierumaen", old(section) {
      section.hours.forEach(h => { h.validFrom = "2026-12-30"; });
      section.hours[0].notes.pop();
      section.exceptions = ["swim", "entry"].flatMap(kind => [{
        from: "2026-12-30", to: "2026-12-30", kind,
        intervals: [{ start: 600, end: kind === "swim" ? 1260 : 1230 }],
      }, ...section.exceptions.filter(e => e.kind === kind)]);
    } },
  ];
  for (const {key, old} of cases) {
    const {spec, entry, result, source} = yearEndFinland(key);
    const section = structuredClone({...result, holidays: [], sources: { hours: source }});
    old(section);
    assert.equal(finnishPreviousProgramme(section), spec.previousEdition);
    assert.ok(entry.ownsPrevious(section, structuredClone(result), new Date(source.checkedAt)));
    section.exceptions[0].intervals.push({start: 60, end: 100});
    assert.equal(entry.ownsPrevious(section, structuredClone(result), new Date(source.checkedAt)), false);
  }
  const kuhmo = yearEndFinland("kuhmon").rows;
  assert.deepEqual(kuhmo("2027-01-11"), []);
  assert.deepEqual(kuhmo("2027-01-12"), [{start: 810, end: 1170}]);
  assert.deepEqual(kuhmo("2027-01-16", "entry"), [{start: 600, end: 930}]);
  assert.deepEqual(kuhmo("2027-01-17"), []);
  assert.equal(kuhmo("2027-01-18"), null);
  const muurame = yearEndFinland("muuramen").rows;
  assert.deepEqual(muurame("2027-01-03"), []);
  assert.deepEqual(muurame("2027-01-04"), [{start: 840, end: 1200}]);
  assert.deepEqual(muurame("2027-01-06"), [{start: 840, end: 1200}]);
  assert.deepEqual(muurame("2027-01-08", "entry"), [{start: 375, end: 540}, {start: 840, end: 1140}]);
  assert.deepEqual(muurame("2027-01-31"), [{start: 720, end: 1050}]);
  assert.equal(muurame("2027-02-01"), null);
  const vierumaki = yearEndFinland("vierumaen");
  assert.equal(vierumaki.rows("2026-12-30"), null);
  assert.deepEqual(vierumaki.rows("2026-12-31"), [{start: 600, end: 1260}]);
  assert.match(vierumaki.result.hours[0].notes.join(" "), /Tunnelmauinti/u);
});

test("Finnish New Year timetables separate water exits, admission, restricted hours and 2027 changes", () => {
  const today = "2026-12-30", eve = "2026-12-31", epiphany = "2027-01-06";
  const get = id => yearEndFinland(id).rows;
  assert.deepEqual(get("kaarinan")("2027-01-12"), [{ start: 780, end: 1230 }]);
  assert.deepEqual(get("kaarinan")(epiphany, "entry"), []);
  assert.equal(get("karkolan")("2027-01-05", "entry")[0].end, 1020);
  assert.equal(get("kirkkonummen")(epiphany, "entry")[0].end, 1020);
  assert.equal(get("kirkkonummen")(epiphany)[0].end, 1050);
  assert.equal(get("kokemaen")("2027-01-08")[0].restricted, true);
  assert.deepEqual(get("kokemaen")(eve).map(s => s.start), [360, 720]);
  assert.deepEqual(get("vapaa-aikakeskus-rysan")("2027-01-07"), [{ start: 840, end: 1230 }]);
  assert.deepEqual(get("suonenjoen")("2027-01-05"), [{ start: 660, end: 1170 }]);
  assert.equal(get("suonenjoen")(eve, "entry"), null);
  assert.equal(get("tanhuvaara")(today), null);
  assert.equal(get("tanhuvaara")(eve)[0].start,660);
  assert.deepEqual(get("tanhuvaara")("2027-01-12"), []);
  assert.equal(get("wintterin")(epiphany), null);
  assert.equal(get("linnoituksen")(today, "entry")[0].end, 1200);
  assert.equal(get("linnoituksen")("2027-01-02", "entry")[0].end, 1005);
  assert.equal(get("linnoituksen")("2027-01-04", "entry")[0].end, 1185);
  assert.deepEqual(get("linnoituksen")("2027-01-03"), [{ start: 600, end: 1050 }]);
  assert.equal(get("virkistysuimala-neidonkeidas")(eve)[0].start, 375);
  assert.equal(get("virkistysuimala-neidonkeidas")(eve, "entry")[0].start, 480);
  assert.equal(get("rajamaen")(eve)[0].end, 945);
});

test("Finnish January changes keep unknown admission apart from desk hours and apply dated return times", () => {
  const today = "2026-12-30", eve = "2026-12-31", epiphany = "2027-01-06";
  const get = id => yearEndFinland(id).rows;
  assert.deepEqual(get("virkistysuimala-virkku")(today), [{ start: 420, end: 1170 }]);
  assert.equal(get("virkistysuimala-virkku")(today, "entry"), null);
  const kempele = get("kempeleen");
  assert.deepEqual(kempele("2027-01-23"), []);
  assert.deepEqual(kempele("2027-01-26"), [{ start: 720, end: 1170 }]);
  assert.equal(kempele("2027-01-26", "entry"), null);
  assert.deepEqual(get("kurikan")("2027-01-05"), [{ start: 420, end: 1050 }]);
  assert.equal(yearEndFinland("kurikan").result.hours[0].validTo,"2027-04-30");
  assert.deepEqual(get("kurikan")("2027-03-03"),[{start:600,end:1230}]);
  assert.deepEqual(get("kurikan")("2027-03-04"),[{start:420,end:1230}]);
  assert.equal(get("kurikan")("2027-03-04","entry"),null);
  assert.equal(get("kurikan")("2027-03-28"),null);
  assert.equal(get("oriveden")(epiphany), null);
  assert.equal(get("virkistyskylpyla-kiannon")("2027-01-05", "entry")[0].start, 480);
  assert.deepEqual(get("tuusulan")(today), [{ start: 660, end: 1240 }]);
  assert.deepEqual(get("tuusulan")("2027-01-13"), [{ start: 720, end: 1240 }]);
  assert.deepEqual(get("tuusulan")("2027-01-13", "entry"), [{ start: 720, end: 1200 }]);
  assert.equal(get("vierumaen")(epiphany)[0].end, 1020);
  assert.equal(get("vierumaen")(epiphany, "entry")[0].end, 990);
  assert.equal(get("loiske-ahtari")("2027-01-04")[0].start, 900);
  assert.equal(get("loiske-ahtari")("2027-01-04", "entry"), null);
  assert.equal(get("alavuden")(eve)[0].end, 930);
  assert.equal(get("jarvenpaan")(eve), null);
  assert.match(yearEndFinland("jarvenpaan").result.hours[0].notes.join(" "), /Liukumäki/u);
  assert.deepEqual(get("rantakylan-uimahalli")(epiphany), []);
  assert.equal(get("virkistysuimala-vesikko")(eve)[0].end, 880);
});

import { saunaDocument, saunaHours } from "../scripts/fi-sauna-hours.mjs";
import { winterSaunaReviews } from "../scripts/fi-more-reviewed-sauna-hours.mjs";

function saunaSession(id) {
  const review = winterSaunaReviews.find(x => x.id === id);
  const primary = "<title>Talvikausi</title><article>Yleisövuorot</article>";
  const second = "<title>Räyskälä</title><article>ISO SAUNA PE-LA</article>";
  const source = {url: review.url, checkedAt};
  const pool = saunaHours({ ...review, proof: saunaDocument(primary).digest, ...(review.supplement && {
    supplement: { ...review.supplement, proof: saunaDocument(second).digest },
  }) });
  const result = pool.parse(primary, source, id, second);
  return { review, pool, primary, second, source, result };
}

test("Finnish winter saunas require the reviewed notice and both named facilities at Räyskälä", () => {
  for (const { id } of winterSaunaReviews) {
    const { review, pool, primary, second, source, result } = saunaSession(id);
    const previous = { ...result, sources: { hours: source, hoursSupplement: result.hoursSupplement } };
    assert.ok(pool.ownsPrevious(previous, result, new Date(checkedAt)), id);
    const updated = structuredClone(previous);
    updated.exceptions.push({from: "2027-01-08", to: "2027-01-08", intervals: []});
    assert.ok(!pool.ownsPrevious(updated, result, new Date(checkedAt)), id);
    assert.throws(() => pool.parse(primary + "<p>Sauna suljettu</p>", source, id, second));
    assert.throws(() => pool.parse(primary, {...source,checkedAt: "2027-09-01T10:00:00Z"}, id, second));
    assert.throws(() => pool.parse(primary, source, "other", second));
    if (pool.extraUrl) assert.throws(() => pool.parse(primary, source, id, second.replace("PE-LA","PE")));
    for (const group of result.hours.filter(h => h.kind === "swim")) {
      assert.equal(group.facilityOnly, review.sessions.find(x=>x.label===group.label)?.waterOpen ? undefined : true);
      assert.equal(group.week.length, 7);
    }
  }
  const large = saunaSession("fi-iso-sauna-loppi").result.hours[0].week;
  const winter = saunaSession("fi-rayskalan-avantouintisauna-loppi").result.hours[0].week;
  assert.deepEqual(large[0], []);
  assert.deepEqual(large[4].map(t => [t.start, t.end, t.restricted, t.note]), [
    [1020,1140,true,"Naisten vuoro"],[1140,1260,true,"Miesten vuoro"]]);
  assert.deepEqual(winter[0], [{ start: 1020, end: 1260 }]);
  assert.deepEqual(winter[4], []);
});

test("Finnish cold-water schedules preserve timed, reserved, seasonal and cashier windows", () => {
  const [morning, mixed] = saunaSession("fi-caf-laiturin-sauna-kotka").result.hours;
  assert.deepEqual(morning.week[5], []);
  assert.deepEqual(mixed.week[5], [{start:480,end:600},{start:720,end:1260}]);
  assert.deepEqual(mixed.week[1], [{start:720,end:1260,restricted:true,note:"Varaus vaaditaan",publicBookable:true}]);
  assert.equal(morning.facilityOnly,undefined);
  assert.equal(mixed.facilityOnly,undefined);
  const [winter, summer] = saunaSession("fi-harrin-uimarannan-sauna").result.hours;
  assert.equal(winter.week[0][0].end,1260);
  assert.equal(winter.facilityOnly,undefined);
  assert.equal(summer.facilityOnly,true);
  assert.equal(saunaSession("fi-vetolan-sauna").result.hours[0].facilityOnly,undefined);
  assert.equal(winter.validTo, "2027-05-31");
  assert.equal(summer.validFrom, "2027-06-01");
  assert.deepEqual(summer.week[2], [{start:1080,end:1260}]);
  const kolppa = saunaSession("fi-kolpan-talviuintipaikka").result.hours[0];
  assert.deepEqual(kolppa.week[1].map(t => t.note), ["Miesten vuoro","Naisten vuoro"]);
  assert.deepEqual(kolppa.week[3].map(t => t.note), ["Naisten vuoro","Miesten vuoro"]);
  const sipoo = saunaSession("fi-sipoonjoen-perinnesauna-sipoo").result.hours[0];
  assert.equal(sipoo.week[5][0].restricted,true);
  assert.equal(sipoo.week[5][0].start,840);
  const kiilo = saunaSession("fi-kiilopaan-savusauna-inari").result.hours.filter(h => h.kind === "swim");
  assert.deepEqual(kiilo.flatMap(h => h.week[0].map(t => t.start)).sort((a,b) => a-b),[870,900,990,1020,1110,1140]);
  assert.ok(kiilo.flatMap(h => h.week[0]).every(t => t.end - t.start === 90 && t.restricted && t.publicBookable));
  assert.ok(kiilo.every(h=>h.facilityOnly===undefined && h.week[6].length===0));
  const marine = saunaSession("fi-marine-sauna-rauma").result;
  assert.deepEqual(marine.hours[0].week[2], [{start:360,end:660},{start:900,end:1320}]);
  assert.ok(marine.hours[1].week.every(t => t === null));
  const vihta = saunaSession("fi-villa-vihta-ikaalinen").result;
  assert.deepEqual(vihta.hours.map(g => hoursFor(vihta,g,"2027-01-03","fi")),[[],[]]);
  assert.deepEqual(vihta.hours.map(g => hoursFor(vihta,g,"2027-01-05","fi")[0].end),[1185,1170]);
  const oittaa = saunaSession("fi-oittaan-saunat").result;
  assert.deepEqual(hoursFor(oittaa,oittaa.hours[0],"2027-01-01","fi"),[]);
  assert.equal(hoursFor(oittaa,oittaa.hours[0],"2027-01-06","fi"),null);
});

test("Scandic public programmes exclude hotel times and keep the three different water cutoffs", () => {
  const { rows, result } = yearEndFinland("scandic-aulangon");
  assert.deepEqual(rows("2026-12-31"), [{start:600,end:1260}]);
  assert.deepEqual(rows("2027-01-03"), [{start:600,end:1200}]);
  assert.deepEqual(rows("2027-01-10"), [{start:600,end:1140}]);
  assert.equal(rows("2027-01-02","entry"), null);
  assert.match(result.hours[0].notes.join(" "), /Alle 10-vuotiaat/u);
  const eden = yearEndFinland("nokian-kylpylahotelli-eden");
  assert.equal(eden.rows("2027-01-06")[0].end,1260);
  assert.equal(eden.rows("2027-01-07")[0].end,1230);
  assert.match(eden.result.hours[0].notes.join(" "), /1\.1\. ei ole vesijumppaa/u);
  const laaja = yearEndFinland("kylpyla-scandic-laajavuori");
  assert.equal(laaja.rows("2027-01-01"),null);
  assert.deepEqual(laaja.rows("2027-01-08"), [{start:480,end:1290}]);
  const vesileppis = yearEndFinland("kylpyla-vesileppis");
  assert.deepEqual(vesileppis.rows("2027-01-01"), [{start:600,end:1050}]);
  assert.deepEqual(vesileppis.rows("2027-01-07"), [{start:600,end:1050}]);
});

test("Finnish holiday calendars distinguish both small pools, Epiphany, morning sessions and ticket closing", () => {
  const muura = yearEndFinland("muuramen").rows;
  assert.equal(muura("2026-12-30","entry")[0].end,990);
  assert.deepEqual(muura("2027-01-02"),[]);
  assert.deepEqual(muura("2027-01-04"),[{start:840,end:1200}]);
  assert.deepEqual(muura("2027-01-06"),[{start:840,end:1200}]);
  const polskis = yearEndFinland("jalasjarven");
  assert.equal(polskis.rows("2027-01-03"),null);
  assert.deepEqual(polskis.rows("2027-01-05"), [{start:840,end:1080}]);
  assert.equal(polskis.rows("2027-01-05","entry"),null);
  assert.deepEqual(polskis.rows("2027-01-06"),[]);
  assert.equal(polskis.result.hours[0].validTo,"2027-01-09");
  const iisalmi = yearEndFinland("saukko-iisalmen").rows;
  assert.deepEqual(iisalmi("2027-01-05"), [{start:360,end:1230}]);
  assert.deepEqual(iisalmi("2027-01-05","entry"), [{start:360,end:1200}]);
  const k = yearEndFinland("kiuruveden");
  assert.equal(k.rows("2027-01-04","entry")[0].end,1230);
  assert.deepEqual(k.rows("2027-01-06"),[]);
  const morning = k.result.hours[2];
  assert.equal(morning.validFrom,"2027-01-11");
  assert.deepEqual(morning.week[1],[{start:405,end:480}]);
  assert.deepEqual(morning.week[4],morning.week[1]);
});

import { finnishPreviousProgramme } from "../scripts/finnish-year-end-hours.mjs";
test("Finnish partial calendar renewal keeps the exact subsequent week with its original date and rejects an altered gate", () => {
  const { spec, source } = yearEndFinland("saukko-iisalmen");
  const prior = {
    label: "Kassa",kind:"entry", validFrom:"2026-12-08", validTo:"2027-01-31",
    source:{url:source.url,checkedAt:"2026-12-20T12:46:50.914Z"},
    week:Array.from({length:7},()=>[{start:540,end:1200}]),notes:[],
  };
  const last = {...prior,validFrom:"2027-01-08"};
  const previous = {hours:[prior],exceptions:[],holidays:[],sources:{hours:prior.source}};
  const pool = finnishYearEndPool({...spec,proof:winterDocument(winterFixture).digest,
    previous:finnishPreviousProgramme(previous),continuation:finnishPreviousProgramme({hours:[last],exceptions:[]})});
  const parse = () => pool.parse(winterFixture,source,spec.id);
  const replacement = parse();
  assert.ok(pool.ownsPrevious(previous,replacement,new Date(checkedAt)));
  assert.deepEqual(replacement.hours.at(-1),last);
  assert.equal(previous.hours[0].validFrom,"2026-12-08");
  const next = {...previous,...replacement,sources:{hours:source}};
  const second = parse();
  assert.ok(pool.ownsPrevious(next,second,new Date(checkedAt)));
  assert.deepEqual(second,replacement);
  const changed = structuredClone(next);
  changed.hours.at(-1).week[1][0].end=1170;
  assert.equal(pool.ownsPrevious(changed,parse(),new Date(checkedAt)),false);
});

import { saunaRenewals, winterSaunaRenewal, finnishSaunaRoute } from "../scripts/fi-winter-sauna-renewals.mjs";
import { teivaanHolidayDocument, teivaanHolidayRoute } from "../scripts/fi-teivaan-hehku-current-hours.mjs";
import { saunaTimetableKey } from "../scripts/fi-sauna-hours.mjs";

function saunaRenewalSample(id, old) {
  const review = saunaRenewals.find(r => r.id === id);
  const primary = id === "fi-teivaan-hehku-lahti"
    ? "<title>Yleisövuorot</title><article>Saunan ajat</article><footer><p><strong>HEHKUN UUSI VUOSI AUKIOLOAJAT</strong><br>Torstai 31.12. klo 14-21<br>Perjantai 1.1. klo 14-22<br>Saunavuorot ostettavissa vain verkon kautta<br>Lauantai 2.1. saunat auki klo 8:30-22<br>Keskiviikko 6.1. klo 14-21</p></footer>"
    : "<title>Yleisövuorot</title><article>Saunan ajat</article><footer>MA-TO 14-21</footer>";
  const second = "<title>Talvikausi</title><article>31.12. sauna auki</article>";
  const source = {url: review.url, checkedAt};
  const sampleReview = { ...review, proof: saunaDocument(primary,review).digest,
    ...(old && {prior:saunaTimetableKey(old)}), ...(review.supplement && {
      supplement: { ...review.supplement, proof: saunaDocument(second).digest },
    }) };
  const pool = id === "fi-teivaan-hehku-lahti"
    ? teivaanHolidayRoute(sampleReview,teivaanHolidayDocument(primary).digest)
    : winterSaunaRenewal(sampleReview);
  const result = pool.parse(primary, source, id, second);
  return { review, pool, primary, second, source, result };
}

test("Finnish entry-only sauna renewals require the unchanged operator and supplementary pages and an exact prior", () => {
  for (const { id } of saunaRenewals) {
    const { pool, primary, second, source, result } = saunaRenewalSample(id);
    const previous = { ...result, sources: { hours: source, hoursSupplement: result.hoursSupplement } };
    assert.ok(pool.ownsPrevious(previous, result, new Date(checkedAt)), id);
    assert.ok(!pool.ownsPrevious({...previous, hours: []}, result, new Date(checkedAt)), id);
    const original = { id, url: source.url };
    assert.equal(finnishSaunaRoute(original,new Date("2026-12-29T21:59:59Z")),original);
    assert.notEqual(finnishSaunaRoute(original,new Date("2026-12-29T22:00:00Z")),original);
    assert.throws(() => pool.parse(primary + "<p>Sauna suljettu</p>", source, id, second));
    if (pool.extraUrl) assert.throws(() => pool.parse(primary, source, id, second.replace("auki","kiinni")));
    if (id === "fi-teivaan-hehku-lahti") {
      assert.throws(() => pool.parse(primary.replace("14-22","14-20"),source,id,second));
      assert.throws(() => pool.parse(primary.replace("<footer>","<footer hidden>"),source,id,second));
    }
    if (id === "fi-olosauna") {
      assert.throws(() => pool.parse(primary.replace("14-21","14-20"),source,id,second));
      assert.throws(() => pool.parse(primary.replace("<footer>","<footer hidden>"),source,id,second));
    }
  }
});

test("Kulttuurisauna allows walk-in mornings only and changes sessions and entry gates on January 13", () => {
  const id = "fi-kulttuurisauna-helsinki";
  const old = {hours:[],exceptions:[]};
  const {pool,review,source,result,primary,second} = saunaRenewalSample(id,old);
  const section = { ...old, id, name:review.name, website:source.url, environment:review.environment,
    reservationOnly:true, notices:[], holidays:[], sources:{hours:source} };
  const facility = { id, name:review.name, municipalityCode:review.code, sections:[section] };
  assert.ok(pool.matches(facility,section));
  assert.equal(pool.matches(facility,{...section,sources:{...section.sources,booking:source}}),false);
  assert.equal(pool.matches(facility,{...section,reservationOnly:false}),false);
  assert.ok(pool.ownsPrevious(section,result,new Date(checkedAt)));
  Object.assign(section,result);
  pool.applyDetails(facility,section);
  assert.equal(section.reservationOnly,false);
  assert.ok(pool.matches(facility,section));
  const current=pool.parse(primary,{...source,checkedAt:"2027-01-02T05:30:00Z"},id,second);
  const entryUnknown=e=>e.from==="2027-01-06"&&e.to==="2027-01-06"&&e.kind==="entry"&&e.unconfirmed===true;
  assert.equal(result.exceptions.filter(entryUnknown).length,0);
  assert.equal(current.exceptions.filter(entryUnknown).length,1);
  assert.ok(pool.ownsPrevious(section,result,new Date(checkedAt)));
  const independent=structuredClone(section);
  independent.exceptions.push({from:"2027-01-05",to:"2027-01-05",kind:"entry",unconfirmed:true});
  assert.equal(pool.ownsPrevious(independent,result,new Date(checkedAt)),false);
  const when = (date, minute) => availability(facility,new Date(checkedAt),true,[section],{date,minute,localToday:date}).kind;
  assert.equal(when("2027-01-02",540),"open");
  assert.notEqual(when("2027-01-02",640),"open");
  assert.notEqual(when("2027-01-02",1030),"open");
  assert.equal(when("2027-01-13",510),"open");
  assert.notEqual(when("2027-01-13",540),"open");
  assert.notEqual(when("2027-01-13",960),"open");
  assert.equal(when("2027-01-16",690),"open");
  assert.notEqual(when("2027-01-16",795),"open");
  assert.deepEqual(result.hours[2].week[5],[{start:540,end:840}]);
  assert.equal(result.hours[0].facilityOnly,undefined);
  assert.equal(result.hours[2].week[2][1].publicBookable,true);
  assert.deepEqual(result.hours[3].week[2].map(t=>[t.end,Boolean(t.restricted)]),[[540,false],[1065,true]]);
  assert.deepEqual(hoursFor(result,result.hours[0],"2026-12-30","fi"),[]);
});

test("Finnish sauna schedules separate private evenings, early gates and split morning sessions", () => {
  const get = id => saunaRenewalSample("fi-"+id).result;
  const heinola = get("kylpylanrannan-sauna-heinola");
  assert.deepEqual(heinola.hours[0].week[4],[]);
  assert.deepEqual(heinola.hours[0].week[5],[]);
  assert.equal(heinola.hours[0].week[2][0].restricted,true);
  assert.equal(heinola.hours[1].week[3][0].end,1170);
  assert.deepEqual(hoursFor(heinola,heinola.hours[0],"2026-12-31","fi"),[{start:930,end:1080}]);
  const viilu = get("sataman-viilu-sauna-jyvaskyla");
  assert.equal(viilu.hours[0].validFrom,"2027-01-01");
  assert.equal(viilu.hours[0].validTo,"2027-02-28");
  assert.deepEqual(viilu.hours[0].week[0],[{start:600,end:1230}]);
  assert.deepEqual(viilu.hours[0].week[3],[{start:600,end:1230,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(viilu.hours[1].week[3],[{start:420,end:600,restricted:true,note:"Vain aikuisille"}]);
  assert.deepEqual(viilu.hours[1].week[0],[]);
  assert.match(viilu.hours[1].notes[0],/Loiste ja porealtaat aukeavat klo 10/);
  assert.equal(viilu.hours[0].facilityOnly,undefined);
  const koti = get("kotiharjun-sauna-helsinki");
  assert.deepEqual(koti.hours.map(g => g.week[1][0].end),[1290,1200]);
  const kaupi = get("kaupinojan-sauna-tampere");
  assert.equal(kaupi.hours[0].facilityOnly,undefined);
  const niihama = get("niihaman-sauna-tampere");
  assert.equal(niihama.hours[0].facilityOnly,undefined);
  assert.deepEqual(niihama.hours[0].week[1],[{start:960,end:1140}]);
  assert.equal(hoursFor(niihama,niihama.hours[0],"2027-01-06","fi"),null);
  assert.ok(niihama.hours[1].week.every(day=>day===null));
  assert.deepEqual(kaupi.hours.map(g => hoursFor(kaupi,g,"2027-01-06","fi")[0].end),[1275,1230]);
  assert.deepEqual(kaupi.hours.map(g => hoursFor(kaupi,g,"2027-01-12","fi")),[[],[]]);
  const kat = get("katismaan-saaren-sauna-sakyla");
  assert.deepEqual(hoursFor(kat,kat.hours[0],"2027-01-02","fi"),[{start:480,end:720},{start:840,end:1290}]);
  const raja = get("rajaportin-sauna-tampere");
  assert.deepEqual(hoursFor(raja,raja.hours[0],"2027-01-14","fi"),[{start:960,end:1380}]);
  assert.deepEqual(hoursFor(raja,raja.hours[0],"2027-01-06","fi"),[{start:960,end:1320}]);
  assert.deepEqual(hoursFor(raja,raja.hours[0],"2027-01-21","fi"),[]);
  const kuuma = get("saunaravintola-kuuma-tampere");
  assert.deepEqual(kuuma.hours[0].week[1].map(t=>t.start),[360,450,540]);
  const lo = get("loyly-helsinki");
  assert.deepEqual(hoursFor(lo,lo.hours[0],"2027-01-01","fi"),[{start:720,end:1320}]);
  assert.deepEqual(lo.hours[0].week[4],[{start:780,end:1380}]);
});

import { nakkilaPool, nakkilaReview } from "../scripts/fi-more-reviewed-sauna-hours.mjs";
test("Nakkila only accepts dated sauna event controls and distinguishes registrations from guest counts", () => {
  const {id,url,website,before,code,name,environment} = nakkilaReview;
  const section = {id,website,name,environment,sources:{hours:{url:before}}};
  const facility = { id, name, municipalityCode:code, sections:[section] };
  assert.ok(nakkilaPool.matches(facility,section));
  assert.ok(nakkilaPool.matches(facility,{...section,website:before}));
  assert.equal(nakkilaPool.matches(facility,{...section,website:"https://example.test/other"}),false);
  const items = Array.from({length:9},(_,i) => '<li data-hook="event-list-item">' +
    '<p data-hook="ev-list-item-title">Avanto ja savusauna</p><p data-hook="ev-list-item-members">+5 lisää</p>' +
    '<a data-hook="ev-rsvp-button" href="https://www.nakkilanverstas.fi/event-details/avanto-ja-savusauna-' +
    (23+i) + '">' + (i===1 ? "Tiedot" : "RSVP") + "</a></li>");
  const main = '<title>Verstas</title><ul id="wix-events-widget">' + items.join("") + "</ul>";
  const supplement = "<title>Ohjeet</title><p>Varaa vuoro.</p>";
  const pool = saunaHours({...nakkilaReview,proof:saunaDocument(main,nakkilaReview).digest,
    supplement:{url:website,proof:saunaDocument(supplement).digest}});
  const parse = html => pool.parse(html,{url,checkedAt},id,supplement);
  const result = parse(main.replace("+5 lisää","+7 lisää"));
  assert.deepEqual(hoursFor(result,result.hours[0],"2027-01-07","fi").map(t=>[t.start,t.restricted]),[[990,true],[1170,true]]);
  assert.equal(hoursFor(result,result.hours[0],"2027-01-08","fi"),null);
  assert.deepEqual(hoursFor(result,result.hours[0],"2027-02-04","fi").map(t=>t.start),[990,1080,1170]);
  assert.throws(()=>parse(main.replace("RSVP","Tiedot")));
  assert.throws(()=>parse(main.replace("savusauna-24","savusauna-44")));
  assert.throws(()=>parse(main.replace("+5 lisää","Tilaisuus peruttu")));
  assert.throws(()=>parse(main.replace(items[1],"")));
});

test("Kruunupuisto separates New Year, maintenance and the longer Friday and Saturday hours on reopening", () => {
  const pool = spaAdapter("kruunupuiston-kylpyla");
  const extra = spaDocument({url:pool.extraUrl,title:"Poikkeavat aukioloaikamme - Kruunupuisto"},
    "KYLPYLÄ 21.-22.12. klo 15.00-20.00 23.12. klo 12.00-20.00 24.12. klo 7.00-12.00 25.-26.12. klo 10.00-18.00 " +
    "27.12.2026-3.1.2027 päivittäin klo 12.00-18.00 HUOM! KYLPYLÄN HUOLTOTAUKO 4.-10.1.2027 Kylpylämme on suljettu huoltotöiden vuoksi.");
  const text = "Aukioloajat 3.1.2027 saakka Ma-pe: 15.00-20.00 La: 12.00-20.00 Su: 12.00-19.00 " +
    `<a href="${pool.extraUrl}">👉 Klikkaa tästä ja katso poikkeavat aukioloajat 20.12.-10.1.</a> ` +
    "HUOM. Kylpylässä on huoltotauko 4.-10.1.2027. Kylpylä on tällöin kokonaan suljettu! " +
    "11.1.2027 alkaen Ma-to: 15.00-20.00 Pe,la: 12.00-21.00 Su: 12.00-19.00 Pääsyliput Aikuinen 19 €";
  const section = { ...parseSpa(pool,text,extra), holidays:[] };
  const get = date => hoursFor(section,section.hours[0],date,"fi");
  assert.deepEqual(get("2027-01-01"),[{start:720,end:1080}]);
  assert.deepEqual(get("2027-01-08"),[]);
  assert.deepEqual(get("2027-01-11"),[{start:900,end:1200}]);
  assert.deepEqual(get("2027-01-15"),[{start:720,end:1260}]);
  assert.deepEqual(get("2027-01-16"),[{start:720,end:1260}]);
  assert.deepEqual(get("2027-01-17"),[{start:720,end:1140}]);
  const yearless = text.replace("3.1.2027 saakka","3.1. saakka").replace("11.1.2027 alkaen","11.1. alkaen");
  assert.deepEqual(parseSpa(pool,yearless,extra),parseSpa(pool,text,extra));
  assert.throws(() => parseSpa(pool,yearless,extra.replace("3.1.2027","3.1.2028")));
  assert.throws(() => parseSpa(pool,yearless.replace("11.1. alkaen","12.1. alkaen"),extra));
  assert.throws(() => parseSpa(pool,text.replace("11.1.2027","12.1.2027"),extra));
  assert.throws(() => parseSpa(pool,text,extra.replace("4.-10.1.2027","4.-11.1.2027")));
});

test("Billund winter reviews ignore only numeric revisions to the five verified CSS URLs", () => {
  const address = "https://billund-bad.dk/aabningstider/";
  const link = "https://billund-bad.dk/wp-content/uploads/elementor/css/post-29.css?ver=1798595197";
  const digest = (href,url = address,winter = true,body = "Svømning") =>
    danish42Edition(`<link rel="stylesheet" href="${href}"><p>${body}</p>`,url,winter).digest;
  const newer = link.replace("1798595197","1798613469");
  assert.equal(digest(link),digest(newer));
  assert.notEqual(digest(link,address,false),digest(newer,address,false));
  assert.notEqual(digest(link),digest(newer,address,true,"Lukket"));
  assert.notEqual(digest(link),digest(newer.replace("-29","-30")));
  assert.notEqual(digest(link),digest(newer + "&override=1"));
  assert.notEqual(digest(link,"https://other.invalid/"),digest(newer,"https://other.invalid/"));
});

test("Jyväskylä halls distinguish Epiphany, the Wellamo evening restrictions and AaltoAlvari's temporary attractions", () => {
  const a = yearEndFinland("vesiliikuntakeskus-aaltoalvari");
  const w = yearEndFinland("vaajakosken");
  for (const { rows, result } of [a, w]) {
    assert.equal(result.hours[0].facilityOnly,true);
    assert.deepEqual(rows("2026-12-31","entry"),[{start:360,end:780}]);
    assert.deepEqual(rows("2026-12-31"),[{start:360,end:840}]);
    assert.match(result.hours[0].notes.join(" "),/kolme tuntia/u);
  }
  assert.deepEqual(a.rows("2027-01-06"),[{start:600,end:1080}]);
  assert.match(a.result.hours[0].notes.join(" "),/Wibit.+2 m/u);
  assert.deepEqual(w.rows("2027-01-06"),[]);
  assert.equal(w.rows("2027-01-29","entry")[1].start,1050);
  assert.equal(w.rows("2027-01-29")[1].start,1140);
  assert.equal(w.rows("2027-01-29")[1].restricted,true);
});

test("Finnish city calendars keep repairs, staff breaks, reduced entry and unverified holiday exits distinct", () => {
  const get = key => yearEndFinland(key).rows;
  assert.equal(get("kauniaisten")("2026-12-31"),null);
  assert.deepEqual(get("kauniaisten")("2026-12-31","entry"),[{start:360,end:840}]);
  assert.equal(get("kauniaisten")("2027-01-06"),null);
  assert.deepEqual(get("kemin")("2027-01-13"),[{start:420,end:750},{start:900,end:1230}]);
  assert.deepEqual(get("keravan")("2027-01-07","entry"),[]);
  assert.deepEqual(get("keravan")("2027-01-07"),[]);
  assert.deepEqual(get("kristiinankaupungin")("2027-01-05","entry"),[{start:390,end:480},{start:840,end:1170}]);
  assert.deepEqual(get("kuortaneen")("2027-01-06"),[{start:660,end:945}]);
});

test("Marina Cafe Laituri accepts both verified Kotka names without losing the seed holiday guards", async () => {
  const { readFile } = await import("node:fs/promises");
  const { winterSaunaHours } = await import("../scripts/fi-more-reviewed-sauna-hours.mjs");
  const id = "fi-caf-laiturin-sauna-kotka";
  const seed = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const f = seed.facilities.find(i => i.id === id), s = f.sections[0];
  const pool = winterSaunaHours.find(i => i.id === id);
  const { result } = saunaSession(id);
  assert.ok(pool.matches(f,s));
  assert.ok(pool.ownsPrevious(s,result,new Date(checkedAt)));
  assert.equal(pool.matches({...f,operator:"Other"},s),false);
  assert.equal(pool.matches(f,{...s,location:[60,27]}),false);
  assert.equal(pool.matches(f,{...s,name:"Cafe Laituri"}),false);
  assert.ok(pool.matches({...f,name:"Café Laiturin sauna"},{...s,name:"Café Laiturin sauna"}));
  assert.equal(pool.ownsPrevious({...s,exceptions:[]},result,new Date(checkedAt)),false);
  for (const date of ["2026-12-31","2027-01-01","2027-01-06","2027-03-26","2027-03-29","2027-05-01"]) {
    assert.ok(result.exceptions.some(row=>row.from===date&&row.unconfirmed),date);
  }
});

test("Finnish winter changes distinguish reception hours, holiday pools and weekly access limits", () => {
  const hotel = yearEndFinland("kylpylahotelli-kunnonpaikka");
  assert.deepEqual(hotel.rows("2027-01-03"), [{ start: 480, end: 1170 }]);
  assert.deepEqual(hotel.rows("2027-01-09"), [{ start: 480, end: 1230 }]);
  assert.deepEqual(hotel.rows("2027-01-10"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hotel.rows("2027-01-15"), [{ start: 420, end: 1230 }]);
  assert.match(hotel.result.hours[0].notes.join(" "), /hotellin vastaanoton/u);
  const lyly = yearEndFinland("lylyn-pisara");
  assert.deepEqual(lyly.rows("2026-12-31"), [{ start: 540, end: 900 }]);
  assert.equal(lyly.rows("2027-01-05"), null);
  assert.deepEqual(lyly.rows("2027-01-06"), []);
  assert.equal(lyly.rows("2027-01-10"), null);
  const lake = yearEndFinland("saimaan-rauhan");
  assert.deepEqual(lake.rows("2027-01-01"), [{ start: 600, end: 1230 }]);
  assert.deepEqual(lake.rows("2027-01-03"), [{ start: 600, end: 1050 }]);
  assert.deepEqual(lake.rows("2027-01-04"), [{ start: 720, end: 1170 }]);
  assert.equal(lake.rows("2027-01-06"), null);
  assert.match(lake.result.hours[0].notes.join(" "), /Kattosauna/u);
  const j = yearEndFinland("leivonmaen");
  assert.deepEqual(j.rows("2027-01-03"), []);
  assert.deepEqual(j.rows("2027-01-04"), [{ start: 960, end: 1140 }]);
  assert.equal(j.rows("2027-01-04", "entry"), null);
  assert.deepEqual(j.rows("2027-01-06", "entry"), []);
  assert.match(j.result.hours[0].notes.join(" "), /kuljetukset/u);
});

test("Finnish city hours retain each pool's cutoff with specific 2027 ticket desks and sessions", () => {
  const get = key => yearEndFinland(key).rows;
  assert.deepEqual(get("lammin")("2027-01-06"), [{ start: 780, end: 1170 }]);
  assert.deepEqual(get("lammin")("2027-01-06", "entry"), [{ start: 780, end: 1140 }]);
  assert.deepEqual(get("rauman")("2027-01-08", "entry"), [{ start: 480, end: 780 }]);
  assert.deepEqual(get("rauman")("2027-01-08"), [{ start: 480, end: 810 }]);
  assert.match(yearEndFinland("rauman").result.hours[0].notes.join(" "), /nuorisodisco/u);
  assert.equal(yearEndFinland("rauman").result.hours[0].validTo,"2027-06-27");
  assert.deepEqual(get("rauman")("2027-03-26"),[{start:600,end:1050}]);
  assert.deepEqual(get("rauman")("2027-03-26","entry"),[{start:600,end:1020}]);
  assert.equal(get("rauman")("2027-03-28"),null);
  assert.deepEqual(get("rauman")("2027-06-25"),[]);
  assert.deepEqual(get("rauman")("2027-06-27","entry"),[]);
  assert.deepEqual(get("seinajoen")("2027-01-05"), [{ start: 390, end: 1065 }]);
  assert.deepEqual(get("seinajoen")("2027-01-05", "entry"), [{ start: 390, end: 1035 }]);
  assert.match(yearEndFinland("seinajoen").result.hours[0].notes.join(" "), /vesijuoksuun/u);
  assert.equal(get("siuntion")("2027-01-06"), null);
  assert.deepEqual(get("siuntion")("2026-12-31"), [{ start: 420, end: 1230 }]);
  assert.deepEqual(get("vaasan")("2027-01-08", "entry"), [{ start: 480, end: 1125 }]);
  assert.deepEqual(get("vaasan")("2027-01-08"), [{ start: 390, end: 1230 }]);
  assert.deepEqual(get("vaasan")("2027-01-05", "entry"), [{ start: 480, end: 1005 }]);
  const y = yearEndFinland("ylivieskan");
  assert.deepEqual(y.rows("2027-01-08"), [{ start: 840, end: 1170 }]);
  assert.deepEqual(y.rows("2027-01-10"), [{ start: 720, end: 930 }]);
  assert.equal(y.result.hours[0].validTo, "2027-01-10");
  assert.ok(y.result.hours[0].week.every(day => day === null));
  assert.throws(() => y.entry.parse(winterFixture, { ...y.source, checkedAt: "2027-01-11T00:00:00Z" }, y.spec.id), /review/u);
});

test("Barduhallen's replacement venue page allows independent checks without reviving an expired timetable", async () => {
  const { readFile } = await import("node:fs/promises");
  const seed = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  const f = seed.facilities.find(i => i.id === "no-barduhallen-svommehall"), s = f.sections[0];
  const edition = norwayAuditPools.find(row => row.id === f.id);
  assert.ok(edition.matches(f, s));
  s.website = "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/";
  assert.ok(edition.matches(f, s));
  assert.equal(edition.matches(f, { ...s, website: s.website + "other" }), false);
  assert.equal(edition.matches({ ...f, operator: "Other" }, s), false);
  assert.equal(nordicRoute("no", f, new Date(checkedAt))?.norwegian, undefined);
});

test("Jetsmark's JSON calendar separates public holiday water time, membership and the regular week", async () => {
  const { readFile } = await import("node:fs/promises");
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const f = seed.facilities.find(i => i.id === "dk-jetsmark-svoemmehal"), s = f.sections[0];
  const now = new Date(checkedAt);
  const current = nordicRoute("dk", f, now);
  const { danish: route, url } = current;
  assert.equal(url, "https://jic.dk/aabningstider.html");
  assert.equal(route.extraUrl, "https://jic.dk/data/opening-hours.json");
  assert.equal(nordicRoute("dk", f, new Date("2026-12-29T22:59:59Z")).url, "https://jic.dk/aabningstid/");
  s.website = "https://jic.dk/svoemmehal.html";
  assert.equal(nordicRoute("dk", f, now).url, url);
  assert.equal(nordicRoute("dk", { ...f, operator: "Other" }, now).danish, undefined);
  assert.equal(nordicRoute("dk", { ...f, sections: [{ ...s, website: s.website + "other" }] }, now).danish, undefined);
  const day = (display = "Lukket", ranges = [], detail = "Ingen offentlig svømning") => ({ display, ranges, detail });
  const holiday = (date, ...args) => ({ date, ...day(...args) });
  const calendar = {
    timezone: "Europe/Copenhagen", specialPeriods: [], updated: "2026-12-21",
    facilities: {
      pool: {
        name: "Svømmehal", shortName: "Svømmehal", page: "svoemmehal.html", note: "25-meter bassin", icon: "≈", facts: [],
        noteText: "Åbningstiderne har forskellige typer: Åben svømning, Morgensvømning og Svøm & Leg. Hold musen over eller tryk på typen i ugeplanen for at se, hvad den enkelte åbning betyder. Vi kalder op 15 minutter før luk.",
        days: [
          day(), day("17:00 – 20:00", [[17, 20]], "Åben svømning"),
          day("06:00 – 08:00 / 17:00 – 21:00", [[6, 8], [17, 21]], "Morgensvømning · Svøm & Leg"),
          day(), day("06:00 – 09:00", [[6, 9]], "Morgensvømning"),
          day("12:00 – 15:00", [[12, 15]], "Svøm & Leg"), day("09:00 – 12:00", [[9, 12]], "Svøm & Leg"),
        ],
      },
      cafe: { days: [day("08:00 – 16:00", [[8, 16]], "Åben svømning")] },
    },
    dateSchedules: [{ facility: "pool", title: "Jul og nytår", showFrom: "2026-12-17", start: "2026-12-21",
      end: "2027-01-03", entries: [
        holiday("2026-12-30", "10:00 – 14:00", [[10, 14]], "Offentlig svømning"),
        holiday("2026-12-31", "10:00 – 12:00", [[10, 12]], "Offentlig svømning"),
        holiday("2027-01-01"), holiday("2027-01-02"), holiday("2027-01-03"),
      ] }],
  };
  const source = { url, checkedAt };
  const parse = data => route.parse("", source, f.id, JSON.stringify(data));
  const result = parse(calendar);
  const [normal, play, morning, festive] = result.hours;
  const windows = (group, date) => hoursFor({ ...s, ...result }, group, date, "dk");
  assert.deepEqual(windows(festive, "2026-12-30"), [{ start: 600, end: 825 }]);
  assert.deepEqual(windows(festive, "2026-12-31"), [{ start: 600, end: 705 }]);
  assert.deepEqual(windows(festive, "2027-01-01"), []);
  assert.deepEqual(windows(festive, "2027-01-03"), []);
  assert.equal(windows(play, "2026-12-30"), null);
  assert.deepEqual(windows(normal, "2027-01-04"), []);
  assert.deepEqual(windows(normal, "2027-01-05"), [{ start: 1020, end: 1185 }]);
  assert.deepEqual(windows(play, "2027-01-06"), [{ start: 1020, end: 1245 }]);
  assert.equal(windows(morning, "2027-01-06")[0].restricted, true);
  assert.deepEqual(windows(normal, "2027-01-07"), []);
  assert.equal(route.retainRegular(s, result), result);
  const renewed = { ...s, ...result, sources: { hours: source, hoursSupplement: result.hoursSupplement } };
  assert.equal(route.retainRegular(renewed, result), result);
  assert.throws(() => route.retainRegular({ ...renewed, exceptions: [] }, result), /prior/u);
  for (const change of [
    data => data.dateSchedules[0].entries.pop(),
    data => data.specialPeriods.push({}),
    data => { data.facilities.pool.days[1].ranges = [[17, 21]]; },
    data => { data.facilities.pool.days[2].detail = "Svøm & Leg"; },
    data => { data.facilities.pool.noteText = "20 minutter"; },
    data => { data.facilities.pool.alert = "Lukket"; },
  ]) {
    const changed = structuredClone(calendar);
    change(changed);
    assert.throws(() => parse(changed), /Jetsmark/u);
  }
});

test("Finnish migrated municipal pages require identical repeated titles and retain human-readable notices", () => {
  const title = "<title>Uimahalli</title>";
  const body = "<main><p>6.1. suljettu</p></main>";
  const page = title + title + body;
  assert.throws(() => winterDocument(page), /Unexpected/u);
  const read = text => winterDocument(text, { allowRepeatedTitle: true });
  assert.match(read(page).text, /6\.1\. suljettu/u);
  assert.notEqual(read(page).digest, read(title + body).digest);
  for (const bad of [title + "<title>Toinen</title>" + body, title + page,
    page + "<div role='alert'>Suljettu</div>", "<title></title><title></title>" + body]) {
    assert.throws(() => read(bad));
  }
  const get = id => yearEndFinland(id).rows;
  assert.deepEqual(get("kiteen")("2026-12-30"), [{ start: 720, end: 1170 }]);
  assert.deepEqual(get("kiteen")("2026-12-31"), [{ start: 375, end: 870 }]);
  assert.equal(get("kiteen")("2027-01-06"), null);
  assert.deepEqual(get("kiteen")("2027-01-08"), []);
  assert.deepEqual(get("ilomantsin")("2027-01-11"), []);
  assert.deepEqual(get("ilomantsin")("2027-01-17", "entry"), []);
  assert.deepEqual(get("ilomantsin")("2027-01-18"), [{ start: 840, end: 1170 }]);
  assert.match(yearEndFinland("ilomantsin").result.hours[0].notes.join(" "), /Lastenlauantaina/u);
  assert.deepEqual(get("ulvilan")("2027-01-05"), [{ start: 360, end: 1050 }]);
  assert.equal(get("ulvilan")("2027-01-05", "entry"), null);
  assert.deepEqual(get("ulvilan")("2027-01-06"), []);
  assert.deepEqual(get("outokummun")("2027-01-05"), [{ start: 360, end: 480 }, { start: 720, end: 1035 }]);
  for (const day of ["03", "10", "17", "24", "31"]) {
    assert.deepEqual(get("outokummun")("2027-01-" + day), [{ start: 720, end: 945 }]);
  }
});

test("Finnish winter clocks protect separate cashier breaks, maintenance and holiday-only periods", () => {
  const get = id => yearEndFinland(id).rows;
  assert.deepEqual(get("riihimaen")("2027-01-03"), []);
  assert.deepEqual(get("riihimaen")("2027-01-04", "entry"), [{ start: 360, end: 1200 }]);
  for (const date of ["2027-01-06", "2027-01-09", "2027-01-10"]) {
    assert.deepEqual(get("riihimaen")(date, "entry"), [{ start: 600, end: 785 }, { start: 795, end: 1020 }]);
    assert.deepEqual(get("riihimaen")(date), [{ start: 600, end: 1050 }]);
  }
  assert.deepEqual(get("riihimaen")("2027-01-23"), []);
  assert.deepEqual(get("ikaalisten")("2027-01-03", "entry"), [{ start: 480, end: 1170 }]);
  assert.deepEqual(get("ikaalisten")("2027-01-10", "entry"), [{ start: 480, end: 1050 }]);
  assert.equal(get("ikaalisten")("2027-01-16"), null);
  assert.deepEqual(get("ikaalisten")("2027-01-24"), []);
  assert.deepEqual(get("ikaalisten")("2027-01-25"), [{ start: 480, end: 1230 }]);
  assert.deepEqual(get("siilashallin")("2027-01-01"), [{ start: 780, end: 960 }]);
  assert.deepEqual(get("siilashallin")("2027-01-06"), [{ start: 780, end: 960 }]);
  assert.deepEqual(get("kuhmon")("2027-01-05"), [{ start: 600, end: 930 }]);
  assert.deepEqual(get("kuhmon")("2027-01-05", "entry"), [{ start: 600, end: 930 }]);
  assert.equal(yearEndFinland("kuhmon").result.hours[0].validTo, "2027-01-17");
  assert.deepEqual(get("liperin")("2027-01-04"), [{ start: 540, end: 1090 }]);
  assert.match(yearEndFinland("liperin").result.hours[0].notes[0], /vesipeuhupäivä/u);
  assert.equal(yearEndFinland("liperin").result.hours[0].validTo, "2027-01-06");
});

test("Sportium emergency closure is confined to the dated Wednesday row", () => {
  const ordinary = {label:"Offentlig svømning",kind:"swim",week:Array.from({length:7},() => [{start:480,end:720}])};
  const text = "man bliver kaldt op af vandet 15 minutter før lukketid.";
  const wednesday = "onsdag 30. december svømmehallen er desværre lukket i dag af akutte årsager.";
  const extra = "juleåbningstider uge 53 " + wednesday +
    " torsdag 31. december - nytårsaften 10.00-13.00: svømmehal & wellness fredag 1. januar - nytårsdag lukket" +
    " lørdag 2. januar 10.00-16.00: svømmehal & wellness søndag 3. januar 10.00-16.00: svømmehal & wellness " + text;
  const section = () => ({hours:[structuredClone(ordinary)],exceptions:[]});
  const result = winterWaterTime("dk-sportium-svoemmehal",section(),{checkedAt},text,extra);
  const swimming = {...result,holidays:[]};
  const holiday = result.hours[0];
  assert.deepEqual(hoursFor(swimming,holiday,"2026-12-30","dk"),[]);
  assert.deepEqual(hoursFor(swimming,holiday,"2026-12-31","dk"),[{start:600,end:765}]);
  assert.deepEqual(hoursFor(swimming,holiday,"2027-01-01","dk"),[]);
  assert.deepEqual(hoursFor(swimming,holiday,"2027-01-02","dk"),[{start:600,end:945}]);
  assert.throws(() => winterWaterTime("dk-sportium-svoemmehal",section(),{checkedAt},text,
    extra.replace(wednesday,wednesday.replace("30. december","29. december"))));
  const historical = winterWaterTime("dk-sportium-svoemmehal",section(),{checkedAt},text,
    extra.replace(wednesday,"onsdag 30. december 05.30-08.00: stillesvømning & wellness"));
  assert.equal(historical.exceptions.find(e => e.from==="2026-12-30").intervals.length,2);
});

test("Räyskälä New Year's Eve is a named gender-specific extra shift, not mixed sauna", () => {
  const large = saunaSession("fi-iso-sauna-loppi").result;
  const winter = saunaSession("fi-rayskalan-avantouintisauna-loppi").result;
  assert.deepEqual(large.exceptions.find(row => row.from === "2026-12-31").intervals,
    [{start:1020,end:1140,restricted:true,note:"Naisten vuoro"},
      {start:1140,end:1260,restricted:true,note:"Miesten vuoro"}]);
  assert.ok(!winter.exceptions.some(row => row.from === "2026-12-31" && row.intervals?.length));
  assert.ok(large.exceptions.some(row => row.from === "2027-01-01" && row.unconfirmed));
});

test("Nyborg January 2 exact successor retains the dated weekend and historical regular proof", async()=>{
  const spec = reviewedYearEnd.find(x=>x.id==="dk-nyborg-svoemme-og-badeland");
  const source={url:"https://ni-f.dk/aabningstider/",checkedAt:"2027-01-02T04:58:30.663Z"};
  const old={...source,checkedAt:"2026-12-14T12:15:18.798Z"};
  const current=winterFixture+"<p>New ordinary Friday note</p>";
  const currentExtra=supplement+"<p>New ordinary Friday note</p>";
  const prior=stamp=>({hours:[{label:"Offentlig svømning",kind:"swim",facilityOnly:true,source:stamp,
    week:Array.from({length:7},()=>[{start:540,end:840}]),notes:[]}],exceptions:[]});
  const section={id:spec.id,name:spec.name,website:spec.website,environment:"indoor",holidays:[],...prior(old),sources:{hours:old}};
  const facility={id:spec.id,name:spec.name,municipalityCode:spec.code,sections:[section]};
  const wrapper=yearEndPool({id:spec.id,url:source.url},prior,()=>{},{
    ...spec,proof:winterDocument(winterFixture).digest,extraProof:winterDocument(supplement).digest,
    successor:{from:"2027-01-02",proof:winterDocument(current).digest,extraProof:winterDocument(currentExtra).digest}});
  const ctx={facility,section,source,html:current,fetchImpl:async()=>new Response(currentExtra,{headers:{"content-type":"text/html"}})};
  const receipt=await wrapper.extra(ctx);
  const next=wrapper.retainRegular(section,wrapper.parse(current,source,spec.id,receipt));
  assert.deepEqual(next.hours[1].source,old);
  assert.equal(next.hours[0].validTo,"2027-01-03");
  assert.deepEqual(next.exceptions.at(-2).intervals,[{start:600,end:930}]);
  assert.deepEqual(next.exceptions.at(-1).intervals,[{start:480,end:810}]);
  assert.throws(()=>wrapper.parse(winterFixture,source,spec.id,receipt),/review/u);
  await assert.rejects(wrapper.extra({...ctx,fetchImpl:async()=>new Response(supplement,{headers:{"content-type":"text/html"}})}),/review/u);
  assert.throws(()=>wrapper.parse(current,{...source,checkedAt:"2027-01-04T00:00:00Z"},spec.id,receipt),/review/u);
});

test("Skærbæk retains exact historical holiday schedule when current dated ordinary table replaces it",()=>{
  const entry={id:"dk-skaerbaekcentret-svoemmehal",hours:[{}, {label:"Stilleaften - kun for voksne"}]};
  const ordinary="opkald 15 minutter før lukketid 02.01.2027 - 14.02.2027 9.1.27 er åbningstiderne for svømmehallen 12-17 + 19-21 mandag/montag/monday 14.30-16 19-21 onsdag/mittwoch/wedensday 10-12 14-16 18-21* bemærk stilleaften kl. 18 - 21 - kun for voksne";
  const festive="jul / nytår: 21.12.2026 - 01.01.2027 30.12.2026 10-17 19-21 31.12.2026 9-13 01.01.2027 13-17 19-21";
  const source={url:"https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",checkedAt:"2027-01-02T05:02:22.470Z"};
  const old=revisedDanishTimetable(entry,{...source,checkedAt:"2027-01-01T22:46:15.042Z"},ordinary+" "+festive,undefined,"2027-01-01");
  old.exceptions.push({from:"2026-12-21",to:"2027-01-03",label:entry.hours[1].label,kind:"swim",unconfirmed:true});
  const current=revisedDanishTimetable(entry,source,ordinary,undefined,"2027-01-02");
  const next=retainSkaerbaekHoliday(old,current);
  assert.deepEqual(next.exceptions,old.exceptions);
  assert.deepEqual(next.hours.slice(0,2).map(h=>[h.validTo,h.source.checkedAt]),Array.from({length:2},()=>["2027-01-01","2027-01-01T22:46:15.042Z"]));
  assert.deepEqual(next.hours.slice(2),current.hours);
  assert.deepEqual(retainSkaerbaekHoliday(next,current),next);
  assert.throws(()=>revisedDanishTimetable(entry,source,ordinary,undefined,"2027-01-01"),/review/u);
  assert.throws(()=>revisedDanishTimetable(entry,source,ordinary.replace("10-12 14-16","10-12 14-17"),undefined,"2027-01-02"),/review/u);
  assert.throws(()=>retainSkaerbaekHoliday({...old,exceptions:old.exceptions.slice(1)},current),/review/u);
});

test("Rødding current partial outage is explicit without erasing ordinary pool facts or times",()=>{
  const existing={kind:"swim",week:Array.from({length:7},()=>[{start:360,end:480,note:"06-08 morgensvømning; helsebad only 06-08+09-10"},{start:480,end:720}])};
  const source={checkedAt:"2027-01-02T05:04:04.242Z"};
  const result=winterWaterTime("dk-roedding-centret",{hours:[structuredClone(existing)],exceptions:[]},source,
    "der kaldes op af vandet 15 min. før lukketid vores 25 m bassin åbent øvrige bassiner er ikke i drift");
  assert.deepEqual(result.hours[0].week[0].map(({start,end})=>[start,end]),[[360,480],[480,705]]);
  assert.ok(result.hours[0].week[0].every(row=>row.note.includes("øvrige bassiner er ikke i drift")));
  assert.match(result.hours[0].week[0][0].note,/normale helsebadstider \(ikke i drift nu\)/u);
  const old=winterWaterTime("dk-roedding-centret",{hours:[structuredClone(existing)],exceptions:[]},source,"der kaldes op af vandet 15 min. før lukketid");
  assert.equal(old.hours[0].week[0][0].note,existing.week[0][0].note);
});
