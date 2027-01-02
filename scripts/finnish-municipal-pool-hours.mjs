// Finnish municipal pool-hour adapters (Lahti, Kuopio, Pori, Tampere, Jyväskylä).
// Status 2026-12-09: WIRED into scripts/prepare-nordic-catalogue.mjs via
// scripts/finnish-pool-hours-registry.mjs (all 14 venues in this file).
// Live-HTML validation on the Lenovo publisher is still outstanding
// before relying on the wired venues in production.
// Selectors VALIDATED against live raw HTML 2026-12-09 (curl; see
// ../raw-html-validation-2026-12-09/finland.md). Each city publishes its
// hours in its own shape — there is no shared timetable block. A changed
// page must throw, never publish wrong hours.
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
const finWeekdaysShort = ["ma", "ti", "ke", "to", "pe", "la", "su"];
const finWeekdaysLong = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
const normalized = value => value.replace(/\u00ad/gu, "").replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));
const asDate = (d, m, y) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// Municipal pages rolled their finished Christmas sections off the
// front of the list. Only a complete, exact suffix is an acceptable
// replacement after the rollover. Missing future dates still fail.
const renewalStart = "2026-12-30";
const hasRolledOver = source => dateIn(source, "Europe/Helsinki") >= renewalStart;
const currentRows = (dates, rolled) => rolled ? dates.filter(date => date >= renewalStart) : dates;

function assertEdition(source, until = editionUntil) {
  const today = dateIn(source, "Europe/Helsinki");
  if (today < editionStart || today > until) throw new Error("Finnish municipal timetable needs review for the next edition");
}

// Clock: "6", "6.00", "6:00", "06.30" → minutes since midnight.
function parseClock(value) {
  const match = /^(\d{1,2})(?:[.:]([0-5]\d))?$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised Finnish clock time: ${value}`);
  const minutes = +match[1] * 60 + +(match[2] ?? 0);
  if (minutes > 1440) throw new Error(`Invalid Finnish clock time: ${value}`);
  return minutes;
}
const dash = String.raw`\s*[–—−-]\s*`;
function interval(value) {
  const match = new RegExp(`^(.+?)${dash}(.+)$`, "u").exec(normalized(value));
  if (!match) throw new Error(`Unrecognised public swim interval: ${value}`);
  const start = parseClock(match[1]);
  const end = parseClock(match[2]);
  if (start >= end || end > 1440) throw new Error("Invalid public swim interval");
  return { start, end };
}
const regularHours = (label, kind, week, validFrom, validTo, source) => ({ label, kind, week, validFrom, validTo, source, notes: [] });
const weekdayOf = iso => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;

// Lines of the page's main content. Block elements are separated so a list
// item or paragraph is one line. WordPress soft hyphens (U+00AD) are
// stripped: they split words in the live text ("Uin­tiai­ka") and would
// otherwise break every exact guard sentence (Ilomantsi, Tampere live).
function linesOf(html) {
  const $ = load(html);
  $("br").replaceWith("\n");
  $("li, p, h1, h2, h3, h4, h5, h6, tr, div").each((_, el) => { $(el).append("\n"); });
  const root = $("main").length ? $("main") : $("body");
  return root.text().split("\n").map(line => normalized(line).replace(/^[-–]\s+/u, "")).filter(Boolean);
}

function requireText(lines, sentence, what) {
  const wanted = sentence.toLowerCase();
  if (!lines.some(line => line.toLowerCase().includes(wanted))) throw new Error(`Finnish timetable changed: ${what}`);
}

function exceptionListForKind(dated, holidayDays, validFrom, validTo, kind) {
  const days = new Set(holidayDays.filter(day => day >= validFrom && day <= validTo));
  for (const day of dated.keys()) if (day >= validFrom && day <= validTo) days.add(day);
  return [...days].sort().map(day => {
    if (!dated.has(day)) return { from: day, to: day, kind, unconfirmed: true };
    const record = dated.get(day);
    if (record === "unconfirmed") return { from: day, to: day, kind, unconfirmed: true };
    return { from: day, to: day, kind, intervals: record };
  });
}

const weekIsFull = week => week.every(slots => slots !== null);
const applyOffset = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end + offset }));

// Short weekday group: "ma", "ma-ke", "ti – to", "la-su", "ma, ke, pe" → indices.
function parseShortGroup(value) {
  const days = [];
  const compact = value.toLowerCase().replace(/\s*([–—−-])\s*/gu, "$1");
  for (const token of compact.split(/[\s,]+/u).filter(Boolean)) {
    if (token === "ja") continue;
    const range = token.split(/[–—−-]/u);
    if (range.length === 2) {
      const first = finWeekdaysShort.indexOf(range[0]);
      const last = finWeekdaysShort.indexOf(range[1]);
      if (first < 0 || last < first) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
      for (let index = first; index <= last; index += 1) days.push(index);
      continue;
    }
    const index = finWeekdaysShort.indexOf(token);
    if (index < 0) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
    days.push(index);
  }
  if (!days.length || new Set(days).size !== days.length) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
  return days;
}

// --- Lahti: lahti.fi …/<slug>-uimahalli/ — "Sisäänpääsyajat" are the
// cash-desk (entry) hours; swim ends 30 min after cash-desk close.
// Slugs: lahden, kivimaan, nastolan, saksalan. Verified live 2026-12-09.
// Exceptions live under "Poikkeusaukioloajat": "6.12. suljettu",
// "23.12. kassa suljetaan klo 16" (entry closes 16:00, swim ends 16:30),
// "9.1. suljettu ( Lahden uimaseuran uintikisat)" (Lahden only).
// 26.12 is listed closed at Nastola/Saksala but NOT at Lahden/Kivimaa:
// unlisted there, so finHolidayDays keeps it unconfirmed (never normal
// Saturday hours, never another venue's closure).
// February 2027 (Kivimaa checked 2026-12-12, C r13; Lahden, Nastolan
// and Saksalan checked 2026-12-12, C 1117 r9): each hall's exception
// list spans Dec-May with no February row and February has no FI
// public holiday, so each standing week holds every February date.
// All four halls therefore run to 2027-02-28, each with its own full
// list pinned by exact date in page order (spring rows included, not
// emitted: Lahden 9.1 uintikisat + 17.5 late opening, Nastolan/
// Saksalan 26.12 + 29.3) and any February date after the exceptions
// heading throwing. March-May is not claimed.
const lahtiUntil = {
  "fi-lahden-uimahalli": "2027-02-28",
  "fi-kivimaan-uimahalli": "2027-02-28",
  "fi-nastolan-uimahalli": "2027-02-28",
  "fi-saksalan-uimahalli": "2027-02-28",
};
const lahtiListed = {
  "fi-lahden-uimahalli": ["2026-12-06", "2026-12-23", "2026-12-24", "2026-12-25",
    "2026-12-31", "2027-01-01", "2027-01-06", "2027-01-09", "2027-03-25",
    "2027-03-26", "2027-04-30", "2027-05-01", "2027-05-06", "2027-05-17"],
  "fi-kivimaan-uimahalli": ["2026-12-06", "2026-12-23", "2026-12-24", "2026-12-25",
    "2026-12-31", "2027-01-01", "2027-01-06", "2027-03-25", "2027-03-26",
    "2027-04-30", "2027-05-01", "2027-05-06"],
  "fi-nastolan-uimahalli": ["2026-12-06", "2026-12-23", "2026-12-24", "2026-12-25",
    "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06", "2027-03-25",
    "2027-03-26", "2027-03-29", "2027-04-30", "2027-05-01", "2027-05-06"],
  "fi-saksalan-uimahalli": ["2026-12-06", "2026-12-23", "2026-12-24", "2026-12-25",
    "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06", "2027-03-25",
    "2027-03-26", "2027-03-29", "2027-04-30", "2027-05-01", "2027-05-06"],
};
export function lahtiPoolUrl(id) {
  const slugs = { "fi-lahden-uimahalli": "lahden", "fi-kivimaan-uimahalli": "kivimaan", "fi-nastolan-uimahalli": "nastolan", "fi-saksalan-uimahalli": "saksalan" };
  const slug = slugs[id];
  return slug ? `https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/${slug}-uimahalli/` : undefined;
}
export function parseLahtiPool(html, source, id) {
  if (!lahtiPoolUrl(id)) throw new Error(`Not a Lahti pool: ${id}`);
  const until = lahtiUntil[id] ?? editionUntil;
  assertEdition(source, until);
  const lines = linesOf(html);
  requireText(lines, "uintiaika päättyy puoli tuntia kassan sulkemisen jälkeen", "Lahti swim exit rule");
  const head = lines.findIndex(line => line.toLowerCase() === "sisäänpääsyajat");
  if (head < 0) throw new Error("Lahti entry hours not found");
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase() === "poikkeusaukioloajat");
  if (tail < 0) throw new Error("Lahti exceptions not found");
  const weekPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?)*)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)\.?$/u;
  const entryWeek = Array(7).fill(null);
  for (const line of lines.slice(head + 1, tail)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) {
      if (/^(ma|ti|ke|to|pe|la|su)\b/u.test(line.toLowerCase())) throw new Error(`Lahti weekday timetable changed: ${line}`);
      continue;
    }
    const slots = [interval(match[2])];
    for (const index of parseShortGroup(match[1])) {
      if (entryWeek[index] !== null) throw new Error("Duplicate Lahti weekday");
      entryWeek[index] = slots;
    }
  }
  if (!weekIsFull(entryWeek)) throw new Error("Incomplete Lahti weekday timetable");
  const swimWeek = entryWeek.map(slots => applyOffset(slots, 30));
  // Exceptions: contiguous dated lines after the heading. Out-of-window
  // lines (25.3, 26.3, 30.4, 1.5, 6.5, 17.5) must still match a known
  // shape, so a new exception in the list throws instead of being missed.
  const closedPattern = /^(\d{1,2})\.(\d{1,2})\.?\s+suljettu(?:\s*\(.*\))?$/u;
  const kassaPattern = /^(\d{1,2})\.(\d{1,2})\.?\s+kassat?\s+suljetaan klo (\d{1,2})(?:\.00)?$/u;
  const opensPattern = /^(\d{1,2})\.(\d{1,2})\.?\s+halli aukeaa klo (\d{1,2})(?:\s*\(.*\))?$/u;
  const dated = new Map();
  const entryDated = new Map();
  const listed = []; // every dated row in the list, in-window or not
  for (const line of lines.slice(tail + 1)) {
    let match = closedPattern.exec(line);
    if (match) {
      const iso = asDate(match[1], match[2], +match[2] === 12 ? 2026 : 2027);
      listed.push(iso);
      if (iso < editionStart || iso > until) continue;
      if (dated.has(iso)) throw new Error(`Duplicate Lahti exception: ${iso}`);
      dated.set(iso, []);
      entryDated.set(iso, []);
      continue;
    }
    match = kassaPattern.exec(line);
    if (match) {
      const iso = asDate(match[1], match[2], +match[2] === 12 ? 2026 : 2027);
      listed.push(iso);
      if (iso < editionStart || iso > until) continue;
      if (dated.has(iso)) throw new Error(`Duplicate Lahti exception: ${iso}`);
      const index = weekdayOf(iso);
      entryDated.set(iso, [{ start: entryWeek[index][0].start, end: +match[3] * 60 }]);
      dated.set(iso, [{ start: entryWeek[index][0].start, end: +match[3] * 60 + 30 }]);
      continue;
    }
    match = opensPattern.exec(line);
    if (match) { // Late opening, out of window (17.5) — shape-checked only.
      listed.push(asDate(match[1], match[2], +match[2] === 12 ? 2026 : 2027));
      continue;
    }
    break;
  }
  // Full Dec-May list pinned by exact date in page order, spring rows
  // included: a new February row (in-window now) or a moved spring
  // row throws instead of being skipped.
  const rolled = hasRolledOver(source) && listed[0] === "2026-12-31";
  const first = rolled ? renewalStart : editionStart;
  if (rolled && source.url !== lahtiPoolUrl(id) || JSON.stringify(listed) !== JSON.stringify(currentRows(lahtiListed[id], rolled))) {
    throw new Error(`Lahti exceptions changed for ${id}: ${listed.join(",")}`);
  }
  // No February date anywhere after the exceptions heading either —
  // an event notice below the list (cf. 20.12 Aquakino) must not
  // smuggle a February change past the list pin.
  if (lines.slice(tail + 1).some(line => /\b\d{1,2}\.2\./u.test(line))) {
    throw new Error(`Lahti February exception appeared for ${id}`);
  }
  // The list must be intact: every in-window exception the live page
  // publishes for this venue, no more, no fewer.
  const expected = {
    "fi-lahden-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-06", "2027-01-09"],
    "fi-kivimaan-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-06"],
    "fi-nastolan-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
    "fi-saksalan-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
  }[id];
  if (JSON.stringify([...dated.keys()].sort()) !== JSON.stringify(currentRows(expected, rolled))) {
    throw new Error(`Lahti exceptions changed for ${id}: ${[...dated.keys()].sort().join(",")}`);
  }
  return {
    hours: [
      regularHours("Yleisöuinti", "swim", swimWeek, first, until, source),
      regularHours("Sisäänpääsy", "entry", entryWeek, first, until, source),
    ],
    exceptions: [
      ...exceptionListForKind(dated, finHolidayDays, first, until, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, first, until, "entry"),
    ],
  };
}

// --- Kuopio: kuopio.fi/kohteet/<slug>-uimahalli/
// Kuntolaakso prints hall/kassa/swim-end times in prose:
// "Avoinna ma – pe klo 6.00 – 21.00. (Kassa palvelee klo 6.00 – 20.00,
// uinti- ja kuntosaliaika klo 20.30 asti, hallista poistuttava klo 21.00
// mennessä)". Lippumäki prints group lines:
// "MA, KE, PE klo 8–22 (kassa auki klo 8–21)" and the rule
// "Uintiaika jatkuu 30 min kassan sulkemisen jälkeen" — swim ends 30 min
// after kassa close, entry is the kassa hours.
// Dated exceptions are prose lines with explicit kassa/swim-end times.
// Lippumäki closes for renovation "viikolla 3 (2027)", reopening by
// 1 July 2027. ISO week 3/2027 is Mon 18.1–Sun 24.1, so the standing
// week runs through Sun 17.1; the exact closure day inside week 3 is
// unpublished (18.–24.1 unconfirmed, never guessed closed or open) and
// 25.–31.1 is closed (after week 3, long before the July reopening).
export function kuopioPoolUrl(id) {
  const slugs = { "fi-kuntolaakson-uimahalli": "kuntolaakson", "fi-lippumaen-uimahalli": "lippumaen" };
  const slug = slugs[id];
  return slug ? `https://www.kuopio.fi/kohteet/${slug}-uimahalli/` : undefined;
}
function kuopioException(joined, pattern, what) {
  const match = pattern.exec(joined);
  if (!match) throw new Error(`Kuopio exception changed: ${what}`);
  return match;
}
export function parseKuopioPool(html, source, id) {
  if (!kuopioPoolUrl(id)) throw new Error(`Not a Kuopio pool: ${id}`);
  assertEdition(source);
  const lines = linesOf(html);
  const joined = lines.join(" ");
  const swimWeek = Array(7).fill(null);
  const entryWeek = Array(7).fill(null);
  if (id === "fi-kuntolaakson-uimahalli") {
    const prose = /avoinna\s+(ma|ti|ke|to|pe|la|su)\s*[–—−-]\s*(ma|ti|ke|to|pe|la|su)\s+klo\s+(\d{1,2}[.:]\d{2})\s*[–—−-]\s*(\d{1,2}[.:]\d{2})\.\s*\(kassa palvelee klo\s+(\d{1,2}[.:]\d{2})\s*[–—−-]\s*(\d{1,2}[.:]\d{2}),\s*uinti- ja kuntosaliaika klo\s+(\d{1,2}[.:]\d{2})\s*asti,\s*hallista poistuttava klo\s+(\d{1,2}[.:]\d{2})\s*mennessä\)/giu;
    let found = 0;
    for (const match of joined.matchAll(prose)) {
      found += 1;
      const [, first, last, hallStart, hallEnd, kassaStart, kassaEnd, swimEnd, exit] = match;
      if (parseClock(kassaEnd) + 30 !== parseClock(swimEnd)) throw new Error("Kuntolaakso swim end drifted from kassa close");
      if (parseClock(hallEnd) !== parseClock(exit)) throw new Error("Kuntolaakso hall exit drifted");
      const firstIndex = finWeekdaysShort.indexOf(first.toLowerCase());
      const lastIndex = finWeekdaysShort.indexOf(last.toLowerCase());
      for (let index = firstIndex; index <= lastIndex; index += 1) {
        if (swimWeek[index] !== null) throw new Error("Duplicate Kuntolaakso weekday");
        swimWeek[index] = [{ start: parseClock(hallStart), end: parseClock(swimEnd) }];
        entryWeek[index] = [{ start: parseClock(kassaStart), end: parseClock(kassaEnd) }];
      }
    }
    if (found !== 2) throw new Error("Kuntolaakso week not found");
  } else {
    requireText(lines, "uintiaika jatkuu 30 min kassan sulkemisen jälkeen", "Lippumäki swim rule");
    const group = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*)\s+klo\s+(\d{1,2})\s*[–—−-]\s*(\d{1,2})\s*\(kassa auki klo\s+(\d{1,2})\s*[–—−-]\s*(\d{1,2})\)$/u;
    for (const line of lines) {
      const match = group.exec(line.toLowerCase());
      if (!match) continue;
      const [, days, hallStart, hallEnd, kassaStart, kassaEnd] = match;
      if (+hallStart !== +kassaStart) throw new Error("Lippumäki hall open drifted from kassa open");
      const exit = days.split(",").some(day => ["la", "su"].includes(day.trim())) ? 21 * 60 : 22 * 60;
      if (+hallEnd * 60 !== exit) throw new Error("Lippumäki hall exit drifted");
      for (const index of parseShortGroup(days)) {
        if (swimWeek[index] !== null) throw new Error("Duplicate Lippumäki weekday");
        swimWeek[index] = [{ start: +kassaStart * 60, end: +kassaEnd * 60 + 30 }];
        entryWeek[index] = [{ start: +kassaStart * 60, end: +kassaEnd * 60 }];
      }
    }
  }
  if (!weekIsFull(swimWeek) || !weekIsFull(entryWeek)) throw new Error("Incomplete Kuopio weekday timetable");
  // Dated exceptions, parsed from the joined page text (mainLines splits
  // some of these prose lines mid-sentence).
  const openPattern = (day, month, year, label) => new RegExp(
    `(?:ma|ti|ke|to|pe|la|su)\\s+${day}\\.${month}\\.${year},?\\s+${label}[^\\.]*?avoinna klo\\s+(\\d{1,2}[.:]\\d{2})[–—−-](\\d{1,2}[.:]\\d{2})\\.\\s*kassa(?:\\s+ja kuntosali)? palvelee klo\\s+(\\d{1,2}[.:]\\d{2})[–—−-](\\d{1,2}[.:]\\d{2}),\\s*uinti(?:- ja kuntosali)?aika klo\\s+(\\d{1,2}[.:]\\d{2})\\s*asti,\\s*hallista poistuttava klo\\s+(\\d{1,2}[.:]\\d{2})\\s*mennessä\\.`, "iu");
  const closedPattern = (day, month, year, label) => new RegExp(
    `(?:ma|ti|ke|to|pe|la|su)\\s+${day}\\.${month}\\.${year},?\\s+${label}[^\\.]*?:\\s*suljettu\\.`, "iu");
  const rangeClosedPattern = new RegExp(
    `(?:ma|ti|ke|to|pe|la|su)\\s+24\\.12\\.[–—−-]\\s*(?:ma|ti|ke|to|pe|la|su)\\s+25\\.12\\.2026,\\s*jouluaatto ja joulupäivä:\\s*suljettu\\.`, "iu");
  const swimDated = new Map();
  const entryDated = new Map();
  const addOpen = (iso, match) => {
    const [, hallStart, hallEnd, kassaStart, kassaEnd, swimEnd, exit] = match;
    if (parseClock(kassaEnd) + 30 !== parseClock(swimEnd)) throw new Error(`Kuopio exception swim end drifted: ${iso}`);
    if (parseClock(hallEnd) !== parseClock(exit)) throw new Error(`Kuopio exception hall exit drifted: ${iso}`);
    swimDated.set(iso, [{ start: parseClock(hallStart), end: parseClock(swimEnd) }]);
    entryDated.set(iso, [{ start: parseClock(kassaStart), end: parseClock(kassaEnd) }]);
  };
  const addClosed = iso => { swimDated.set(iso, []); entryDated.set(iso, []); };
  // 23.12 / 26.12 / 31.12 / 6.1 open with explicit times; 24-25.12 closed;
  // 1.1 closed. Weekday + label wording differs slightly per venue, so the
  // label part is matched loosely and the times strictly.
  const rolled = hasRolledOver(source) && /Poikkeusaukioloajat:?\s+To 31\.12\.2026,/u.test(joined);
  if (rolled) {
    const start = lines.findIndex(line => /^Poikkeusaukioloajat:?$/u.test(line));
    const lippumaki = id === "fi-lippumaen-uimahalli";
    const dates = ["To 31.12.2026,", "Pe 1.1.2027,", "Ke 6.1.2027,"];
    if (source.url !== kuopioPoolUrl(id) || start < 0 ||
        !dates.every((prefix,i) => lines[start + i + 1]?.startsWith(prefix)) ||
        (lippumaki ? lines[start + 5] !== "Liikuntahalli" : lines[start + 4] !== "Hinnasto")) {
      throw Error("Kuopio New Year schedule changed");
    }
  } else {
    addOpen("2026-12-23", kuopioException(joined, openPattern("23", "12", "2026", "jouluaaton aatto"), "23.12"));
    if (!rangeClosedPattern.test(joined)) throw new Error("Kuopio exception changed: 24-25.12");
    addClosed("2026-12-24");
    addClosed("2026-12-25");
    addOpen("2026-12-26", kuopioException(joined, openPattern("26", "12", "2026", "tapaninpäivä"), "26.12"));
  }
  addOpen("2026-12-31", kuopioException(joined, openPattern("31", "12", "2026", "uudenvuoden aatto"), "31.12"));
  kuopioException(joined, closedPattern("1", "1", "2027", "uudenvuodenpäivä"), "1.1");
  addClosed("2027-01-01");
  addOpen("2027-01-06", kuopioException(joined, openPattern("6", "1", "2027", "loppiainen"), "6.1"));
  if (id === "fi-lippumaen-uimahalli") {
    const confirmed = rolled && joined.includes("Uimahalli suljetaan remontin ajaksi viikolla 3 (18.1.2027 alkaen)");
    if (!confirmed) requireText(lines, "uimahalli suljetaan remontin ajaksi viikolla 3 (2027)", "Lippumäki renovation closure");
    requireText(lines, "avautuu asiakkaille viimeistään 1.7.2027", "Lippumäki reopening");
    // The later notice names 18 January. Earlier editions only name the week.
    for (let day = 18; !confirmed && day <= 24; day += 1) {
      swimDated.set(asDate(day, 1, 2027), "unconfirmed");
      entryDated.set(asDate(day, 1, 2027), "unconfirmed");
    }
    for (let day = confirmed ? 18 : 25; day <= 31; day += 1) addClosed(asDate(day, 1, 2027));
  }
  const first = rolled ? renewalStart : editionStart;
  return {
    hours: [
      regularHours("Yleisöuinti", "swim", swimWeek, first, editionUntil, source),
      regularHours("Kassa", "entry", entryWeek, first, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, first, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, first, editionUntil, "entry"),
    ],
  };
}

// --- Pori: pori.fi/…/uimahallit-ja-rannat/<slug>-uimahalli/
// Week lines "ma-ke klo 6.00-20.30" / "ma suljettu" /
// "la klo 13.00-18.00, kuntosali klo 11.00-17.30" (first interval wins).
// Swim ends 30 min before close, ticket sales 60 min before. The page
// publishes NO dated exceptions in its raw HTML (the "Poikkeavat
// aukioloajat" heading has no content) — holiday days are unconfirmed, and
// any exception line appearing there throws instead of being missed.
// Slugs: keskustan, meri-porin. Central 50 m/8 lanes; Meri-Pori 25 m/6 lanes, Mon closed.
export function poriPoolUrl(id) {
  const slugs = { "fi-porin-keskustan-uimahalli": "keskustan", "fi-meri-porin-uimahalli": "meri-porin" };
  const slug = slugs[id];
  return slug ? `https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/${slug}-uimahalli/` : undefined;
}
export function parsePoriPool(html, source, id) {
  if (!poriPoolUrl(id)) throw new Error(`Not a Pori pool: ${id}`);
  assertEdition(source);
  const lines = linesOf(html);
  requireText(lines, "uintiaika päättyy puoli tuntia ennen sulkemisaikaa", "Pori swim exit rule");
  requireText(lines, "lipunmyynti sulkeutuu tuntia ennen sulkemisaikaa", "Pori entry cutoff");
  const head = lines.findIndex(line => line.toLowerCase() === "aukioloajat");
  if (head < 0) throw new Error("Pori hours not found");
  const weekPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?)*)\s+(?:klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)|suljettu)/u;
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) {
      if (weekIsFull(week)) break;
      continue;
    }
    const slots = match[2] ? [interval(match[2])] : [];
    for (const index of parseShortGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Pori weekday");
      week[index] = slots;
    }
    if (weekIsFull(week)) break;
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Pori weekday timetable");
  const excHead = lines.findIndex(line => line.toLowerCase() === "poikkeavat aukioloajat");
  if (excHead < 0) throw new Error("Pori exceptions heading not found");
  const excTail = lines.findIndex((line, index) => index > excHead && line.toLowerCase() === "yhteystiedot");
  if (excTail < 0) throw new Error("Pori exceptions block changed");
  if (lines.slice(excHead + 1, excTail).length !== 0) {
    throw new Error(`Pori exception needs review: ${lines.slice(excHead + 1, excTail).join(" ")}`);
  }
  return {
    hours: [
      regularHours("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      regularHours("Lipunmyynti", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Tampere: tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/<slug>
// Week "Maanantai: 6.00-21.00" — the first seven consecutive Mon–Sun lines
// (the heading above them differs per venue, and Tesoma has none at all;
// later blocks are the gym's — never read them). Entry ends 1 h 15 min before
// close; pools close 30 min before. Exceptions live in the FIRST
// "Poikkeusaukioloajat" block: "jouluaatto 24.12.2026 suljettu" or the
// bare "23.12.2026 6.00–18.00". Each venue's list differs (Uintikeskus
// 1.1 is OPEN 10–18, the other three close it; Uintikeskus has no 26.12
// line — the city Christmas memo, fetched as extraHtml for that venue
// only, confirms it open 10–18, guarded below and hoursSupplement-stamped). Hervanta additionally publishes a
// dated week override "Aukiolot 14.12. - 31.12.2026:" — Monday differs
// (13–21 instead of 13–17) and Saturday differs (10–18 instead of
// 12–18), encoded as dated records for 14/21/28.12 (Mon) and 19.12 (Sat).
// 26.12 is a Saturday in the override range but is closed by the
// exception list below, which wins.
// Slugs: tampereen-uintikeskus, pyynikin-uimahalli, hervannan-uimahalli, tesoman-uimahalli.
export function tamperePoolUrl(id) {
  const slugs = {
    "fi-tampereen-uintikeskus": "tampereen-uintikeskus", "fi-pyynikin-uimahalli": "pyynikin-uimahalli",
    "fi-hervannan-uimahalli": "hervannan-uimahalli", "fi-tesoman-uimahalli": "tesoman-uimahalli",
  };
  const slug = slugs[id];
  return slug ? `https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/${slug}` : undefined;
}
export const tampereChristmasMemoUrl =
  "https://www.tampere.fi/en/current/christmas-season-memo-2026";
const isExactJanuaryHervanta=(swim,entry)=>
  JSON.stringify(swim.get("2027-01-01"))==="[]"&&JSON.stringify(entry.get("2027-01-01"))==="[]"&&
  JSON.stringify(swim.get("2027-01-06"))===JSON.stringify([{start:600,end:1050}])&&
  JSON.stringify(entry.get("2027-01-06"))===JSON.stringify([{start:600,end:1005}]);
export function parseTamperePool(html, source, id, extraHtml) {
  if (!tamperePoolUrl(id)) throw new Error(`Not a Tampere pool: ${id}`);
  const lines = linesOf(html);
  const hervanta = id === "fi-hervannan-uimahalli";
  const nextWeek = hervanta && hasRolledOver(source) && lines.includes("Aukioloajat 10.1. saakka:");
  const through = hervanta && !nextWeek ? "2026-12-31" : editionUntil;
  assertEdition(source, through);
  requireText(lines, "sisäänpääsy loppuu", "Tampere entry rule");
  requireText(lines, "1 tunti 15 minuuttia", "Tampere entry cutoff");
  requireText(lines, "30 minuuttia ennen", "Tampere swim exit rule");
  // The week block's heading differs per venue ("Aukiolot:", "Aukioloajat
  // 22.6. alkaen:", a dated "Aukiolot 7.12. - 13.12.2026:" at Hervanta, no
  // heading at all at Tesoma) — find the first week line and read the
  // seven consecutive Mon–Sun lines from there.
  const weekPattern = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai):\s+(\d{1,2}[.:]\d{2}\s*[–—−-]\s*\d{1,2}[.:]\d{2})$/u;
  const head = lines.findIndex(line => weekPattern.test(line.toLowerCase()));
  if (head < 0) throw new Error("Tampere hours not found");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head, head + 7)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) throw new Error(`Tampere weekday timetable changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Tampere weekday");
    week[index] = [interval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Tampere weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map(slots => [{ start: slots[0].start, end: slots[0].end - 75 }]);
  const swimDated = new Map();
  const entryDated = new Map();
  // Hervanta dated week override, 14.12–31.12.2026 (Mondays + Saturday 19.12).
  const later = [];
  if (nextWeek) {
    // The extended January timetable changes the normal Monday and
    // Saturday times, and adds a separately restricted Monday session.
    const extra = lines.slice(head + 8, head + 15);
    const notice = "Naisten uinnit kevätkaudella 11.1.–10.5.2027 maanantaisin klo 18.30–21. Ei vuoroa 1.3. " +
      "• ikäraja 17 v • sisäänpääsy klo 18.30 alkaen, ovet suljetaan ja lipunmyynti päättyy klo 19 " +
      "• uimahallin yleinen vuoro päättyy ma klo 17 (sisäänpääsy päättyy klo 15.45).";
    if (lines[head - 1] !== "Aukioloajat 10.1. saakka:" || lines[head + 7] !== "Aukioloajat 11.1.–10.5.2027:" ||
        lines[head + 15] !== "Poikkeusaukioloajat" || !lines.join(" ").includes(notice)) {
      throw Error("Hervanta January week or restricted session changed");
    }
    const spring = extra.map((line,i) => {
      const match = weekPattern.exec(line.toLowerCase());
      if (match?.[1] !== finWeekdaysLong[i]) throw Error("Incomplete Hervanta spring week");
      return [interval(match[2])];
    });
    if (spring[0][0].end !== 1020) throw Error("Conflicting Hervanta Monday end");
    for (const [label,kind,offset] of [["Yleisöuinti","swim",30],["Sisäänpääsy","entry",75]]) {
      const rows = spring.map(slots => applyOffset(slots,-offset));
      rows[0].push({start:1110,end:kind === "entry" ? 1140 : 1230,
        restricted:true,note:"Naisten uinti 17 vuotta täyttäneille. Sisäänpääsy klo 18.30–19."});
      later.push(regularHours(label,kind,rows,"2027-01-11",editionUntil,source));
    }
  } else if (hervanta) {
    const overrideHead = lines.findIndex(line => /^aukiolo(?:t|ajat) 14\.12\. - 31\.12\.2026:$/iu.test(line));
    if (overrideHead < head + 7 || !/^aukiolo(?:t|ajat)(?: 7\.12\. - 13\.12\.2026)?:$/iu.test(lines[head - 1]))
      throw new Error("Hervanta Christmas week override not found");
    const overrideWeek = Array(7).fill(null);
    for (const line of lines.slice(overrideHead + 1, overrideHead + 8)) {
      const match = weekPattern.exec(line.toLowerCase());
      if (!match) throw new Error(`Hervanta override timetable changed: ${line}`);
      overrideWeek[finWeekdaysLong.indexOf(match[1])] = [interval(match[2])];
    }
    if (!weekIsFull(overrideWeek)) throw new Error("Incomplete Hervanta override timetable");
    for (const index of [1, 2, 3, 4, 6]) {
      if (JSON.stringify(week[index]) !== JSON.stringify(overrideWeek[index])) throw new Error("Hervanta override weekdays changed");
    }
    for (const day of ["2026-12-14", "2026-12-19", "2026-12-21", "2026-12-28"]) {
      const index = weekdayOf(day);
      if (JSON.stringify(overrideWeek[index]) === JSON.stringify(week[index])) continue;
      swimDated.set(day, applyOffset(overrideWeek[index], -30));
      entryDated.set(day, [{ start: overrideWeek[index][0].start, end: overrideWeek[index][0].end - 75 }]);
    }
    if (swimDated.size !== 4) throw new Error("Hervanta override changed: expected Mondays and Saturday 19.12 to differ");
  }
  const excHead = lines.findIndex(line => line.toLowerCase() === "poikkeusaukioloajat");
  if (excHead < 0) throw new Error("Tampere exceptions not found");
  const labelled = /^(jouluaatto|joulupäivä|tapaninpäivä|uudenvuodenaatto|uudenvuodenpäivä|loppiainen|itsenäisyyspäivä|pyhäinpäivä)\s+(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(suljettu|\d{1,2}[.:]\d{2}\s*[–—−-]\s*\d{1,2}[.:]\d{2})$/u;
  const bare = /^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}[.:]\d{2}\s*[–—−-]\s*\d{1,2}[.:]\d{2})$/u;
  for (const line of lines.slice(excHead + 1)) {
    if (line.toLowerCase() === "avaa" || line.toLowerCase() === "sulje") continue;
    let match = labelled.exec(line.toLowerCase());
    if (!match) match = bare.exec(line.toLowerCase());
    if (!match) break;
    const parts = match.length === 6
      ? { d: match[2], m: match[3], y: match[4], value: match[5] }
      : { d: match[1], m: match[2], y: match[3], value: match[4] };
    const iso = asDate(parts.d, parts.m, parts.y);
    if (iso < editionStart || iso > editionUntil) continue;
    if (swimDated.has(iso) && !["2026-12-14", "2026-12-21", "2026-12-28"].includes(iso)) throw new Error(`Duplicate Tampere exception: ${iso}`);
    if (parts.value === "suljettu") {
      swimDated.set(iso, []);
      entryDated.set(iso, []);
    } else {
      const hall = [interval(parts.value)];
      swimDated.set(iso, applyOffset(hall, -30));
      entryDated.set(iso, [{ start: hall[0].start, end: hall[0].end - 75 }]);
    }
  }
  // Exact Hervanta January 2 owner edition drops all elapsed December
  // rows; the next year's December 31 exception lies outside this edition.
  // Never authorize missing January future rows or another venue.
  const januaryHervanta = nextWeek && source.url===tamperePoolUrl(id) &&
    dateIn(source,"Europe/Helsinki")>="2027-01-02" &&
    JSON.stringify([...swimDated.keys()])===JSON.stringify(["2027-01-01","2027-01-06"]);
  if(januaryHervanta&&(!isExactJanuaryHervanta(swimDated,entryDated))){
    throw Error("Hervanta January exceptions do not match reviewed owner edition");
  }
  // Three exact 2 January owner pages now omit elapsed December 2026
  // entries but publish 1 and 6 January. Their December 2027 rows are
  // outside this edition. Do not accept a missing or changed January row.
  const januaryRegular = !hervanta && source.url===tamperePoolUrl(id) &&
    dateIn(source,"Europe/Helsinki")>="2027-01-02" &&
    JSON.stringify([...swimDated.keys()])===JSON.stringify(["2027-01-01","2027-01-06"]);
  if(januaryRegular){
    const openJan1=id==="fi-tampereen-uintikeskus";
    const jan1Swim=openJan1?[{start:600,end:1050}]:[];
    const jan1Entry=openJan1?[{start:600,end:1005}]:[];
    if(JSON.stringify(swimDated.get("2027-01-01"))!==JSON.stringify(jan1Swim)||
      JSON.stringify(entryDated.get("2027-01-01"))!==JSON.stringify(jan1Entry)||
      JSON.stringify(swimDated.get("2027-01-06"))!==JSON.stringify([{start:600,end:1050}])||
      JSON.stringify(entryDated.get("2027-01-06"))!==JSON.stringify([{start:600,end:1005}]))
      throw Error("Tampere January exceptions do not match reviewed owner edition");
  }
  const januaryEdition=januaryHervanta||januaryRegular;
  const rolled = hasRolledOver(source) && [...swimDated.keys()][0] === "2026-12-31";
  const first = januaryEdition ? "2027-01-01" : rolled ? renewalStart : editionStart;
  if (rolled && source.url !== tamperePoolUrl(id)) throw Error("Tampere pool source changed");
  if (id === "fi-tampereen-uintikeskus") {
    if (!extraHtml) throw new Error("Tampere Christmas memo missing");
    const memo = linesOf(extraHtml);
    requireText(memo, "Swimming pools", "Tampere memo section");
    requireText(memo, "On Christmas 24–25 December all swimming pools are closed", "Tampere memo 24-25.12");
    requireText(memo, "On 26 December only Tampere Swimming Centre is open from 10-18", "Tampere memo 26.12");
    requireText(memo, "On 31 December all swimming pools are open: Tampere Swimming Centre from 10-18", "Tampere memo 31.12");
    requireText(memo, rolled||januaryRegular ? "Updated 18.12.2026" : "Updated 11.12.2026", "Tampere memo edition");
    if (rolled||januaryRegular) {
      requireText(memo, "On 1 January 2027, only Tampere Swimming Centre are open from 10-18.", "Tampere memo 1.1");
      requireText(memo, "On 6 January 2027 all swimming pools are open from 10-18.", "Tampere memo 6.1");
    }
    const memoSwim = [{ start: 600, end: 1050 }], memoEntry = [{ start: 600, end: 1005 }];
    if (swimDated.has("2026-12-26") &&
        JSON.stringify(swimDated.get("2026-12-26")) !== JSON.stringify(memoSwim))
      throw new Error("Tampere 26.12 venue page conflicts with Christmas memo");
    if (rolled||januaryRegular) {
      const confirmedDays=januaryRegular?["2027-01-01","2027-01-06"]:["2026-12-31","2027-01-01","2027-01-06"];
      for (const day of confirmedDays) {
        if (JSON.stringify(swimDated.get(day)) !== JSON.stringify(memoSwim) ||
            JSON.stringify(entryDated.get(day)) !== JSON.stringify(memoEntry)) {
          throw Error("Tampere New Year hours conflict with the municipal memo");
        }
      }
    } else {
      swimDated.set("2026-12-26", memoSwim);
      entryDated.set("2026-12-26", memoEntry);
    }
  }
  const expected = {
    "fi-tampereen-uintikeskus": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
    "fi-pyynikin-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
    "fi-hervannan-uimahalli": ["2026-12-14", "2026-12-19", "2026-12-21", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-28", "2026-12-31", "2027-01-01", "2027-01-06"],
    "fi-tesoman-uimahalli": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"],
  }[id];
  if (nextWeek && !rolled && !januaryHervanta || JSON.stringify([...swimDated.keys()].sort()) !== JSON.stringify(januaryEdition ? ["2027-01-01","2027-01-06"] : currentRows(expected, rolled))) {
    throw new Error(`Tampere exceptions changed for ${id}: ${[...swimDated.keys()].sort().join(",")}`);
  }
  const swim = regularHours("Yleisöuinti", "swim", swimWeek, first, nextWeek ? "2027-01-10" : through, source);
  if ((rolled||januaryRegular) && id === "fi-tesoman-uimahalli") {
    requireText(lines, "Uimahallissa on lukukausien aikana koululaisten uinteja maanantaisin, keskiviikkoisin, torstaisin ja perjantaisin pääsääntöisesti aamupäivällä.", "Tesoma school hours");
    swim.notes.push("Koulujen lukukausina koululaisuintia on ma, ke, to ja pe yleensä aamupäivisin.");
  }
  return {
    hours: [
      swim,
      regularHours("Sisäänpääsy", "entry", entryWeek, first, nextWeek ? "2027-01-10" : through, source),
      ...later,
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, first, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, first, editionUntil, "entry"),
    ],
    ...(id === "fi-tampereen-uintikeskus" &&
      { hoursSupplement: { url: tampereChristmasMemoUrl, checkedAt: source.checkedAt } }),
  };
}

// --- Jyväskylä: jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/<slug>
// Week "maanantai klo 6–21" (long names; AaltoAlvari Wednesday carries a
// gym suffix after the interval). Entry closes 1 h 30 min before close;
// pools close 30 min before. Exceptions are dated prose lines shared by
// both halls at the top of each page — including the 18.12 staff-training
// closure and the 6.1 split (AaltoAlvari open 10–18.30, Wellamo closed).
// The "Ma-su 28.12.2026-3.1.2027 Wibit" lines describe the Wibit track,
// not hall hours, and are deliberately ignored.
// Slugs: aaltoalvari, wellamo.
export function jyvaskylaPoolUrl(id) {
  const slugs = { "fi-aaltoalvari": "aaltoalvari", "fi-wellamo": "wellamo" };
  const slug = slugs[id];
  return slug ? `https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/${slug}` : undefined;
}
export function parseJyvaskylaPool(html, source, id) {
  if (!jyvaskylaPoolUrl(id)) throw new Error(`Not a Jyväskylä pool: ${id}`);
  assertEdition(source);
  const lines = linesOf(html);
  requireText(lines, "1 tunti 30 minuuttia ennen sulkemis", "Jyväskylä entry cutoff");
  requireText(lines, "30 minuuttia ennen sulkemisaikaa", "Jyväskylä swim exit rule");
  const joined = lines.join(" ");
  const head = lines.findIndex(line => line.toLowerCase() === "aukioloajat");
  if (head < 0) throw new Error("Jyväskylä hours not found");
  const weekPattern = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)(?:,.*)?$/u;
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) throw new Error(`Jyväskylä weekday timetable changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Jyväskylä weekday");
    week[index] = [interval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Jyväskylä weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map(slots => [{ start: slots[0].start, end: slots[0].end - 90 }]);
  const need = (pattern, what) => {
    if (!pattern.test(joined)) throw new Error(`Jyväskylä exception changed: ${what}`);
  };
  need(/su\s+6\.12\.\s+itsenäisyyspäivänä uimahallit aaltoalvari ja wellamo suljettu\./iu, "6.12");
  need(/pe\s+18\.12\.\s+uimahallit (aaltoalvari ja wellamo|wellamo ja aaltoalvari) suljettu, henkilökunnan koulutuspäivä\./iu, "18.12");
  need(/ke\s+23\.12\.\s+joulun aatonaatto\s+6\.00[–—−-]14\.30 aaltoalvari ja wellamo\. kassapalvelut suljetaan klo 13\.00\./iu, "23.12");
  need(/to\s+24\.12\.\s+jouluaatto, aaltoalvari ja wellamo suljettu\./iu, "24.12");
  need(/pe\s+25\.12\.\s+joulupäivä, aaltoalvari ja wellamo suljettu\./iu, "25.12");
  need(/la\s+26\.12\.\s+tapaninpäivä \(toinen joulupäivä\), aaltoalvari ja wellamo suljettu\./iu, "26.12");
  need(/to\s+31\.12\.\s+uudenvuodenaatto klo\s+6\.00[–—−-]14\.30, aaltoalvari ja wellamo\. kassapalvelut suljetaan klo 13\.00\./iu, "31.12");
  need(/pe\s+1\.1\.2027\s+uudenvuodenpäivä, aaltoalvari ja wellamo suljettu\./iu, "1.1");
  need(/ke\s+6\.1\.2027\s+loppiainen aaltoalvari klo\s+10[–—−-]18\.30 ja wellamo suljettu\. kassapalvelut suljetaan klo 17\.00\./iu, "6.1");
  const swimDated = new Map();
  const entryDated = new Map();
  const early = day => {
    swimDated.set(day, [{ start: 360, end: 840 }]);
    entryDated.set(day, [{ start: 360, end: 780 }]);
  };
  const closed = day => { swimDated.set(day, []); entryDated.set(day, []); };
  early("2026-12-23");
  closed("2026-12-18");
  closed("2026-12-24");
  closed("2026-12-25");
  closed("2026-12-26");
  early("2026-12-31");
  closed("2027-01-01");
  if (id === "fi-aaltoalvari") {
    swimDated.set("2027-01-06", [{ start: 600, end: 1080 }]);
    entryDated.set("2027-01-06", [{ start: 600, end: 1020 }]);
  } else {
    closed("2027-01-06");
  }
  return {
    hours: [
      regularHours("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      regularHours("Sisäänpääsy", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}
