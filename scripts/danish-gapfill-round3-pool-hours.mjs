// DRAFT — Danish gap-fill status adapters, ROUND 3 (2026-12-08/09).
// Status: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT
// verified against live raw HTML on the Lenovo publisher. The parsers
// below follow the strict, fail-closed contract of the round-1/2
// gap-fill files (../denmark/scripts/danish-gapfill-pool-hours.mjs,
// ../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs):
// dated exceptions only from the page, a dated edition window, and
// throw on incomplete / contradictory / changed data rather than
// publishing a guess. Their selectors are DRAFT, derived from rendered
// page text fetched 2026-12-08/09, not from raw HTML. Each parser must
// be run against live HTML via scripts/source-response.mjs / Playwright
// on Lenovo before the wiring change is merged. A changed page must
// throw, never publish a wrong status.
//
// Round 3 is STATUS adapters, not hours parsers: the three venues
// below have no publishable hours this round (a temp conflict, a
// long closure, a closure with no reopening date), but each has a
// machine-checkable fact that must keep being true. Each parser
// asserts the exact reviewed sentence(s) on the operator's own page
// and returns a status record; if the operator changes the page — a
// temp fix, a reopening announcement — the parser throws, which is
// the re-review signal. Nothing here publishes opening hours.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// (The Lyngby closure itself runs past the window; the CHECK expires,
// not the closure. The status record asserts no reopening date.)
//
// Resilience: parsers throw per venue only. The batch runner
// refreshDanishGapfillRound3Status() runs every venue through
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
// Round-3 resolutions (see ../../gapfill-2026-12-09/round3/denmark.md):
// - Erritsø temp conflict: 27.5 °C (main page) vs 26.5 °C ("Generelt"
//   page) still stands; no third operator source exists. The monitor
//   below requires BOTH values so a fix surfaces as a throw.
// - Lyngby: closure 14 Dec 2026 confirmed in detail (roof 50+ yrs,
//   faulty vapour barriers, condensation, leaks; +2.5 m DKK proposed,
//   total 42 m, council decision pending). The round-2 reopening date
//   1 Sep 2027 is NOT re-confirmed: the operator news page says
//   "cirka 9 måneder" (≈ mid-Sep 2027), "i løbet af 2027". This adapter
//   asserts NO reopening date.
// - Helsingør: still closed, no reopening date. The arena's OWN booking
//   site (halbooking.dk) now confirms the ventilation closure — that is
//   the operator source. The municipality page is STALE (says the arena
//   opened spring 2026, no closure mention) and must not be used.
//
// Deliberately NOT built in round 3:
// - Slagelse Svømmehal: live page still HTTP 403 (curl AND browser
//   fetch, 2026-12-09); a places listing corroborates the Tuesday
//   conflict (05:30–07:30 + 14:00–17:30 vs August summary
//   05:30–08:00 + 13:30–17:30) but it disagrees with round 2's
//   search-index text on the morning end (07:30 vs 07:40). The 25 m
//   pool is closed for renovation until week 1 2027 (reopens 4 Jan
//   2027). Re-check after 4 Jan 2027 on Lenovo with a fresh capture.
// - Sjørring Svømmehal: hours page unchanged (Mon 17:00–17:45 only);
//   the Thursday free-swim day/time is still unknown and the page is
//   known-stale since the 22 Oct 2026 notice. Pool facts recovered
//   (8×20 m, 28.5 °C, sauna, handicap lift, contact) go via the seed.
// - Skansen, Aalborg: 50 m pool temp still unknown after three rounds.
//   Baby swimming is 34 °C (operator) and Bad & Wellness CENTRE hours
//   are operator-confirmed — but centre hours are not pool hours, so
//   no hours adapter is built from them.
// - Hvide Sande "Haw på land": opening still planned 27 Dec 2026; no
//   hours for the new outdoor area published yet. Re-check after 27 Dec.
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
// (WordPress/Umbraco/halbooking pages vary; the content checks below are
// what make this strict, not the container).
function pageText($) {
  const main = normalized($("main").text());
  return main || normalized($("body").text());
}

const statusRecord = (id, state, fields, sources, notes = []) => ({
  status: { id, state, ...fields, sources, notes },
});

// ------------------------------------------------------- Erritsø temp conflict
// Erritsø Idrætscenter, Krogsagervej 40, 7000 Fredericia.
// Main pool page: https://eic.dk/svoemmehal-2/ — "Vandtemperatur 27,5C.
// Lufttemperatur 29,5C." "Generelt" page: https://eic.dk/svoemmehal-generelt/
// — "Vandtemperatur 26,5 C. Lufttemperatur 29C." Both pages agree on
// 25×10 m, 5 lanes, 0.9–3.9 m, saunas in both changing rooms, capacity
// 150. No third operator source states a temp (prices page checked
// 2026-12-09: no temp; no EIC Facebook post states one). The "Generelt"
// page's photos are Apr 2020 uploads while the main page is a newer
// Elementor build — a weak hint the "Generelt" page is older, NOT proof.
// Do NOT publish a single temp; the seed must carry the flagged conflict
// or leave temp null until the operator clarifies (mail@eic.dk).
// This parser takes BOTH pages' HTML (array, [main, generelt]) and
// requires each temp verbatim. If the operator fixes one page, the two
// values converge or one changes — the parser throws, which is the
// re-review signal. It never resolves the conflict itself.
// Hours re-verified 2026-12-09: the round-1 adapter's timetable matches
// both the dedicated hours page (eic.dk/svoemmehal-aabningstider/) and
// the main pool page — no new hours adapter needed.
export const erritsoeTempUrls = id => id === "dk-erritsoe-idraetscenter"
  ? ["https://eic.dk/svoemmehal-2/", "https://eic.dk/svoemmehal-generelt/"]
  : undefined;

export function parseErritsoeTempConflict(htmls, source, id) {
  assertEdition(source);
  if (id !== "dk-erritsoe-idraetscenter") throw new Error("Not an Erritsø pool");
  if (!Array.isArray(htmls) || htmls.length !== 2) throw new Error("Erritsø temp check needs both operator pages");
  const [mainText, genereltText] = htmls.map(html => pageText(load(html)));
  if (!mainText.includes("Svømmehal")) throw new Error("Missing Erritsø main pool page");
  if (!genereltText.includes("Svømmehal")) throw new Error("Missing Erritsø Generelt page");
  if (!/Vandtemperatur\s*27,5\s*C/u.test(mainText)) throw new Error("Erritsø main-page water temp changed — re-review the conflict");
  if (!/Vandtemperatur\s*26,5\s*C/u.test(genereltText)) throw new Error("Erritsø Generelt-page water temp changed — re-review the conflict");
  return statusRecord("dk-erritsoe-idraetscenter", "conflict", {
    mainPageTempC: 27.5,
    genereltPageTempC: 26.5,
    reason: "Operator states 27.5 °C on the main pool page and 26.5 °C on the Generelt page; no single temp may be published until the operator clarifies.",
  }, [
    { url: "https://eic.dk/svoemmehal-2/", checkedAt: source.checkedAt },
    { url: "https://eic.dk/svoemmehal-generelt/", checkedAt: source.checkedAt },
  ], ["Hours re-verified 2026-12-09: round-1 adapter timetable matches both live pages."]);
}

// ------------------------------------------------------------ Lyngby closure
// Lyngby Svømmehal, Lundtoftevej 53a, 2800 Kgs. Lyngby.
// Source: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
// (operator hours page, fetched 2026-12-09). "Lyngby Svømmehal lukker
// den 14. december 2026 pga. tagrenovering." Extended hours 1–13 Dec
// 2026 (Mon/Wed/Fri 06:30–12:00; Tue/Thu 15:00–20:00; Sat/Sun
// 10:00–14:00). Roof over 50 years old; work planned to begin Dec 2026.
// The per-basin tables further down the SAME page are the OLD normal
// hours (page "Published: 2024-09-25") — stale, do not use as hours.
// Operator news page (…/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027,
// published 2025-12-09): hall "nødt til at holde helt lukket fra den
// 14. december 2026 og cirka 9 måneder frem", back "i løbet af 2027".
// Cause: vapour barriers defectively executed, condensation in the roof
// structures, 50-year-old roofs leaking; whole roof structure must be
// renovated. Dagblad 5 Dec 2026: +2.5 m DKK proposed (total 42 m),
// bids over budget, council decision pending; hall and Hal 3 close in turn.
// REOPENING DATE: round 2's "1 Sep 2027" is NOT re-confirmed — it
// appears on neither operator page fetched in round 3. This adapter
// asserts NO reopening date: reopening is unknown. If the operator
// page drops the closure sentence (e.g. a reopening is announced),
// the parser throws — the reopening is never silently published.
export const lyngbyPoolUrl = id => id === "dk-lyngby-svoemmehal"
  ? "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal"
  : undefined;

export function parseLyngbyClosure(html, source, id) {
  assertEdition(source);
  if (id !== "dk-lyngby-svoemmehal") throw new Error("Not a Lyngby pool");
  const text = pageText(load(html));
  if (!text.includes("Åbningstider i Lyngby Svømmehal")) throw new Error("Missing Lyngby hours page");
  if (!text.includes("Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering")) throw new Error("Lyngby closure notice changed — re-review (a reopening may have been announced)");
  return statusRecord("dk-lyngby-svoemmehal", "closed", {
    closedFrom: "2026-12-14",
    closedUntil: null,
    reason: "Roof renovation: roof over 50 years old, faulty vapour barriers, condensation, leaks; whole roof structure must be replaced.",
    reopening: "unknown — operator news page says approx. 9 months from 14 Dec 2026, back in the course of 2027; round-2 date 1 Sep 2027 NOT re-confirmed, do not seed it.",
  }, [{ url: "https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal", checkedAt: source.checkedAt }],
  ["Extended public hours 1–13 Dec 2026 only; per-basin tables on the same page are old normal hours (published 2024-09-25) — stale."]);
}

// --------------------------------------------------------- Helsingør closure
// Helsingør Svømmearena, Borgmester P. Christensens Vej 14, 3000 Helsingør.
// Source: https://helsingor.halbooking.dk/newlook/default.asp?pid=02 — the
// arena's OWN booking site (operator), fetched 2026-12-09, section
// "DRIFTSINFORMATION": "Svømmearenaen har desværre lukket på grund af
// udfordringer med ventilationen. Vi melder ud, når der er klarhed om
// dato for genåbning." Period cards are extended automatically by the
// number of closed days, at reopening. NO reopening date.
// STALE PAGE: the municipality page
// https://www.helsingor.dk/borger/idraets-og-foreningsliv/helsingoer-svoemmearena
// still says the arena "er åbnet i foråret 2026" with no closure mention —
// do not use it as a status source. Club site (svommeklubben.dk) agrees
// ("Svømmehallen er forsat lukket") but is second-hand; the halbooking
// page is the operator source. Closed since 2 Oct 2026 per Helsingør Avis
// (~4 Dec 2026) — that date comes from the newspaper, not from this page.
// If the closure notice disappears or changes, the parser throws — any
// reopening announcement surfaces as re-review, never as silent "open".
export const helsingoerPoolUrl = id => id === "dk-helsingoer-svoemmearena"
  ? "https://helsingor.halbooking.dk/newlook/default.asp?pid=02"
  : undefined;

export function parseHelsingoerClosure(html, source, id) {
  assertEdition(source);
  if (id !== "dk-helsingoer-svoemmearena") throw new Error("Not a Helsingør pool");
  const text = pageText(load(html));
  if (!text.includes("Helsingør Svømmearena")) throw new Error("Missing Helsingør arena page");
  if (!text.includes("Svømmearenaen har desværre lukket på grund af udfordringer med ventilationen.")) throw new Error("Helsingør closure notice changed — re-review (a reopening may have been announced)");
  if (!text.includes("Vi melder ud, når der er klarhed om dato for genåbning.")) throw new Error("Helsingør reopening notice changed — re-review");
  return statusRecord("dk-helsingoer-svoemmearena", "closed", {
    closedFrom: "2026-10-02",
    closedUntil: null,
    reason: "Ventilation challenges (poor indoor climate).",
    reopening: "unknown — operator says it will announce when there is clarity on a reopening date.",
  }, [{ url: "https://helsingor.halbooking.dk/newlook/default.asp?pid=02", checkedAt: source.checkedAt }],
  ["Closed-since date 2026-10-02 comes from Helsingør Avis (~4 Dec 2026), not from this page. Municipality page is stale (says opened spring 2026) — do not use."]);
}

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id, source URL(s) and parser. Erritsø takes TWO pages
// (main + Generelt) so the runner downloads both and passes an array;
// single-URL venues pass one HTML string. All three ids are confirmed
// in catalog.v1.json (checked 2026-12-09).
export const gapfillRound3Venues = [
  { id: "dk-erritsoe-idraetscenter", urls: erritsoeTempUrls("dk-erritsoe-idraetscenter"), parse: parseErritsoeTempConflict },
  { id: "dk-lyngby-svoemmehal", urls: [lyngbyPoolUrl("dk-lyngby-svoemmehal")], parse: parseLyngbyClosure },
  { id: "dk-helsingoer-svoemmearena", urls: [helsingoerPoolUrl("dk-helsingoer-svoemmearena")], parse: parseHelsingoerClosure },
];

export async function refreshDanishGapfillRound3Status({
  venues = gapfillRound3Venues,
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
