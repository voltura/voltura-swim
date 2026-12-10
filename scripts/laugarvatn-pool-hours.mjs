// Laugarvatn (municipal pool, not Fontana) — PDF-derived asserted table.
// Source: https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf
// ("Vetraropnunartími", autumn 2026). Captured 2026-12-08.
//
// The source is a PDF, so this module does NOT parse HTML: it takes the
// PDF's extracted text and requires the captured winter day-lines to be
// present exactly as a multiset (any changed, missing or extra line
// throws), then returns the week built from those lines. The fixture in
// the test file is the real extracted text (pdftotext -layout, 2026-12-09).
//
// Raw-HTML validation 2026-12-09: the real PDF does NOT carry the
// full-form lines captured in round 2 ("Mánudaga - fimmtudaga 13:00 -
// 21:00"). It carries abbreviated hour-only lines, in Icelandic AND
// English, in two columns (pool | gym):
//   "Mán-Fim: 13 - 21" / "Mon-Thu: 13-21" (pool), "Mán-Fim: 10 - 22"
//   (gym), "Fös: 13-18" / "Fös: 10-18", "Lau: 10-18" (both),
//   "Sun: 13-18" (both). The parser below matches that shape. The
// multiset check is layout-tolerant (columns may arrive as separate
// cells or merged on one line) but still strict: counts matter, so a
// changed hour in either column throws.
// Extractor note: the refresh extractor (unpdf on the Lenovo) may lay
// the two columns out differently from pdftotext -layout. If its text
// does not keep each day-line recognisable, this parser throws instead
// of publishing — validate the unpdf extraction before wiring.
//
// Winter (pool): Mon–Thu 13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00,
// Sun 13:00–18:00. Winter (gym): Mon–Thu 10:00–22:00, Fri 10:00–18:00,
// Sat 10:00–18:00, Sun 13:00–18:00. This supersedes the old pattern on
// south.is / visiticeland / Ferdalag (Mon–Thu 14:00–21:00, Fri
// 14:00–18:00, Sat 13:00–18:00); sundlaugar.is agrees with the PDF.
// sundlaugar.is gym winter says Sat–Sun 13:00–18:00 — PDF says Sat
// 10:00–18:00, PDF wins.
// Summer (news 2 Jun 2026): pool+gym Mon–Thu 09:00–21:00, Fri–Sun
// 10:00–18:00 (sundlaugar.is: summer 1 Jun–11 Aug). Summer is NOT in
// this PDF, so there is no summer guard here — summer is outside the
// edition window.
// Facilities: 25 m outdoor, 3 hot tubs, steam bath, cold tub, gym,
// sports hall; built 1992, part of university sports facility; phone
// 480 3041, kristbjorg@blaskogabyggd.is. Christmas 2026 unpublished.
//
// Validation status: raw-HTML validated 2026-12-09 (real PDF text).
// Not wired (2026-12-09): see scripts/iceland-pool-hours-registry.mjs
// for the unwired list. No merge.

import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  normalized, parseWeekdayLine, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const laugarvatnPdfUrl = "https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const laugarvatnPools = {
  laugarvatn: { url: laugarvatnPdfUrl },
  "laugarvatn-gym": { url: laugarvatnPdfUrl },
};

export const isLaugarvatnPool = slug => Object.hasOwn(laugarvatnPools, slug);

// Published winter weeks, as full-form lines (same hours as the PDF's
// abbreviated lines — verified by the multiset check below).
const WINTER_LINES = {
  laugarvatn: [
    "Mánudaga - fimmtudaga 13:00 - 21:00",
    "Föstudaga 13:00 - 18:00",
    "Laugardaga 10:00 - 18:00",
    "Sunnudaga 13:00 - 18:00",
  ],
  "laugarvatn-gym": [
    "Mánudaga - fimmtudaga 10:00 - 22:00",
    "Föstudaga 10:00 - 18:00",
    "Laugardaga 10:00 - 18:00",
    "Sunnudaga 13:00 - 18:00",
  ],
};

// One abbreviated day-line in the PDF, Icelandic or English, hour-only:
// "Mán-Fim: 13 - 21", "Fös: 13-18", "Mon-Thu: 13-21", "Fri: 13-18".
const DAY_CELL_RE = /(Mán-Fim|Fös|Lau|Sun|Mon-Thu|Fri|Sat):\s*(\d{1,2})\s*[-–—]\s*(\d{1,2})/gu;
const LABEL_TO_DAYS = {
  "Mán-Fim": "Mon-Thu", "Fös": "Fri", "Lau": "Sat", "Sun": "Sun",
  "Mon-Thu": "Mon-Thu", "Fri": "Fri", "Sat": "Sat",
};

// Canonical day-lines expected in the extracted text (both languages,
// both columns). Counts matter: the Saturday and Sunday lines are
// identical for pool and gym, so each must appear twice per language.
const EXPECTED_DAY_CELLS = [
  "Mon-Thu:13-21", "Mon-Thu:13-21", // IS pool + EN pool
  "Mon-Thu:10-22", "Mon-Thu:10-22", // IS gym + EN gym
  "Fri:13-18", "Fri:13-18", // IS pool + EN pool
  "Fri:10-18", "Fri:10-18", // IS gym + EN gym
  "Sat:10-18", "Sat:10-18", "Sat:10-18", "Sat:10-18", // pool + gym, IS + EN
  // Sunday appears once per column only: the Icelandic abbreviation
  // ("Sun") is identical to the English one, so the PDF has no
  // separate English Sunday row.
  "Sun:13-18", "Sun:13-18", // pool + gym
];

// Split extracted text into cells: one text line, split on wide gaps
// (the two-column layout), then normalised. A merged one-line layout
// still yields its day-lines via the unanchored match below.
function pdfCells(text) {
  const cells = [];
  for (const rawLine of String(text).split(/\n/u)) {
    for (const part of rawLine.split(/ {3,}|\t/u)) {
      const cell = normalized(part);
      if (cell) cells.push(cell);
    }
  }
  return cells;
}

function assertPdfDayCells(text) {
  const cells = pdfCells(text);
  if (!cells.includes("Sundlaug - Swimming pool") || !cells.includes("Rækt - Gym")) {
    throw new Error("Unexpected Laugarvatn PDF text (missing pool/gym column headers)");
  }
  const found = [];
  for (const cell of cells) {
    for (const match of cell.matchAll(DAY_CELL_RE)) {
      found.push(`${LABEL_TO_DAYS[match[1]]}:${+match[2]}-${+match[3]}`);
    }
  }
  const expected = [...EXPECTED_DAY_CELLS].sort();
  const actual = found.sort();
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error("Unexpected Laugarvatn PDF day cells: " + JSON.stringify(actual));
  }
}

export function parseLaugarvatnPool(pdfText, source, slug) {
  checkEdition(source);
  if (!isLaugarvatnPool(slug)) throw new Error("Unknown Laugarvatn pool: " + slug);
  if (typeof pdfText !== "string" || !/vetraropnunartími/iu.test(normalized(pdfText))) {
    throw new Error("Unexpected Laugarvatn PDF text (missing Vetraropnunartími header)");
  }
  assertPdfDayCells(pdfText);
  const week = buildWeek(WINTER_LINES[slug].map(line => parseWeekdayLine(line)));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// NOTE: the refresh loop fetches HTML; the wiring step must fetch this
// PDF and pass its extracted text to parseLaugarvatnPool.
export function laugarvatnVenuesForRefresh() {
  return Object.entries(laugarvatnPools).map(([slug, { url }]) => ({
    slug, url, parse: (pdfText, source, id) => parseLaugarvatnPool(pdfText, source, id),
  }));
}
