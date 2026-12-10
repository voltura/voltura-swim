import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, interval, normalized,
  regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const vestmannaeyjarHoursUrl = "https://www.vestmannaeyjar.is/menning-mannlif/ithrottir/sundlaug";
const slug = "vestmannaeyjar";
const weekday = "06:30 - 21:00";
const weekend = "09:00 - 18:00";
const christmasRows = [
  ["Aðfangadagur: 08:00 - 11:00", "2026-12-24", "08:00 - 11:00"],
  ["Jóladagur: LOKAÐ", "2026-12-25", null],
  ["Annar í jólum: 10:00 - 15:00", "2026-12-26", "10:00 - 15:00"],
  ["Gamlársdagur: 08:00 - 11:00", "2026-12-31", "08:00 - 11:00"],
  // Explicitly follows New Year's Eve at the end of the 2026 sequence.
  ["Nýársdagur - LOKAÐ", "2027-01-01", null],
];

const scopedLines = html => (html ?? "").split(/<br\s*\/?>/giu)
  .map(line => normalized(load(line).text()));

function poolChristmasExceptions($) {
  const holidayCards = $("#mainContent section.accordion").filter((_, node) =>
    normalized($(node).children("label.title").text()).startsWith("Opnunartími um aðra frídaga"));
  const heading = normalized(holidayCards.children("label.title").text());
  const row = holidayCards.children(".content").children(".wrap").children("p");
  const lines = scopedLines(row.html()).filter(line =>
    /^(?:Þorláksmessa|23\. desember|Aðfangadagur|Jóladagur|Annar í jólum|Gamlársdagur|Nýársdagur)/iu.test(line));
  if (holidayCards.length !== 1 || heading !== "Opnunartími um aðra frídaga 2026" ||
      row.length !== 1 || lines.length !== christmasRows.length ||
      !christmasRows.every(([label], index) => lines[index] === label)) {
    throw new Error("Vestmannaeyjar pool Christmas edition changed; re-review");
  }
  return [...unconfirmedExceptions(CHRISTMAS_DATES.slice(0, 1)),
    ...christmasRows.map(([, date, hours]) =>
      ({ from: date, to: date, kind: "swim", intervals: hours ? [interval(hours)] : [] })),
  ];
}

export function parseVestmannaeyjarPublicSwim(html, source, requested) {
  if (requested !== slug || source?.url !== vestmannaeyjarHoursUrl ||
      !Number.isFinite(Date.parse(source.checkedAt))) {
    throw new Error("Unexpected Vestmannaeyjar municipal pool source");
  }
  const today = checkEdition(source);
  const $ = load(html);
  const cards = $("#mainContent .subpageAbove").filter((_, node) =>
    normalized($(node).children("h1").text()) === "Sundlaug");
  const info = cards.children(".addressInfo");
  const hours = info.children(".openingHours");
  const row = hours.children("p");
  const lines = scopedLines(row.html());
  if (cards.length !== 1 || info.length !== 1 || hours.length !== 1 || row.length !== 1 ||
      info.find(".phone a").attr("href") !== "tel:488-2400" ||
      info.find(".email a").attr("href") !== "mailto:ithm@vestmannaeyjar.is" ||
      lines.length !== 3 || lines[0] !== "Opnunartími:" ||
      lines[1] !== "Alla virka daga " + weekday || lines[2] !== "Helgar: " + weekend) {
    throw new Error("Vestmannaeyjar pool identity or ordinary timetable changed; re-review");
  }
  const week = buildWeek([
    { indexes: [0, 1, 2, 3, 4], slots: [interval(weekday)] },
    { indexes: [5, 6], slots: [interval(weekend)] },
  ]);
  return {
    hours: [regularHours("Almennir opnunartímar", "swim", week, today, EDITION_END, source)],
    exceptions: poolChristmasExceptions($),
  };
}

export function vestmannaeyjarVenuesForRefresh() {
  return [{ slug, url: vestmannaeyjarHoursUrl, parse: parseVestmannaeyjarPublicSwim }];
}
