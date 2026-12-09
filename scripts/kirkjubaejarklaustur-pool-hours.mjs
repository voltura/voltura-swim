// Kirkjubæjarklaustur — REPLACEMENT for the round-4 module.
// The round-4 module (PDF-derived, Dec 2023 price list: Mon–Sat
// 11:00–19:00, Sun closed) is SUPERSEDED by a newer dated operator
// source and must NOT be wired.
//
// New source (official, klaustur.is = Skaftárhreppur), news 30 Oct 2026,
// fetched direct 2026-12-08 23:02 UTC:
//   https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/vetraropnunartimi-i-ithrottamidstodinni
//   "Frá og með mánudeginum 2. nóvember verður opið í
//   íþróttamiðstöðinni alla daga vikunnar frá kl. 10:00 - 19:00 í
//   sundlaug en til kl. 20:00 í ræktarsalinn."
// Corroborated by the live facility page (same domain, fetched
// 2026-12-08): "Opnunartími alla daga frá klukkan 10:00 til klukkan
// 19:00" / "Opening hours every day 10:00 - 19:00".
//
// RESOLVED in round 5: pool open EVERY day 10:00–19:00 (gym to 20:00)
// from 2 Nov 2026. The Dec 2023 PDF's Sunday-closed rule is dead —
// the operator's newest notice opens Sundays too, and opens an hour
// earlier (10:00 vs 11:00). The round-3 "live page" version
// (Mon–Fri 07:00–20:00, Sat–Sun 10:00–18:00) and the 2022 news
// (Mon–Fri 12:00–19:00, Sat 14:00–19:00, Sun closed) stay superseded.
// The sudurlif.is mirror ("Vetraropnun: Opið alla daga: 11:00-19:00")
// still carries the old 11:00 open — stale, do not use.
//
// Phone conflict RESOLVED: 487 4840 is the main number (30 Oct 2026
// notice footer + 30 Jan 2026 notice); 487 4656 is the sports-hall
// rental line ("Hægt er að leigja tíma í íþróttasal ... s. 487 4656"
// on the facility page). sundlaugar.is lists 487 4656 /
// itrottamidstod@klaustur.is. Main email klaustur@klaustur.is.
// 2026 prices (sundlaugar.is, operator tariff): adult 16+ 2,000 kr,
// children 7–15 390 kr (2023 PDF prices 1,100/300 kr are dead).
// Admission stops 30 min before close; out 30 min after. Under-10s
// only with a swimmer 15+. Address Klausturvegur 4, 880
// Kirkjubæjarklaustur. Christmas 2026 unpublished.
//
// Validation status: the parser takes the news page's extracted text
// and asserts the dated-notice fragment verbatim (date guard + hours
// fragment, both as substrings of the normalised text — the notice is
// one paragraph split across lines in extraction). Validate against
// raw HTML on the Lenovo before relying on it in production; the refresh
// fetches the NEWS page, not the Dec 2023 PDF. Wired into
// scripts/prepare-nordic-catalogue.mjs. No merge.

import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  interval, normalized, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const kirkjubaejarklausturNewsUrl = "https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/vetraropnunartimi-i-ithrottamidstodinni";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const kirkjubaejarklausturPools = {
  kirkjubaejarklaustur: { url: kirkjubaejarklausturNewsUrl },
};

export const isKirkjubaejarklausturPool = slug => Object.hasOwn(kirkjubaejarklausturPools, slug);

// Captured fragments, operator news 30 Oct 2026 (fetched 2026-12-08
// 23:02 UTC). The date fragment is a provenance guard: a notice from
// any other date cannot be mistaken for this one.
const DATE_FRAGMENT = "Frá og með mánudeginum 2. nóvember";
const HOURS_FRAGMENT = "alla daga vikunnar frá kl. 10:00 - 19:00 í sundlaug en til kl. 20:00 í ræktarsalinn";

export function parseKirkjubaejarklausturPool(pageText, source, slug) {
  checkEdition(source);
  if (!isKirkjubaejarklausturPool(slug)) throw new Error("Unknown Kirkjubæjarklaustur pool: " + slug);
  if (typeof pageText !== "string" || !/kirkjubæjarklaustur/iu.test(normalized(pageText))) {
    throw new Error("Unexpected Kirkjubæjarklaustur page text (missing Kirkjubæjarklaustur header)");
  }
  const flat = normalized(pageText);
  if (!flat.includes(normalized(DATE_FRAGMENT))) {
    throw new Error("Missing captured Kirkjubæjarklaustur notice line: " + DATE_FRAGMENT);
  }
  if (!flat.includes(normalized(HOURS_FRAGMENT))) {
    throw new Error("Missing captured Kirkjubæjarklaustur notice line: " + HOURS_FRAGMENT);
  }
  // Extract the pool interval from the asserted fragment (strict:
  // the regex only matches the exact "frá kl. HH:MM - HH:MM í sundlaug"
  // wording, so a reworded notice throws instead of publishing a guess).
  const match = /frá kl\. (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) í sundlaug/u.exec(flat);
  if (!match) throw new Error("Unrecognised Kirkjubæjarklaustur winter hours fragment");
  const slots = [interval(`${match[1]} - ${match[2]}`)];
  // "alla daga vikunnar" — all 7 days.
  const week = buildWeek([{ indexes: [0, 1, 2, 3, 4, 5, 6], slots }]);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// NOTE: the refresh loop fetches HTML; the wiring step must fetch the
// NEWS page above and pass its extracted text to
// parseKirkjubaejarklausturPool — NOT the Dec 2023 PDF (round-4 module).
export function kirkjubaejarklausturVenuesForRefresh() {
  return Object.entries(kirkjubaejarklausturPools).map(([slug, { url }]) => ({
    slug, url, parse: (pageText, source, id) => parseKirkjubaejarklausturPool(pageText, source, id),
  }));
}
