import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { koegePools } from "../scripts/koege-public-pool-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const [koege, herfoelge] = koegePools;
const at = new Date("2026-12-11T03:04:00Z");
const before = e => ({ url: e.url, checkedAt: at.toISOString() });
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const ordinary = ["06.00-18.30", "06.00-20.00", "06.00-18.30", "06.00-20.00", "06.00-18.30", "09.00-16.00", "09.00-16.00"];
const christmas = ["06.00-17.00", "06.00-19.00", "06.00-17.00", "Lukket", "Lukket", "09.00-16.00", "09.00-16.00"];
const policy = "Opkald af bassiner sker på den angivne lukketid og billetsalg slutter 45 min. før den angivne lukketid.";
const holidayTail = "Info om gratis parkering her>>>";
const calendarTail = "Online billetsalg i ferietiden eller weekends her>>>" + holidayTail;
const headers = ["07.12.2026 - 13.12.2026", "14.12.2026 - 20.12.2026", "21.12.2026 - 27.12.2026",
  "28.12.2026 - 03.01.2027", "04.01.2027 - 10.01.2027"];
const calendar = (label, weeks) => `<div class="eee-opening-hours-slider"><h3>${label}</h3>` +
  weeks.map((week, n) => `<div class="eee-opening-hours-slider__frame"><div class="eee-opening-hours-slider__current-week">${headers[n]}</div>` +
    week.map((hour, d) => `<div class="eee-opening-hours-slider__content"><div class="left">${days[d]}</div><div class="bold">${hour}</div></div>`).join("") + "</div>").join("") + "</div>";
const page = (url, html) => `<head><link rel="canonical" href="${url}"></head><div id="main">${html}</div>`;
const calendarPage = page(koege.url, '<div class="eee-grid"><div class="BlueHeading">Generel åbningstid</div>' +
  calendar("Svømmeland", [ordinary, ordinary, christmas, christmas, ordinary]) + `<p>${policy}${calendarTail}</p>` +
  calendar("Motionscenter", [ordinary.map(() => "07.00-21.00")]) + "</div>");
const namedDays = {24:"Juleaftensdag",25:"Juledag",26:"2. Juledag",31:"Nytårsaftensdag",32:"Nytårsdag"};
const dated = Array.from({ length: 16 }, (_, i) => {
  const num = i + 19;
  const day = namedDays[num] ?? days[(5 + i) % 7];
  const date = num <= 31 ? num + ". december" : (num - 31) + ". januar";
  const hours = i < 2 ? "09.00-16.00" : christmas[(i - 2) % 7];
  return `<tr><td>${day}</td><td>${date}</td><td>${hours}</td></tr>`;
}).join("");
const holidayUrl = "https://svoemmeland.dk/julen2026";
const holidayPage = page(holidayUrl, '<div class="BlueHeading">Åbningstider før og efter Jul og Nytår</div>' +
  `<table>${dated}</table><p>${policy}${holidayTail}</p>`);
const clubUrl = "https://www.ksk.dk/page/offentligt-aaben";
const herfoelgePage = page(herfoelge.url, '<div class="BlueHeading">Herfølge Svømmehal</div><div class="Seeems-Text">' +
  '<div>Køge Kommune og Køge Svømmeklub tilbyder offentlig badning i Herfølge Svømmehal mandage kl. 13.45-15.15 og torsdage 13.45-15.15 med opkald kl. 15.15 og omklædning indtil 15.30 begge dage (Scheelsvej 2, 4681 Herfølge).</div>' +
  `<div><a href="${clubUrl}">Herfølge Svømmehal</a></div></div>`);
const closureRows = [
  ["Vinterferie", "Uge 8 (16. februar – 22. februar)"], ["Påskeferie", "30. marts – 6. april"], ["Kr. Himmelfart", "14. maj"],
  ["2. Pinsedag", "25. maj"], ["Grundlovsdag", "5. Juni"], ["Sommerferie", "29 juni- 9. august"],
  ["Efterårsferie", "Uge 42 (12. oktober – 18. oktober)"], ["Juleferie", "d. 21. december 2026 til 4. januar 2027"],
].map(([a, b]) => `<tr><td><p>${a}</p></td><td><p>${b}</p></td></tr>`).join("");
const clubPage = '<head><title>Køge Svømmeklub</title></head><div class="container minFullHeight"><table><tr><td>' +
  '<p>Offentlig svømning i Herfølge Svømmehal</p><p>Mandage kl. 13.45-15.15 og</p><p>Torsdage kl. 13.45-15.15</p><p>(omklædning skal være forladt kl. 15.30)</p>' +
  '<table class="Table"><tr><td><p>Lukkedage 2026 ifølge skolernes ferieplan, alle dage inkl.</p></td></tr>' + closureRows + '</table></td></tr></table></div>';
const documents = new Map([[koege.url, calendarPage], [holidayUrl, holidayPage], [herfoelge.url, herfoelgePage], [clubUrl, clubPage]]);
const range = (start, end) => [{ start, end }];
const attack = (body, notice) => body.replace(/(<div (?:id="main"|class="container minFullHeight")>)/u, "$1" + notice);
const split = "<article><h3>Fredag 11. december</h3><p>Billetsalget lukker tidligere.</p></article>";
const closed = "<article><p>Midlertidigt lukket: bassinet er lukket fredag 11. december.</p></article>";
const contradiction = text => `<article><h3>24. december</h3><p>${text}</p></article>`;

test("Køge validates rolling dated pool rows and exact holiday corroboration without importing the gym", () => {
  const data = { ...koege.parse(calendarPage, before(koege), koege.id, holidayPage), holidays: [] };
  const [swim, entry] = data.hours;
  assert.equal(swim.facilityOnly, true);
  assert.equal(swim.poolLength, undefined);
  assert.equal(entry.label, "Indgang");
  assert.match(swim.notes[1], /Billetsalg: 45 minutter.*Seneste adgang med en forudkøbt billet er ikke bekræftet/u);
  assert.deepEqual(hoursFor(data, swim, "2026-12-14"), range(360, 1110));
  assert.equal(hoursFor(data, entry, "2026-12-14"), null);
  assert.deepEqual(hoursFor(data, swim, "2026-12-26"), range(540, 960));
  assert.equal(hoursFor(data, entry, "2026-12-26"), null);
  assert.deepEqual(plannedSwimWindows(data, swim, at, { date: "2026-12-26", minute: 600, duration: 30 }), []);
  assert.deepEqual(plannedSwimWindows(data, swim, at, { date: "2026-12-26", minute: 915, duration: 30 }), []);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]) {
    assert.deepEqual(hoursFor(data, swim, date), []);
    assert.deepEqual(hoursFor(data, entry, date), []);
  }
  assert.equal(hoursFor(data, swim, "2027-01-11"), null);
});

test("Herfølge validates public hours, exit and holiday, without a ticket cutoff or free-lane guarantee", () => {
  const data = { ...herfoelge.parse(herfoelgePage, before(herfoelge), herfoelge.id, clubPage), holidays: [] };
  assert.equal(data.hours.length, 1);
  const [swim] = data.hours;
  assert.equal(swim.kind, "swim");
  assert.equal(swim.facilityOnly, true);
  assert.equal(swim.poolLength, undefined);
  assert.deepEqual(hoursFor(data, swim, "2026-12-14"), range(825, 915));
  assert.deepEqual(hoursFor(data, swim, "2026-12-15"), []);
  assert.deepEqual(hoursFor(data, swim, "2026-12-17"), range(825, 915));
  for (const date of ["2026-12-21", "2026-12-28", "2027-01-04"]) assert.deepEqual(hoursFor(data, swim, date), []);
  assert.deepEqual(hoursFor(data, swim, "2027-01-07"), range(825, 915));
});

test("Herfølge current club edition applies known Christmas closure and keeps disputed Jan 7 unknown", () => {
  const currentRows = [
    ["Juleferie", "d. 21. december 2026 til d.10. januar 2027"],
    ["Vinterferie", "Uge 8 (22. februar – 28. februar)"], ["Påskeferie", "21. marts – 29. marts"],
    ["Kr. Himmelfart", "6. maj"], ["2. Pinsedag", "17. maj"],
    ["Sommerferie", "25 juni - Vides ikke endnu grundet renovering"],
    ["Efterårsferie", "Uge 42 (18. oktober – 24. oktober)"], ["Juleferie", "d. 21. december 2026 til 4. januar 2027"],
  ].map(([a,b]) => `<tr><td><p>${a}</p></td><td><p>${b}</p></td></tr>`).join("");
  const current = clubPage.replace("Lukkedage 2026","Lukkedage 2027").replace(closureRows,currentRows);
  const source = {url:herfoelge.url,checkedAt:"2026-12-31T06:35:00Z"};
  const result = {...herfoelge.parse(herfoelgePage,source,herfoelge.id,current),holidays:[]};
  const [swim]=result.hours;
  for (const date of ["2026-12-31","2027-01-04","2027-02-22","2027-03-25","2027-05-06","2027-05-17"]) {
    assert.deepEqual(hoursFor(result,swim,date),[],date);
  }
  assert.equal(hoursFor(result,swim,"2027-01-07"),null);
  for (const date of ["2027-01-11","2027-02-18","2027-06-24"]) assert.deepEqual(hoursFor(result,swim,date),range(825,915),date);
  assert.equal(hoursFor(result,swim,"2027-06-28"),null);
  assert.throws(()=>herfoelge.parse(herfoelgePage,source,herfoelge.id,current.replace("d.10. januar","d.14. januar")),/Christmas/);
  assert.throws(()=>herfoelge.parse(herfoelgePage,source,herfoelge.id,attack(current,closed)),/competing/);
});

test("Køge and Herfølge decline competing notices and changed primary or supplementary evidence", () => {
  for (const [e, primary, extra] of [[koege, calendarPage, holidayPage], [herfoelge, herfoelgePage, clubPage]]) {
    for (const notice of [split, closed, ...["Svømmehallen er åben 12 til 16.", "Svømmehallen holder åbent 12 til 16.",
      "Bassinerne er åbne 12 til 16.", "Hallen åbner 12."].map(contradiction)]) {
      assert.throws(() => e.parse(attack(primary, notice), before(e), e.id, extra), /competing/);
      assert.throws(() => e.parse(primary, before(e), e.id, attack(extra, notice)), /competing/);
    }
    assert.throws(() => e.parse(primary, { ...before(e), checkedAt: "2027-01-17T23:00:00-03:00" }, e.id, extra), /edition/);
  }
  assert.throws(() => koege.parse(calendarPage, before(koege), koege.id, holidayPage.replace("09.00-16.00", "09.00-15.00")), /disagreement/);
  assert.throws(() => koege.parse(calendarPage.replace("45 min.", "60 min."), before(koege), koege.id, holidayPage), /rule/);
  assert.throws(() => herfoelge.parse(herfoelgePage, before(herfoelge), herfoelge.id, clubPage.replace("4. januar", "7. januar")), /Christmas/);
});

test("Køge and Herfølge keep last-good source evidence on competing primary or secondary evidence", async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  const old = { ...seed, facilities: seed.facilities.filter(a => koegePools.some(e => e.id === a.id)), cardThumbnails: undefined };
  assert.equal(old.facilities.length, 2);
  const by = (data, id) => data.facilities.find(a => a.id === id).sections[0];
  const run = (data, now, changed) => refreshNordicCatalogue(data, { now, report() {},
    fetchImpl: async (u) => {
      assert.ok(documents.has(u), u);
      return new Response(u === changed ? attack(documents.get(u), contradiction("Svømmehallen er åben 12 til 16.")) : documents.get(u),
        { headers: { "content-type": "text/html" } });
    },
  });
  const result = await run(old, at);
  for (const e of koegePools) {
    const s = by(result, e.id);
    assert.equal(s.sources.hours.checkedAt, at.toISOString());
    assert.deepEqual(s.photos, by(old, e.id).photos);
    assert.deepEqual(s.pools, by(old, e.id).pools);
    const later = new Date("2026-12-11T03:24:00Z");
    for (const url of [e.url, e === koege ? holidayUrl : clubUrl]) {
      const after = await run(result, later, url);
      assert.deepEqual(by(after, e.id), s);
      assert.equal(by(after, koegePools.find(x => x !== e).id).sources.hours.checkedAt, later.toISOString());
    }
  }
});
