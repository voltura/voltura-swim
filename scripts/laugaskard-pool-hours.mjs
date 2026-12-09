// Laugaskarð (Hveragerði) — PDF + xlsx asserted lines.
// Sources (official municipal documents on hveragerdi.oneportal.is):
//   PDF:  https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=uNMfDFyW1kGfPs4pzIRvFg&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Laugaskarð opnunartímar.pdf&cc=Document
//   xlsx: https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=04tX7UOgEOHxWU0pFU8yA&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Opnunartími Sundlaugar.xlsx&cc=Document
// Captured 2026-12-08 (search extraction of both documents).
// Raw-HTML validated 2026-12-09 (real extracted texts):
//   parseLaugaskardPool(pdfText, source, slug, xlsxText) — the xlsx is
//   REQUIRED, not optional. The PDF itself truncates the weekend close
//   to "10:00-17" (the document's own text); the xlsx corroborates the
//   full "10:00 - 17:30", so the published week is built from the
//   xlsx-corroborated values. Either document changing throws.
//
// The source is a PDF, so this module does NOT parse HTML: it takes the
// PDF's extracted text (plus the xlsx's extracted text), requires the
// captured winter lines to be present verbatim (any changed line
// throws), and returns the week built from those lines. The fixtures
// in the test file are the real extracted texts.
//
// Winter (15 Sep–14 May): Mon–Fri 06:45–20:30, Sat–Sun 10:00–17:30
// ("laugard - sunnud og flesta rauða daga"). Summer (15 May–14 Sep):
// Mon–Fri 06:45–21:30, Sat–Sun 09:00–19:00 (xlsx + Ferdalag; summer
// is outside the edition window and is not asserted here).
// Corroborated by Ferdalag
// (https://www.ferdalag.is/en/activities/family/swimming-pools,
// crawled 2026-12-08 22:46 UTC), adventures.is and south.is. The
// "06:30" variant (icelandauthority.com only) is superseded; round 1's
// "most likely 06:30–20:30" is superseded by 06:45.
//
// TRAP in the same documents: they also contain a PROPOSAL to extend
// hours (PDF: Mon–Fri 06:30–21:00, Sat–Sun 09:00–17:30; xlsx:
// Mon–Fri 06:30–21:00, Sat–Sun 10:00–18:00). The proposal is NOT the
// current hours — the parser asserts the proposal lines are present
// (proving the document is the same one) and ignores them.
// Staffing 6.3 FTE, shifts on a 4-week cycle.
//
// Facilities: 50 m pool (for years the largest in Iceland), hot pots,
// whirlpools, natural steam bath, fitness centre; pool heated with
// steam directly from the ground; open all year. Also: 50×12 m outdoor
// pool (built 1938, renovated 2021), children's pool, hydro-massage
// hot tub, natural steam bath, whirlpool, fitness centre. Prices 2026:
// adult 1,500 kr, child 440 kr, under-5 free; Hveragerði residents:
// children free, 67+ free. Phone 483-4113, laugaskard@hveragerdi.is.
// Christmas 2026 unpublished.
//
// Validation status: raw-HTML validated 2026-12-09 (real PDF + xlsx
// texts). Extractor note: the wiring step must extract both documents'
// text (same extractor the Lenovo publisher already uses for PDF
// sources, if any) and pass both here; validate the extracted texts
// against the fixtures before wiring. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  normalized, parseWeekdayLine, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const laugaskardPdfUrl = "https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=uNMfDFyW1kGfPs4pzIRvFg&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Laugaskarð opnunartímar.pdf&cc=Document";
export const laugaskardXlsxUrl = "https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=04tX7UOgEOHxWU0pFU8yA&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Opnunartími Sundlaugar.xlsx&cc=Document";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const laugaskardPools = {
  laugaskard: { url: laugaskardPdfUrl },
};

export const isLaugaskardPool = slug => Object.hasOwn(laugaskardPools, slug);

// Captured PDF lines, winter. The season header is asserted too, so a
// document from a different season cannot be mistaken for this one.
// The weekend line is asserted exactly as the PDF prints it — truncated
// to "10:00-17" — and the full close comes from the xlsx below.
const SEASON_LINE = "Vetraropnun, 15. september – 14. maí";
const PDF_WINTER_LINES = [
  "Mánudaga – föstudaga kl. 06:45 – 20:30",
  "Laugardaga – sunnudaga kl. 10:00-17",
];
// Proposal lines (trap): asserted present, never published.
const PDF_PROPOSAL_LINES = [
  "Tillaga að breytingu:",
  "Mánudaga – föstudaga kl. 06:30 – 21:00",
  "Laugardaga – sunnudaga kl. 09:00 – 17:30",
];

// Captured xlsx lines, winter — corroborate the PDF, including the
// full weekend close the PDF truncates.
const XLSX_LINES = [
  "vetur 15/9 - 14/5",
  "mánud - föstud 6:45 - 20:30",
  "laugard - sunnud og flesta rauða daga 10:00 - 17:30",
];

// Published week, built from the xlsx-corroborated values.
const WINTER_LINES = [
  "Mánudaga – föstudaga kl. 06:45 – 20:30",
  "Laugardaga – sunnudaga kl. 10:00-17:30",
];

function assertTextLines(text, expected, label) {
  const lines = normalized(text).split(/\n/u).map(normalized).filter(Boolean);
  const flat = lines.join("\n");
  for (const line of expected) {
    if (!flat.includes(normalized(line))) {
      throw new Error(`Missing captured Laugaskarð ${label} line: ${line}`);
    }
  }
}

export function parseLaugaskardPool(pdfText, source, slug, xlsxText) {
  checkEdition(source);
  if (!isLaugaskardPool(slug)) throw new Error("Unknown Laugaskarð pool: " + slug);
  if (typeof pdfText !== "string" || !/laugaskarð/iu.test(normalized(pdfText))) {
    throw new Error("Unexpected Laugaskarð PDF text (missing Laugaskarð header)");
  }
  if (typeof xlsxText !== "string" || !xlsxText.trim()) {
    throw new Error("Missing Laugaskarð xlsx corroboration (second fetch required)");
  }
  assertTextLines(pdfText, [SEASON_LINE, ...PDF_WINTER_LINES, ...PDF_PROPOSAL_LINES], "PDF");
  assertTextLines(xlsxText, XLSX_LINES, "xlsx");
  const week = buildWeek(WINTER_LINES.map(line => parseWeekdayLine(line)));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// NOTE: the refresh loop fetches HTML; the wiring step must fetch this
// PDF and the xlsx and pass their extracted texts to parseLaugaskardPool.
export function laugaskardVenuesForRefresh() {
  return Object.entries(laugaskardPools).map(([slug, { url }]) => ({
    slug, url, extraUrl: laugaskardXlsxUrl,
    parse: (pdfText, source, id, extraText) => parseLaugaskardPool(pdfText, source, id, extraText),
  }));
}
