// DRAFT — Finnish municipal pool-hour adapters (Lahti, Kuopio, Pori, Tampere, Jyväskylä)
// Status 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs and
// NOT verified against live HTML on the Lenovo publisher.
// The parsers below follow the strict, fail-closed contract of
// scripts/finnish-icelandic-pool-hours.mjs (parseFinnishCityPool / parseOuluPool):
// exactly one timetable block, an exact exit rule, exactly 7 weekdays covered,
// dated exceptions only from an allow-list, and a dated edition window.
// Their HTML selectors are DRAFT placeholders derived from rendered text
// fetched 2026-12-08, not from raw HTML. Each parser must be run against live
// HTML via scripts/source-response.mjs / Playwright on Lenovo before merging
// the wiring change. A changed page must throw, never publish wrong hours.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// Existing Espoo/Vantaa/Oulu adapters expire 2027-01-06/07 — this file does
// not touch them and does not loosen their guards.
//
// Pool facts, contacts, amenities and spa are NOT returned here (except where
// noted). Those go via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs), which merges pools wholesale when
// sources.poolMeasurements is newer, amenities per-key, and contact only on
// reseed. Do not mix the two paths without a source-precedence rule.
import { load } from "cheerio";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const finHolidayDays = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
const finWeekdays = ["ma", "ti", "ke", "to", "pe", "la", "su"];
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));
const asDate = (d, m, y) => `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;

function assertEdition(source) {
  const today = dateIn(source, "Europe/Helsinki");
  if (today < editionStart || today > editionUntil) throw new Error("Finnish municipal timetable needs review for the next edition");
}
function interval(value) {
  const match = /^(\d{1,2})[.:]([0-5]\d)\s*[-–]\s*(\d{1,2})[.:]([0-5]\d)$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised public swim interval: ${value}`);
  const [, sh, sm, eh, em] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid public swim interval");
  return { start, end };
}
const regularHours = (label, kind, week, validFrom, validTo, source) => ({ label, kind, week, validFrom, validTo, source, notes: [] });
const finTime = "\\d{1,2}[.:][0-5]\\d\\s*[-–]\\s*\\d{1,2}[.:][0-5]\\d";
const finWeekLine = new RegExp(`^–\\s+([a-z, –-]+?)\\s+(${finTime}|suljettu)$`, "u");
const finDateLine = /^(.*?)\s*(\d{1,2})\.(\d{1,2})\.(20\d{2})(?:\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(20\d{2})(?=\s+suljettu))?\s*(?:[-–]\s*)?(.+)$/u;

// Shared week/exception parser. `exitRule` is the exact published swim-exit
// string that must appear on the page; `swimOffset`/`entryOffset` are minutes
// added to the published (cash-desk / hall) interval to get swim / entry hours.
function parseFinnishWeek(html, source, { exitRule, swimOffset, entryOffset, exceptionLabels }) {
  assertEdition(source);
  const $ = load(html);
  $("br").replaceWith("\n");
  const page = normalized($("main").text());
  if (!page.toLowerCase().includes(exitRule.toLowerCase())) throw new Error("Missing public swim exit rule");
  const paragraphs = $("main p");
  const candidate = paragraphs.filter((_, n) => finWeekLine.test(normalized($(n).text().split("\n")[0] ?? "")) || normalized($(n).text()).includes("– ma"));
  // DRAFT: the timetable-block selector is not yet verified against live HTML.
  // If no paragraph matches the week-line shape, fail closed instead of guessing.
  if (candidate.length !== 1) throw new Error("Finnish municipal timetable changed: timetable block not found");
  const week = Array(7).fill(null);
  const dated = new Map();
  const lines = candidate.text().split("\n").map(normalized).filter(Boolean);
  for (const line of lines) {
    const regular = finWeekLine.exec(line);
    if (regular) {
      const [, days, slot] = regular;
      for (const group of days.split(",").map(value => value.trim())) {
        const [first, last = first] = group.split(/\s*[-–]\s*/u).map(day => finWeekdays.indexOf(day));
        if (first < 0 || last < first || week.slice(first, last + 1).some(value => value !== null)) throw new Error("Unexpected Finnish weekday group");
        week.fill(slot === "suljettu" ? [] : [interval(slot)], first, last + 1);
      }
      continue;
    }
    const match = finDateLine.exec(line);
    if (!match) throw new Error(`Finnish public timetable changed: ${line}`);
    const [, label, d, m, y, d2, m2, y2, value] = match;
    const from = asDate(d, m, y);
    const to = d2 ? asDate(d2, m2, y2) : from;
    if (from > editionUntil || to < editionStart) continue;
    if (!exceptionLabels.test(label)) throw new Error(`Unknown Finnish schedule exception: ${label}`);
    let slots = [];
    if (value !== "suljettu") {
      const range = new RegExp(`^(${finTime})(?: (.+))?$`, "u").exec(value);
      if (!range) throw new Error("Unrecognised Finnish exception hours");
      slots = [interval(range[1])];
    }
    const fromTime = Date.parse(from);
    const toTime = Date.parse(to);
    if (!Number.isFinite(fromTime) || !Number.isFinite(toTime) || fromTime > toTime) throw new Error("Invalid Finnish schedule date");
    for (let time = fromTime; time <= toTime; time += 86400000) dated.set(new Date(time).toISOString().slice(0, 10), { slots });
  }
  if (week.includes(null)) throw new Error("Incomplete Finnish weekday timetable");
  const open = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end + offset }));
  const hours = [
    regularHours("Yleisöuinti", "swim", week.map(slots => open(slots, swimOffset)), editionStart, editionUntil, source),
    regularHours("Kassan aukiolo", "entry", week.map(slots => open(slots, entryOffset)), editionStart, editionUntil, source),
  ];
  const days = new Set([...finHolidayDays.filter(day => day >= editionStart), ...dated.keys()]);
  const exceptions = [["swim", swimOffset], ["entry", entryOffset]].flatMap(([kind, offset]) => [...days].sort().map(day => {
    const record = dated.get(day);
    if (!record) return { from: day, to: day, kind, unconfirmed: true };
    return { from: day, to: day, kind, intervals: open(record.slots, offset) };
  }));
  return { hours, exceptions };
}

// --- Lahti: lahti.fi …/<slug>-uimahalli/ — cash-desk times; swim ends 30 min after cash-desk close.
// Slugs: lahden, kivimaan, nastolan, saksalan. Verified live 2026-12-08:
// Lahden 25 m, Kivimaa 25 m/6 lanes, Nastola 25 m/6 lanes, Saksala 25 m/5 lanes.
export function lahtiPoolUrl(id) {
  const slugs = { "fi-lahden-uimahalli": "lahden", "fi-kivimaan-uimahalli": "kivimaan", "fi-nastolan-uimahalli": "nastolan", "fi-saksalan-uimahalli": "saksalan" };
  const slug = slugs[id];
  return slug ? `https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/${slug}-uimahalli/` : undefined;
}
export function parseLahtiPool(html, source, id) {
  if (!lahtiPoolUrl(id)) throw new Error(`Not a Lahti pool: ${id}`);
  return parseFinnishWeek(html, source, {
    exitRule: "uintiaika päättyy 30 minuuttia kassan sulkemisen jälkeen",
    swimOffset: 30, entryOffset: 0,
    exceptionLabels: /^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiainen|Uintikilpailut)/u,
  });
}

// --- Kuopio: kuopio.fi/kohteet/<slug>-uimahalli/ — hall times; swim ends 30 min before close, entry 60 min before.
// Slugs: kuntolaakson, lippumaen. Kuntolaakso 50 m/10 lanes; Lippumäki 25 m/5 lanes.
// Lippumäki closes for renovation in week 3/2027, reopening by 1 July 2027 —
// record that as a closure, not just hours ending, when wiring this adapter.
export function kuopioPoolUrl(id) {
  const slugs = { "fi-kuntolaakson-uimahalli": "kuntolaakson", "fi-lippumaen-uimahalli": "lippumaen" };
  const slug = slugs[id];
  return slug ? `https://www.kuopio.fi/kohteet/${slug}-uimahalli/` : undefined;
}
export function parseKuopioPool(html, source, id) {
  if (!kuopioPoolUrl(id)) throw new Error(`Not a Kuopio pool: ${id}`);
  return parseFinnishWeek(html, source, {
    exitRule: "uintiaika päättyy 30 minuuttia ennen hallin sulkemista",
    swimOffset: -30, entryOffset: -60,
    exceptionLabels: /^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiainen|Uintikilpailut)/u,
  });
}

// --- Pori: pori.fi/…/uimahallit-ja-rannat/<slug>-uimahalli/ — hall times; swim max 2 h, ends 30 min before close.
// Slugs: keskustan, meri-porin. Central 50 m/8 lanes; Meri-Pori 25 m/6 lanes, Mon closed.
export function poriPoolUrl(id) {
  const slugs = { "fi-porin-keskustan-uimahalli": "keskustan", "fi-meri-porin-uimahalli": "meri-porin" };
  const slug = slugs[id];
  return slug ? `https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/${slug}-uimahalli/` : undefined;
}
export function parsePoriPool(html, source, id) {
  if (!poriPoolUrl(id)) throw new Error(`Not a Pori pool: ${id}`);
  return parseFinnishWeek(html, source, {
    exitRule: "uintiaika päättyy 30 minuuttia ennen hallin sulkemista",
    swimOffset: -30, entryOffset: -60,
    exceptionLabels: /^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiainen|Uintikilpailut)/u,
  });
}

// --- Tampere: tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/<slug>
// Entry ends 1 h 15 min before close; pools close 30 min before.
// Slugs: tampereen-uintikeskus, pyynikin-uimahalli, hervannan-uimahalli, tesoman-uimahalli.
// City-wide temps (27 °C / 30 °C children / 7 °C cold) are NOT hours — they belong in the reviewed seed.
export function tamperePoolUrl(id) {
  const slugs = {
    "fi-tampereen-uintikeskus": "tampereen-uintikeskus", "fi-pyynikin-uimahalli": "pyynikin-uimahalli",
    "fi-hervannan-uimahalli": "hervannan-uimahalli", "fi-tesoman-uimahalli": "tesoman-uimahalli",
  };
  const slug = slugs[id];
  return slug ? `https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/${slug}` : undefined;
}
export function parseTamperePool(html, source, id) {
  if (!tamperePoolUrl(id)) throw new Error(`Not a Tampere pool: ${id}`);
  return parseFinnishWeek(html, source, {
    exitRule: "uintiaika päättyy 30 minuuttia ennen hallin sulkemista",
    swimOffset: -30, entryOffset: -75,
    exceptionLabels: /^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiainen|Uintikilpailut)/u,
  });
}

// --- Jyväskylä: jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/<slug>
// Entry closes 1 h 30 min before close; pools close 30 min before.
// Slugs: aaltoalvari, wellamo. Wellamo is CLOSED 6.1, AaltoAlvari is OPEN 6.1 —
// do not share a single exception table between them.
export function jyvaskylaPoolUrl(id) {
  const slugs = { "fi-aaltoalvari": "aaltoalvari", "fi-wellamo": "wellamo" };
  const slug = slugs[id];
  return slug ? `https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/${slug}` : undefined;
}
export function parseJyvaskylaPool(html, source, id) {
  if (!jyvaskylaPoolUrl(id)) throw new Error(`Not a Jyväskylä pool: ${id}`);
  return parseFinnishWeek(html, source, {
    exitRule: "uintiaika päättyy 30 minuuttia ennen hallin sulkemista",
    swimOffset: -30, entryOffset: -90,
    exceptionLabels: /^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiainen|Uintikilpailut)/u,
  });
}
