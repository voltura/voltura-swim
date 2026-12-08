// DRAFT — Danish gap-fill status adapters, ROUND 4 (2026-12-08/09).
// Status: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT
// verified against live raw HTML on the Lenovo publisher. The parsers
// below follow the strict, fail-closed contract of the round-1/2/3
// gap-fill files (../denmark/scripts/danish-gapfill-pool-hours.mjs,
// ../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs,
// ../round3/denmark/scripts/danish-gapfill-round3-pool-hours.mjs):
// dated exceptions only from the page, a dated edition window, and
// throw on incomplete / contradictory / changed data rather than
// publishing a guess. Their selectors are DRAFT, derived from rendered
// page text fetched 2026-12-08/09, not from raw HTML. Each parser must
// be run against live HTML via scripts/source-response.mjs / Playwright
// on Lenovo before the wiring change is merged. A changed page must
// throw, never publish a wrong status.
//
// Round 4 is STATUS adapters (watches), not hours parsers: the two
// venues below have no publishable hours this round (a not-yet-open
// outdoor area, a hours page known to be missing its Thursday free
// swim), but each has a machine-checkable fact that must keep being
// true. Each parser asserts the exact reviewed sentence(s) on the
// operator's own page and returns a status record; if the operator
// changes the page — an opening, a slip, Thursday hours appearing —
// the parser throws, which is the re-review signal. Nothing here
// publishes opening hours.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// (The Hvide Sande opening is 27 Dec 2026, inside the window; the
// CHECK expires 31 Jan 2027, not the venue. The Sjørring watch has no
// expiry of its own — the check expires, the unknown Thursday does not.)
//
// Resilience: parsers throw per venue only. The batch runner
// refreshDanishGapfillRound4Status() runs every venue through
// tryNordicSource (../../../denmark/scripts/nordic-source-resilience.mjs):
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
// Round-4 resolutions (see ../../gapfill-2026-12-09/round4/denmark.md):
// - Hvide Sande "Haw på land": opening still planned 27 Dec 2026; no
//   hours for the new outdoor area published yet. The pre-opening
//   assertion below watches the project page.
// - Sjørring: hours page re-verified unchanged (Mon 17:00–17:45 only);
//   Thursday free-swim day/time still unknown since the 22 Oct 2026
//   notice. The watch below requires the exact Monday line and no
//   Thursday hours line, so Thursday hours appearing throws.
// - Erritsø: temp conflict now DATED via Wayback — main page 27.5 °C
//   since at least Jun 2020; "Generelt" page 28 °C (≤2021–2022) →
//   26.5 °C in an edit dated 19 Jan 2023, the same day both pages were
//   edited minutes apart. Three values over time; the live 27.5 vs
//   26.5 conflict has coexisted since 19 Jan 2023. No new adapter:
//   the round-3 monitor remains the live guard (it requires 27.5 on
//   the main page AND 26.5 on the "Generelt" page and throws on change).
// - Slagelse: live page still HTTP 403; Wayback has ONE snapshot of
//   the day-by-day hours page (20 Jan 2026, Tue 05:30–07:40 +
//   14:00–17:30 — corroborates round 2's search-index text, refutes
//   the places listing's 07:30), but it predates the August 2026
//   hours change and the August summary has no snapshots, so no
//   parser can be built from it. Re-check after 4 Jan 2027 on Lenovo.
// - Skansen: 50 m temp still unknown after four rounds; the
//   "Svømmeland" tourism page is the same venue under its old name
//   and also states no temp. No adapter (centre hours ≠ pool hours).
// - Helsingør / Lyngby: round-3 closure adapters re-verified
//   unchanged 2026-12-09 (same sentences, same pages). DM Kortbane
//   officially moved to Gladsaxe (SvømDanmark 6 Dec 2026). Lyngby
//   council decision on the +2.5 m DKK NOT found anywhere as of
//   8 Dec — do not assume funding granted. No new adapters.
// - Aarhus: no next edition published yet; the operator page still
//   lists changes only through 16 Jan 2027. No adapter — the
//   "Ændringer" list sheds past dates, so asserting on it would throw
//   spuriously. Re-check after 16 Jan 2027.
import { load } from "cheerio";
import { assertNordicCoverage, fetchNordicSource, tryNordicSource } from "../../../denmark/scripts/nordic-source-resilience.mjs";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

function assertEdition(source, start = editionStart, until = editionUntil) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < start || today > until) throw new Error("Danish gap-fill status needs review for the next edition");
}

// Main text of the page: <main> when present, otherwise the whole body
// (WordPress/Umbraco pages vary; the content checks below are what make
// this strict, not the container).
function pageText($) {
  const main = normalized($("main").text());
  return main || normalized($("body").text());
}

const statusRecord = (id, state, fields, sources, notes = []) => ({
  status: { id, state, ...fields, sources, notes },
});

// ------------------------------------------- Hvide Sande "Haw på land" watch
// Hvide Sande Svømmehal, Parallelvej 2, 6960 Hvide Sande.
// Source: https://hvidesandehallen.dk/haw-paa-land/ (operator project
// page, fetched 2026-12-09). Timeline: first sod May 2026, build
// May–Dec 2026, "27. december 2026 — Forventet åbning". "Med første
// spadestik i maj 2026 forventer vi at kunne fylde de nye bassiner op
// ved nytårstid i slutningen af året." Facilities: outdoor warm-water
// pool (50 m²), cold-water "årstidernes bassin", gus-sauna 35–40 people
// (district heating + electric ovens, ~25,000 kWh/year saved). Contact
// for the project: chairman Jens Ole Engberg Pedersen, tel. 23 29 95 55.
// The indoor hall is closed for the works 16 Nov–26 Dec 2026 and there
// is a New Year swim 31 Dec + 1 Jan 11:00–14:00 (round 1, German hours
// page) — that is the INDOOR hall, not this page, and is NOT asserted
// here. NO public hours for the new outdoor area have been published
// yet. This parser asserts the expected-opening timeline entry only.
// If the page changes — the area opens, the date slips, or outdoor
// hours are published — the parser throws, which is the re-review
// signal. It never publishes hours for the outdoor area.
// Catalogue id dk-hvide-sande-svoemmehal confirmed (25 m / 6 lanes).
export const hvideSandePoolUrl = id => id === "dk-hvide-sande-svoemmehal"
  ? "https://hvidesandehallen.dk/haw-paa-land/"
  : undefined;

export function parseHvideSandePreOpening(html, source, id) {
  assertEdition(source);
  if (id !== "dk-hvide-sande-svoemmehal") throw new Error("Not a Hvide Sande pool");
  const text = pageText(load(html));
  if (!text.includes("Haw på land")) throw new Error("Missing Hvide Sande Haw på land page");
  if (!text.includes("27. december 2026")) throw new Error("Hvide Sande expected-opening date changed — re-review (the outdoor area may have opened or slipped)");
  if (!text.includes("Forventet åbning")) throw new Error("Hvide Sande opening timeline changed — re-review");
  if (!text.includes("maj–december 2026") && !text.includes("maj-december 2026")) throw new Error("Hvide Sande build-period timeline changed — re-review");
  return statusRecord("dk-hvide-sande-svoemmehal", "pre-opening", {
    expectedOpening: "2026-12-27",
    opened: false,
    reason: "Outdoor warm-water pool, cold-water 'årstidernes bassin' and gus-sauna (35–40 people) under construction May–Dec 2026; opening expected 27 Dec 2026.",
    hours: "unknown — no public hours for the new outdoor area published yet.",
  }, [{ url: "https://hvidesandehallen.dk/haw-paa-land/", checkedAt: source.checkedAt }],
  ["Re-check after 27 Dec 2026 whether the outdoor area opened on schedule and what its public hours are. Indoor hall closed for the works 16 Nov–26 Dec 2026; New Year swim 31 Dec + 1 Jan 11:00–14:00 (round 1)."]);
}

// ------------------------------------------------- Sjørring Thursday watch
// Sjørring Svømmehal, Sjørring Idræts- og Kulturcenter (sjoerringcenter.dk).
// NO catalogue id — the venue is not in catalog.v1.json.
// Source: https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal
// (operator hours page, fetched 2026-12-09; the site is JS-rendered,
// so the captured text is rendered text, not raw HTML). The page lists
// ONLY "Mandag: Off. svømning 17:00- 17:45 pris 20 kr. pr. gang." as
// public swim, plus Tue 11:00–12:00 senior swimming (SGF) and Sun
// 10:00–12:00 football / 12:00–14:00 handball members (member-only).
// Pool facts on the same page: "8x20 m. bassin med 28,5 grader varmt
// vand", sauna by the changing rooms, handicap lift in pool hall +
// changing rooms. Contact: tel. +45 97 97 12 17, sjoerring-hallen@mail.dk.
// The 22 Oct 2026 notice ("Fri svømning starter igen torsdag i uge 43")
// still has NO day/time anywhere — not on this page, not on the centre's
// front page, not in search. The sportogfitness.dk "Bemanding i uge 43"
// Thu 16:00–18:00 is STAFFING, not pool hours. This parser is a WATCH,
// not an hours parser: it requires the exact Monday public-swim line
// and requires NO "Torsdag:" hours line. If Thursday hours appear (or
// the Monday line changes), it throws — the Thursday time surfacing is
// the re-review signal, and "Mon only" is never published as hours,
// because the page is known-stale since the 22 Oct 2026 notice.
export const sjoerringPoolUrl = id => id === "dk-sjoerring-svoemmehal"
  ? "https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal"
  : undefined;

export function parseSjoerringThursdayWatch(html, source, id) {
  assertEdition(source);
  if (id !== "dk-sjoerring-svoemmehal") throw new Error("Not a Sjørring pool");
  const text = pageText(load(html));
  if (!text.includes("Svømmehal")) throw new Error("Missing Sjørring pool page");
  if (!text.includes("8x20 m. bassin med 28,5 grader varmt vand")) throw new Error("Sjørring pool-facts line changed — re-review");
  if (!text.includes("Mandag: Off. svømning 17:00- 17:45 pris 20 kr. pr. gang.")) throw new Error("Sjørring Monday public-swim line changed — re-review");
  if (/Torsdag\s*:/u.test(text)) throw new Error("Sjørring Thursday hours appeared — re-review (the Thursday free-swim time may finally be published)");
  return statusRecord("dk-sjoerring-svoemmehal", "watch", {
    publicSwimAsListed: "Monday 17:00–17:45 only (20 kr)",
    thursdayFreeSwim: "unknown — 22 Oct 2026 notice says free swim restarts Thursday in week 43, but no day/time is published anywhere.",
    reason: "Hours page is known-stale since the 22 Oct 2026 notice; 'Mon only' must never be published as the venue's hours.",
  }, [{ url: "https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal", checkedAt: source.checkedAt }],
  ["Pool 8×20 m, 28.5 °C, sauna, handicap lift (operator page). Needs a Facebook/notice-board check or a phone call (+45 97 97 12 17) for the Thursday time. No catalogue id."]);
}

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id (Sjørring has none — it is not in catalog.v1.json — so
// its id is the watch id only and must NOT be used as a catalogue id
// until a seed entry is created), source URL and parser.
export const gapfillRound4Venues = [
  { id: "dk-hvide-sande-svoemmehal", urls: [hvideSandePoolUrl("dk-hvide-sande-svoemmehal")], parse: parseHvideSandePreOpening },
  { id: "dk-sjoerring-svoemmehal", urls: [sjoerringPoolUrl("dk-sjoerring-svoemmehal")], parse: parseSjoerringThursdayWatch },
];

export async function refreshDanishGapfillRound4Status({
  venues = gapfillRound4Venues,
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
    const value = await tryNordicSource(`${venue.id} · ${venue.urls.join(" + ")}`, async () => {
      const htmls = [];
      for (const url of venue.urls) htmls.push(await download(url));
      const input = htmls.length === 1 ? htmls[0] : htmls;
      return venue.parse(input, { url: venue.urls[0], checkedAt }, venue.id);
    }, { report, failures });
    if (value !== undefined) {
      updated.set(venue.id, { ...value, sources: { status: { url: venue.urls[0], checkedAt } } });
    }
  }
  const base = baseline ?? [...prior.values()].filter(section => section.status).length;
  assertNordicCoverage(updated.size, failures.size, base);
  const merged = new Map(prior);
  for (const [id, section] of updated) merged.set(id, section);
  return { updated, merged, failures, refreshed: updated.size };
}
