import { readSundlaugarWidget } from "./sundlaugar-widget-hours.mjs";
// Þorlákshöfn (Ölfus). The directory supplies the ordinary winter week
// and the municipality's dated notice controls the Christmas exceptions.

import { load } from "cheerio";
import {
  assertCapturedLines, assertCapturedTableRows, buildWeek, checkEdition, EDITION_END,
  EDITION_START, interval, normalized, pageLines, pageTables, parseWeekdayLine,
  regularHours,
} from "./iceland-pool-hours-shared.mjs";

export const olfusHoursUrl = "https://sundlaugar.is/sundlaugasafn/thorlakshofn/";
export const olfusHolidayUrl = "https://www.olfus.is/is/frettir/opnunartimi-ithrottamidstodvar-thorlakshafnar-um-jol-og-aramot";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const olfusPools = {
  thorlakshofn: { url: olfusHoursUrl, extraUrl: olfusHolidayUrl },
};

export const isOlfusPool = slug => Object.hasOwn(olfusPools, slug);

// Season headers (guards) + winter lines, raw HTML (sundlaugar.is).
const WINTER_LINES = [
  "Vetraropnun, 1. september til 31. maí",
  "Virka daga: 07:00 – 21:00",
  "Laugar – og sunnudaga: 10:00-17:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Sumaropnun 1. júní til 31. ágúst",
  "Mánudaga – föstudaga: 07:00 – 21:00",
  "Laugar- og sunnudaga: 10:00 – 18:00",
];

// Dated municipal notice for the sports centre on Hafnarbergi 41.
const CHRISTMAS_ROWS = [
  ["23. desember", "Þorláksmessa", "07:00 - 16:00"],
  ["24. desember", "Aðfangadagur", "09:00-12:00"],
  ["25. desember", "Jóladagur", "LOKAÐ"],
  ["26. desember", "Annar í jólum", "LOKAÐ"],
  ["31. desember", "Gamlársdagur", "09:00-12:00"],
  ["1. janúar", "Nýársdagur", "LOKAÐ"],
];

// The page truncates "Laugardaga" to "Laugar" in the weekend lines
// ("Laugar – og sunnudaga", "Laugar- og sunnudaga") — expand it
// before parsing so the shared weekday parser sees the full label.
function expandLaugar(line) {
  return normalized(line).replace(/^Laugar\s*[–-]\s*og\s+sunnudaga/iu, "Laugardaga og sunnudaga");
}

function parseChristmasRow([dayAndMonth, , value]) {
  const [day, month] = dayAndMonth.split(". ");
  const date = month === "janúar"
    ? `2027-01-${day.padStart(2, "0")}`
    : `2026-12-${day.padStart(2, "0")}`;
  return {
    from: date, to: date, kind: "swim",
    intervals: value === "LOKAÐ" ? [] : [interval(value)],
  };
}

export function parseOlfusPool(html, source, slug, notice) {
  checkEdition(source);
  if (!isOlfusPool(slug)) throw new Error("Unknown Ölfus pool: " + slug);
  const widget = readSundlaugarWidget(html, source, slug);
  if (!widget) {
    const $ = load(html);
    const lines = pageLines($);
    assertCapturedLines(lines, WINTER_LINES);
    assertCapturedLines(lines, SUMMER_LINES);
  }
  const holidayPage = load(notice ?? "");
  if (!holidayPage(".date").toArray().some(element => holidayPage(element).text().trim() === "10.12.2026")) {
    throw new Error("Missing Ölfus holiday notice dated 10 December 2026");
  }
  assertCapturedLines(pageLines(holidayPage), ["ÍÞRÓTTAMIÐSTÖÐ ÞORLÁKSHAFNAR"]);
  assertCapturedTableRows(pageTables(holidayPage), [
    ["Dagsetning", "Dagur", "Opnunartími"],
    ...CHRISTMAS_ROWS,
  ]);
  const week = widget?.week ?? buildWeek([WINTER_LINES[1], WINTER_LINES[2]].map(line => parseWeekdayLine(expandLaugar(line))));
  if (widget && CHRISTMAS_ROWS.map(parseChristmasRow).some(day =>
    JSON.stringify(widget.special(day.from)) !== JSON.stringify(day.intervals))) {
    throw new Error("Ölfus widget and municipal holiday notice disagree");
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: CHRISTMAS_ROWS.map(parseChristmasRow),
    specialHours: { ...source, url: olfusHolidayUrl },
  };
}

// Descriptors for the Iceland refresh registry.
export function olfusVenuesForRefresh() {
  return Object.entries(olfusPools).map(([slug, { url, extraUrl }]) => ({
    slug, url, extraUrl, parse: parseOlfusPool,
  }));
}
