// DRAFT — Danish gap-fill status adapters, ROUND 5 (2026-12-09).
// Status: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT
// verified against live raw HTML on the Lenovo publisher. The parser
// below follows the strict, fail-closed contract of the round-1/2/3/4
// gap-fill files (../denmark/scripts/danish-gapfill-pool-hours.mjs,
// ../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs,
// ../round3/denmark/scripts/danish-gapfill-round3-pool-hours.mjs,
// ../round4/denmark/scripts/danish-gapfill-round4-pool-hours.mjs):
// dated exceptions only from the page, a dated edition window, and
// throw on incomplete / contradictory / changed data rather than
// publishing a guess. Its selectors are DRAFT, derived from the
// operator's raw HTML fetched 2026-12-09, not from a Lenovo capture.
// The parser must be run against live HTML via
// scripts/source-response.mjs / Playwright on Lenovo before the wiring
// change is merged. A changed page must throw, never publish a wrong
// status.
//
// Round 5 is a STATUS adapter (watch), not a hours parser: Lyngby is
// closed until 1 Sep 2027, so there are no publishable hours — but the
// operator has now published an expected reopening date, and that date
// is a machine-checkable fact that must keep being true. The parser
// asserts the exact reviewed sentences on the operator's own hours
// page and returns a status record; if the operator changes the page —
// a slip, an earlier opening, a withdrawn date — the parser throws,
// which is the re-review signal. Nothing here publishes opening hours.
//
// Edition window: 2026-12-09 → 2027-01-31. Re-review before 2027-01-31.
// (The Lyngby closure itself runs past the window; the CHECK expires,
// not the venue. The reopening date 1 Sep 2027 is outside the window —
// the check asserts the operator still states it, it does not assert
// the hall has reopened.)
//
// Resilience: the parser throws per venue only. The batch runner
// refreshDanishGapfillRound5Status() runs every venue through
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
// Round-5 resolutions (see ../../gapfill-2026-12-09/round5/denmark.md):
// - Lyngby: RESOLVED (operator-published) — hours page, "Lukkedage
//   2026/2027": "svømmehallen lukker den 14. december 2026 grundet
//   tagrenovering. Svømmehallen forventes at åbne 1. september 2027."
//   (raw HTML, curl 2026-12-09). The round-3 Lyngby closure adapter
//   asserted the closure with NO reopening date; this round-5 parser
//   SUPERSEDES it when wiring — do not wire both as separate Lyngby
//   entries. The +2.5 m DKK council decision is STILL NOT FOUND: the
//   5 Nov 2026 Kultur- og Fritidsudvalget case proves only the
//   ORIGINAL anlægsbevilling, not the extra money. Do not infer
//   funding resolved from the reopening date.
// - Erritsø: temp conflict re-verified live, unchanged (27.5 vs
//   26.5 °C). No third operator source, no clarification. Round-3
//   monitor remains the live guard. No new adapter.
// - Helsingør: still closed, no reopening date (operator booking site
//   re-verified verbatim 2026-12-09). NEW: Helsingør Avis 4 Dec 2026
//   confirms closure, ventilation tests pass requirements — still no
//   date. Round-3 closure adapter re-verified. No new adapter.
// - Sjørring: hours page unchanged (Mon 17:00–17:45 only); Thursday
//   free-swim day/time still unknown. Round-4 watch stands.
// - Aarhus: no next edition published yet; the operator page still
//   lists changes only through 16 Jan 2027. No adapter — the
//   "Ændringer" list sheds past dates, so asserting on it would throw
//   spuriously. Re-check after 16 Jan 2027.
// - Hvide Sande: opening still planned 27 Dec 2026 (project page
//   re-fetched 2026-12-09, unchanged). Round-4 pre-opening adapter
//   stands. Re-check after 27 Dec 2026.
// - Slagelse: live day-by-day hours page still HTTP 403 (curl,
//   2026-12-09). 25 m pool closed until week 1 2027. No parser.
//   Re-check after 4 Jan 2027 on Lenovo with a fresh capture.
// - Skansen: 50 m temp still unknown after five rounds — operator
//   only (info@oplevskansen.dk). No adapter (centre hours ≠ pool
//   hours).
import { load } from "cheerio";
import { assertNordicCoverage, fetchNordicSource, tryNordicSource } from "../../../denmark/scripts/nordic-source-resilience.mjs";

const editionStart = "2026-12-09";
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

// --------------------------------- Lyngby closure + reopening date
// Lyngby Svømmehal, Lundtoftevej 53, 2800 Kgs. Lyngby.
// Source: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
// (operator hours page, raw HTML fetched via curl 2026-12-09). Section
// "Lukkedage 2026/2027": "svømmehallen lukker den 14. december 2026
// grundet tagrenovering. Svømmehallen forventes at åbne 1. september
// 2027." The body text carries the same closure in a second wording
// ("Lyngby Svømmehal lukker den 14. december 2026 pga.
// tagrenovering", roof 50+ years old, work planned to begin Dec 2026).
// Extended hours 1–13 Dec 2026 (Mon/Wed/Fri 06:30–12:00; Tue/Thu
// 15:00–20:00; Sat/Sun 10:00–14:00) are deliberately NOT asserted: they
// expire on 13 Dec and asserting them would throw spuriously after
// that date. The per-basin tables further down the SAME page are still
// the OLD normal hours (page "Published: 2024-09-25") — stale, do not
// use as current hours, and are not asserted here.
// The operator news page (…/nyheder/renovering-af-tag-i-lyngby-
// svoemmehal-2026-2027, published 2025-12-09) still says only "cirka
// 9 måneder" / "i løbet af 2027" — the hours page is now the more
// precise source, and the two are consistent.
// Funding caveat: the +2.5 m DKK council decision has NOT been found.
// Kultur- og Fritidsudvalget 5 Nov 2026 punkt 8 proves only the
// ORIGINAL anlægsbevilling for the roofs. The 5 Dec 2026 Dagblad
// article said the contract cannot be signed without the council
// decision on the extra money. The operator publishing an expected
// reopening date is consistent with funding being resolved, but it is
// NOT a decision document — do not treat this parser as proof the
// funding is granted. If the date slips or is withdrawn, the parser
// throws, which is the re-review signal.
// This parser SUPERSEDES the round-3 Lyngby closure adapter
// (parseLyngbyClosure, which asserted the closure with no reopening
// date). Its "pga. tagrenovering" sentence still appears on the page,
// so the round-3 parser still passes — but the two must NOT both be
// wired as separate Lyngby entries; wire this one instead.
// Catalogue id dk-lyngby-svoemmehal confirmed.
export const lyngbyPoolUrl = id => id === "dk-lyngby-svoemmehal"
  ? "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal"
  : undefined;

export function parseLyngbyClosureReopening(html, source, id) {
  assertEdition(source);
  if (id !== "dk-lyngby-svoemmehal") throw new Error("Not a Lyngby pool");
  const text = pageText(load(html));
  if (!text.includes("Åbningstider i Lyngby Svømmehal")) throw new Error("Missing Lyngby hours page");
  if (!text.includes("lukker den 14. december 2026")) throw new Error("Lyngby closure notice changed — re-review (the closure may have been lifted or moved)");
  if (!text.includes("forventes at åbne 1. september 2027")) throw new Error("Lyngby reopening date changed — re-review (the expected 1 Sep 2027 reopening may have slipped, moved earlier, or been withdrawn)");
  return statusRecord("dk-lyngby-svoemmehal", "closed", {
    closedFrom: "2026-12-14",
    expectedReopening: "2027-09-01",
    reason: "Roof renovation (roof 50+ years old); hall closed from 14 Dec 2026, operator expects reopening 1 Sep 2027.",
    hours: "unknown — no public hours for the reopened hall published yet.",
  }, [{ url: "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal", checkedAt: source.checkedAt }],
  ["Reopening date is the operator's expectation, not a guarantee — and it is NOT proof the +2.5 m DKK council decision was made (no decision document found as of 2026-12-09). Re-check after 1 Sep 2027 whether the hall actually reopened and what its hours are."]);
}

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id, source URL and parser.
export const gapfillRound5Venues = [
  { id: "dk-lyngby-svoemmehal", urls: [lyngbyPoolUrl("dk-lyngby-svoemmehal")], parse: parseLyngbyClosureReopening },
];

export async function refreshDanishGapfillRound5Status({
  venues = gapfillRound5Venues,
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
