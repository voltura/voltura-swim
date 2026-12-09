// Danish gap-fill pool-hour adapters, ROUND 2 (2026-12-08/09).
// Status: Fladså WIRED into scripts/prepare-nordic-catalogue.mjs via
// scripts/danish-pool-hours-registry.mjs; Sorø (provisional id, no
// catalogue entry) and the Aarhus next edition (existing Aarhus branch)
// are NOT wired. Live raw-HTML validation on the Lenovo publisher is
// still outstanding. The parsers
// below follow the strict, fail-closed contract of
// scripts/danish-municipal-pool-hours.mjs (Sønderborg/Esbjerg/Hjørring/
// Viborg), scripts/copenhagen-pool.mjs, scripts/odense-pool.mjs,
// scripts/nordic-public-hours.mjs (parseAarhusPool) and the round-1
// gap-fill file (../denmark/scripts/danish-gapfill-pool-hours.mjs):
// exactly one timetable block, a complete 7-day week (or an explicitly
// reviewed closed-day rule), dated exceptions only from the page, and a
// dated edition window. Their HTML selectors were corrected 2026-12-09
// against live raw HTML fetched on the build VM (Fladså was fixed in
// that round — see ../raw-html-validation-2026-12-09/denmark.md). Each
// parser must still be run against live HTML on Lenovo before relying on
// the wired venue in production. A changed page must throw, never publish
// wrong hours.
//
// Edition window (unless a parser states otherwise): 2026-12-08 →
// 2027-01-31. Re-review before 2027-01-31.
//
// Resilience: parsers throw per venue only. The batch runner
// refreshDanishGapfillRound2Pools() runs every venue through
// tryNordicSource (./nordic-source-resilience.mjs):
// one venue's fetch/parse failure is logged and the batch continues,
// the prior section is kept verbatim with its old checkedAt, and
// assertNordicCoverage refuses to publish when failures exist and
// fresh coverage is < 75% of baseline. checkedAt is stamped on success
// only, never on failure — the app's 3-hour freshness rule
// (src/availability.ts:6 staleMs) depends on that.
//
// Pool facts, contacts, amenities and spa details are NOT returned
// here. Those go via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs). Do not mix the two paths
// without a source-precedence rule.
//
// Round-2 resolutions (see ../../gapfill-2026-12-09/round2/denmark.md):
// - Sorø hours are now OPERATOR-CONFIRMED (Wed 18:00–20:00) — the
//   operator's own "Offentlig Åben" page, fetched 2026-12-09.
// - Fladså hours are read from the operator's own poster IMAGES.
//   The parser pins the poster image URLs: a replaced poster throws.
// - Aarhus Svømmestadion next edition: the operator page now carries
//   dated changes through 16 Jan 2027 (10 Jan closed, 15–16 Jan short
//   course). This parser extends the PR #8 Aarhus edition (validTo
//   2027-01-03) to 2027-01-16; it does not replace the PR #8 parser,
//   it is the next edition of the same venue.
//
// Deliberately NOT built in round 2:
// - Slagelse Svømmehal: live page still HTTP 403 (curl AND browser
//   fetch, 2026-12-09), and the search-index day-by-day timetable now
//   conflicts with the August-2026 summary in round-1 gap-fill §4.1.
//   The 25 m pool is closed for renovation until week 1 2027 (reopens
//   4 Jan 2027). Re-check after 4 Jan 2027 on Lenovo with a fresh
//   capture; do not build a parser on the August summary.
import { load } from "cheerio";
import { assertNordicCoverage, fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

function assertEdition(source, start = editionStart, until = editionUntil) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < start || today > until) throw new Error("Danish gap-fill timetable needs review for the next edition");
}

const regularHours = (label, kind, week, validFrom, validTo, source, extra = {}) => ({ label, kind, week, validFrom, validTo, source, notes: [], ...extra });
const closedDay = (day, kind, label) => ({ from: day, to: day, kind, ...(label ? { label } : {}), intervals: [] });

// Main text of the page: <main> when present, otherwise the whole body
// (WordPress/Umbraco pages vary; the content checks below are what
// make this strict, not the container).
function pageText($) {
  const main = normalized($("main").text());
  return main || normalized($("body").text());
}

// ------------------------------------------------------------------ Sorø
// Sorø Svømmehal / Helsebad, Ringstedvej 18, 4180 Sorø.
// Source: https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/
// (the operator's own "Offentlig Åben" page; helsebad.dk serves the
// same WordPress site over plain HTTP only — https://helsebad.dk/
// returns an empty reply, so the wordpress.com URL is the fetchable
// one. Fetched 2026-12-09.) "Vi har offentlig åben en gang om ugen:
// Onsdag mellem kl. 18-20" — the ONLY public time; all other days
// are closed (reviewed closed-day rule: the page says once a week).
// Prices on the same page (cash only): adult 60 kr, child <12 45 kr,
// baby+adult 85 kr, family 170 kr, student 45 kr, 12-clip 600/450 kr.
// Pool (operator front page): warm-water basin 24×12.5 m, 1.25 m deep,
// 31–33 °C, 2 lanes in public time, max 35 in the water.
// CONFLICT (seed, not adapter): svomning.dk lists "25 m 6 baner" —
// the operator's 24×12.5 m / 2 lanes wins.
// NO catalogue id yet (not in catalog.v1.json, 266 facilities,
// checked 2026-12-09): the id below is PROVISIONAL — do not wire
// until the venue is added to the catalogue.
export const soroPoolUrl = id => id === "dk-soro-svoemmehal" ? "https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/" : undefined;

export function parseSoroPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-soro-svoemmehal") throw new Error("Not a Sorø pool");
  const $ = load(html);
  const text = pageText($);
  if (!text.includes("Sorø Helsebad")) throw new Error("Missing Sorø Helsebad page");
  if (!text.includes("Vi har offentlig åben en gang om ugen:")) throw new Error("Sorø public-opening sentence needs review");
  if (!/Onsdag mellem kl\. 18-20/u.test(text)) throw new Error("Sorø public swim day/time needs review");
  const week = Array.from({ length: 7 }, () => []);
  week[2] = [{ start: 1080, end: 1200 }];
  return { hours: [regularHours("Offentlig åben", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// ---------------------------------------------------------------- Fladså
// Fladså Svømmehal, Mogenstrup Parkvej 10, Mogenstrup, 4700 Næstved.
// Source: https://fladsaahallen.dk/ (operator front page, fetched
// 2026-12-09). The operator publishes hours ONLY as poster images,
// so this parser pins the poster image URLs in the front-page HTML:
// if the regular-hours poster URL disappears or changes, the parser
// throws (the poster is the hours — a new poster may mean new hours).
// Regular hours, read from the poster image
// https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png
// ("Svømmehallen — Offentlige åbningstider. Tjek altid hallens
// forside for ændringer"): Mon 06:30–08:00 + 11:30–12:30;
// Tue 06:30–08:00 + 11:00–17:00; Wed 06:30–08:00 + 11:00–13:00;
// Thu 06:30–08:00 + 11:00–14:00; Fri 06:30–08:00 + 11:00–19:00;
// Sat 06:00–07:00 + 11:00–16:00; Sun 10:00–14:00. This matches the
// saunologist/exa set exactly; danskesvommehaller.dk's Mon/Wed/Thu
// 10:00–13:00 is wrong/stale. Prices on the same poster (seed):
// single child <14 30 kr / adult 40 kr / pensioner 65+ 30 kr;
// 10-trip 250/350/250 kr; annual 900/1,350/900 kr.
// Christmas hours, read from the second poster image
// https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png
// ("Juleåbningstider"): 21–23 Dec 09:00–13:00; 24 Dec 09:00–12:00;
// 25–26 Dec closed; 27–30 Dec 09:00–13:00; 31 Dec + 1 Jan closed;
// 2–3 Jan 09:00–13:00. The Christmas exceptions apply ONLY while the
// Christmas poster is on the front page; if it is absent during
// 21 Dec 2026–3 Jan 2027 the parser throws instead of publishing
// regular hours for Christmas week. The sports hall is closed
// 23 Dec–3 Jan 2027 (poster note) — the swim hall is not.
// "Fyraftensgus" Fridays 17:00–17:40 (50 kr) is inside Friday's
// normal public hours, not extra hours — not counted.
export const fladsaaPoolUrl = id => id === "dk-fladsaa-svoemmehal" ? "https://fladsaahallen.dk/" : undefined;

const fladsaaRegularPoster = "https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png";
const fladsaaChristmasPoster = "https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png";

export function parseFladsaaPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-fladsaa-svoemmehal") throw new Error("Not a Fladså pool");
  const $ = load(html);
  const text = pageText($);
  if (!text.includes("Fladså")) throw new Error("Missing Fladså Hallen page");
  // The poster <img src>s are relative ("/uf/...") on the live page
  // (raw HTML fetched 2026-12-09); resolve them against the page URL
  // before pinning, so a relative src still matches the pinned URL.
  const posterUrls = new Set($("img").toArray().map(node => {
    try {
      return new URL($(node).attr("src") ?? "", "https://fladsaahallen.dk/").href;
    } catch {
      return "";
    }
  }));
  if (!posterUrls.has(fladsaaRegularPoster)) throw new Error("Fladså hours poster changed: the regular-hours poster image is gone");
  const today = dateIn(source, "Europe/Copenhagen");
  const christmasPoster = posterUrls.has(fladsaaChristmasPoster);
  if (!christmasPoster && today >= "2026-12-21" && today <= "2027-01-03") {
    throw new Error("Fladså Christmas poster missing during the Christmas period");
  }
  const week = [
    [{ start: 390, end: 480 }, { start: 690, end: 750 }],
    [{ start: 390, end: 480 }, { start: 660, end: 1020 }],
    [{ start: 390, end: 480 }, { start: 660, end: 780 }],
    [{ start: 390, end: 480 }, { start: 660, end: 840 }],
    [{ start: 390, end: 480 }, { start: 660, end: 1140 }],
    [{ start: 360, end: 420 }, { start: 660, end: 960 }],
    [{ start: 600, end: 840 }],
  ];
  const exceptions = [];
  if (christmasPoster) {
    const christmasDay = (day, intervals) => ({ from: day, to: day, kind: "swim", intervals });
    for (const day of ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2027-01-02", "2027-01-03"]) {
      exceptions.push(christmasDay(day, [{ start: 540, end: 780 }]));
    }
    exceptions.push(christmasDay("2026-12-24", [{ start: 540, end: 720 }]));
    for (const day of ["2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
      exceptions.push(christmasDay(day, []));
    }
  }
  return { hours: [regularHours("Offentlige åbningstider", "swim", week, editionStart, editionUntil, source)], exceptions };
}

// ------------------------------------------- Aarhus Svømmestadion (next edition)
// Aarhus Svømmestadion, Vestergaards Gade 5, 8000 Aarhus C.
// Source: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider
// (Aarhus Kommune, fetched 2026-12-09). NEXT EDITION of the PR #8
// Aarhus adapter (scripts/nordic-public-hours.mjs parseAarhusPool,
// catalogue validTo 2027-01-03): the operator page now carries dated
// changes through 16 Jan 2027, so this edition runs 2026-12-08 →
// 2027-01-16. Normal hours unchanged: Mon–Fri 07:00–14:00 +
// 15:00–21:00; Sat 08:00–17:00; Sun 09:00–17:00. Ticket sales close
// 45 min before close (entry group); out of the pools 20 min before
// close (swim groups). 50 m pool: long course Mon + Thu–Sun, short
// course (split in two) Tue + Wed.
// The parser verifies the "Ændringer" list and the "Juleåbningstider"
// list VERBATIM and throws if any line changes or disappears —
// including the already-past "7. december er der kortbaner" line:
// when the operator removes it, this edition must be re-reviewed.
// Dated changes encoded (all from the page):
// - 7 Dec 2026 (Mon): short course — Kortbane group instead of Langbane.
// - 16, 17, 18, 21 Dec 2026: hall opens 15:00 only (entry 15:00–20:15,
//   swim 15:00–20:40, in the day's normal lane group).
// - Christmas: 23 Dec 09:00–17:00; 24–26 Dec closed; 27–30 Dec
//   09:00–17:00; 31 Dec + 1 Jan closed (day's normal lane group).
// - 10 Jan 2027 (Sat): CLOSED (Midt Øst Cup).
// - 15 + 16 Jan 2027: pool converted to short course (AGF club
//   championships) — Kortbane group instead of Langbane.
// Short-course days are LANE arrangements, not hour changes: the
// intervals move between the Kortbane/Langbane groups, the entry
// group is untouched.
export const aarhusPoolUrl = id => id === "dk-aarhus-svoemmestadion" ? "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider" : undefined;

const aarhusEditionUntil = "2027-01-16";
const aarhusEntryWeek = [
  [{ start: 420, end: 795 }, { start: 900, end: 1215 }],
  [{ start: 420, end: 795 }, { start: 900, end: 1215 }],
  [{ start: 420, end: 795 }, { start: 900, end: 1215 }],
  [{ start: 420, end: 795 }, { start: 900, end: 1215 }],
  [{ start: 420, end: 795 }, { start: 900, end: 1215 }],
  [{ start: 480, end: 975 }],
  [{ start: 540, end: 975 }],
];
const aarhusKortbaneWeek = [
  [],
  [{ start: 420, end: 820 }, { start: 900, end: 1240 }],
  [{ start: 420, end: 820 }, { start: 900, end: 1240 }],
  [],
  [],
  [],
  [],
];
const aarhusLangbaneWeek = [
  [{ start: 420, end: 820 }, { start: 900, end: 1240 }],
  [],
  [],
  [{ start: 420, end: 820 }, { start: 900, end: 1240 }],
  [{ start: 420, end: 820 }, { start: 900, end: 1240 }],
  [{ start: 480, end: 1000 }],
  [{ start: 540, end: 1000 }],
];
// Tue/Wed swim short course (25 m); every other day long course (50 m).
const aarhusSwimLabel = iso => {
  const day = (new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7;
  return day === 1 || day === 2 ? "Kortbane 25 m" : "Langbane 50 m";
};
const aarhusSwimIntervals = (iso, start, end) => ({ from: iso, to: iso, kind: "swim", label: aarhusSwimLabel(iso), intervals: [{ start, end }] });

export function parseAarhusPoolNext(html, source, id) {
  assertEdition(source, editionStart, aarhusEditionUntil);
  if (id !== "dk-aarhus-svoemmestadion") throw new Error("Not an Aarhus Svømmestadion pool");
  const $ = load(html);
  const text = pageText($);
  if (!text.includes("Aarhus Svømmestadion")) throw new Error("Missing Aarhus Svømmestadion page");
  for (const line of [
    "Ændringer:",
    "7. december er der kortbaner",
    "16., 17. og 18. samt 21. december åbner svømmehallen først kl. 15.00",
    "10. januar er svømmehallen lukket pga. Midt Øst Cup",
    "15. og 16. januar er bassinet der omlagt til kortbaner pga. AGF klubmesterskaber.",
    "Normale åbningstider",
    "Mandag-fredag kl. 07.00-14.00 + 15.00-21.00",
    "Lørdag kl. 08.00-17.00",
    "Søndag kl. 09.00-17.00",
    "Juleåbningstider",
    "23. december kl. 9-17",
    "24.-26. december LUKKET",
    "27.-30. december kl. 9-17",
    "31. december LUKKET",
    "1. januar LUKKET",
    "Billetsalget lukker 45 min. før lukketid.",
    "Vi kalder dig op af bassinerne 20 min., inden vi lukker.",
  ]) {
    if (!text.includes(line)) throw new Error(`Aarhus timetable changed: missing "${line}"`);
  }
  const hours = [
    regularHours("Sidste indgang", "entry", aarhusEntryWeek, editionStart, aarhusEditionUntil, source),
    regularHours("Kortbane 25 m", "swim", aarhusKortbaneWeek, editionStart, aarhusEditionUntil, source, { poolLength: 25 }),
    regularHours("Langbane 50 m", "swim", aarhusLangbaneWeek, editionStart, aarhusEditionUntil, source, { poolLength: 50 }),
  ];
  const exceptions = [];
  const entryException = (day, intervals) => ({ from: day, to: day, kind: "entry", intervals });
  // 7 Dec 2026 (Mon): short course.
  exceptions.push({ from: "2026-12-07", to: "2026-12-07", kind: "swim", label: "Kortbane 25 m", intervals: [{ start: 420, end: 820 }, { start: 900, end: 1240 }] });
  exceptions.push(closedDay("2026-12-07", "swim", "Langbane 50 m"));
  // 16, 17, 18, 21 Dec 2026: opens 15:00 only.
  for (const day of ["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-21"]) {
    exceptions.push(entryException(day, [{ start: 900, end: 1215 }]));
    exceptions.push(aarhusSwimIntervals(day, 900, 1240));
  }
  // Christmas: 23 Dec 09:00–17:00; 24–26 Dec closed; 27–30 Dec 09:00–17:00; 31 Dec + 1 Jan closed.
  for (const day of ["2026-12-23", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30"]) {
    exceptions.push(entryException(day, [{ start: 540, end: 975 }]));
    exceptions.push(aarhusSwimIntervals(day, 540, 1000));
  }
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    exceptions.push(closedDay(day, "entry"));
    exceptions.push(closedDay(day, "swim", aarhusSwimLabel(day)));
  }
  // 10 Jan 2027 (Sat): closed (Midt Øst Cup).
  exceptions.push(closedDay("2027-01-10", "entry"));
  exceptions.push(closedDay("2027-01-10", "swim", "Langbane 50 m"));
  // 15 Jan 2027 (Fri) + 16 Jan 2027 (Sat): short course.
  exceptions.push({ from: "2027-01-15", to: "2027-01-15", kind: "swim", label: "Kortbane 25 m", intervals: [{ start: 420, end: 820 }, { start: 900, end: 1240 }] });
  exceptions.push(closedDay("2027-01-15", "swim", "Langbane 50 m"));
  exceptions.push({ from: "2027-01-16", to: "2027-01-16", kind: "swim", label: "Kortbane 25 m", intervals: [{ start: 480, end: 1000 }] });
  exceptions.push(closedDay("2027-01-16", "swim", "Langbane 50 m"));
  return { hours, exceptions };
}

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id, source URL and parser. The Sorø id is PROVISIONAL
// (no catalogue entry yet) and must not be wired until the venue is
// added. The Aarhus entry is the NEXT EDITION of the PR #8 Aarhus
// adapter — when this edition is wired, it replaces that adapter's
// hours (validTo 2027-01-03), it does not run alongside it.
export const gapfillRound2Venues = [
  { id: "dk-soro-svoemmehal", url: "https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/", parse: parseSoroPool },
  { id: "dk-fladsaa-svoemmehal", url: "https://fladsaahallen.dk/", parse: parseFladsaaPool },
  { id: "dk-aarhus-svoemmestadion", url: "https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider", parse: parseAarhusPoolNext },
];

export async function refreshDanishGapfillRound2Pools({
  venues = gapfillRound2Venues,
  download = fetchNordicSource,
  prior = new Map(),
  now = new Date(),
  report = console.warn,
  baseline,
} = {}) {
  const failures = new Map();
  const updated = new Map();
  const checkedAt = now.toISOString();
  for (const venue of venues) {
    const value = await tryNordicSource(`${venue.id} · ${venue.url}`, async () => {
      const html = await download(venue.url);
      return venue.parse(html, { url: venue.url, checkedAt }, venue.id);
    }, { report, failures });
    if (value !== undefined) {
      updated.set(venue.id, { ...value, sources: { hours: { url: venue.url, checkedAt } } });
    }
  }
  const base = baseline ?? [...prior.values()].filter(section => section.hours?.length).length;
  assertNordicCoverage(updated.size, failures.size, base);
  const merged = new Map(prior);
  for (const [id, section] of updated) merged.set(id, section);
  return { updated, merged, failures, refreshed: updated.size };
}
