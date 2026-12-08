// Laugarvatn (municipal pool, not Fontana) — PDF-derived asserted table.
// Source: https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf
// ("Vetraropnunartími", autumn 2026). Captured 2026-12-08.
//
// The source is a PDF, so this module does NOT parse HTML: it takes the
// PDF's extracted text, requires the captured winter rows to be present
// verbatim (any changed row throws), and returns the week built from
// those rows. The fixture in the test file is the captured PDF text.
//
// Winter (pool): Mon–Thu 13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00,
// Sun 13:00–18:00. Winter (gym): Mon–Thu 10:00–22:00, Fri 10:00–18:00,
// Sat 10:00–18:00, Sun 13:00–18:00. This supersedes the old pattern on
// south.is / visiticeland / Ferdalag (Mon–Thu 14:00–21:00, Fri
// 14:00–18:00, Sat 13:00–18:00); sundlaugar.is agrees with the PDF.
// sundlaugar.is gym winter says Sat–Sun 13:00–18:00 — PDF says Sat
// 10:00–18:00, PDF wins.
// Summer (news 2 Jun 2026): pool+gym Mon–Thu 09:00–21:00, Fri–Sun
// 10:00–18:00 (sundlaugar.is: summer 1 Jun–11 Aug). Summer is asserted
// present only (guard) — outside the edition window.
// Facilities: 25 m outdoor, 3 hot tubs, steam bath, cold tub, gym,
// sports hall; built 1992, part of university sports facility; phone
// 480 3041, kristbjorg@blaskogabyggd.is. Christmas 2026 unpublished.
//
// Validation status: PDF text is NOT HTML — the wiring step must extract
// the PDF text (same extractor the Lenovo publisher already uses for
// PDF sources, if any) and pass it here; validate the extracted text
// against the fixture before wiring. Not wired into
// scripts/prepare-nordic-catalogue.mjs. No merge.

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

// Captured PDF rows, winter. The gym is a separate export (same PDF).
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

// Summer guard only (see header).
const SUMMER_LINES = [
  "Mánudaga - fimmtudaga 09:00 - 21:00",
  "Föstudaga - sunnudaga 10:00 - 18:00",
];

function assertPdfLines(text, expected) {
  const lines = normalized(text).split(/\n/u).map(normalized).filter(Boolean);
  const flat = lines.join("\n");
  for (const line of expected) {
    if (!flat.includes(normalized(line))) {
      throw new Error("Missing captured Laugarvatn PDF line: " + line);
    }
  }
}

export function parseLaugarvatnPool(pdfText, source, slug) {
  checkEdition(source);
  if (!isLaugarvatnPool(slug)) throw new Error("Unknown Laugarvatn pool: " + slug);
  if (typeof pdfText !== "string" || !/vetraropnunartími/iu.test(normalized(pdfText))) {
    throw new Error("Unexpected Laugarvatn PDF text (missing Vetraropnunartími header)");
  }
  assertPdfLines(pdfText, WINTER_LINES[slug]);
  assertPdfLines(pdfText, SUMMER_LINES);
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
