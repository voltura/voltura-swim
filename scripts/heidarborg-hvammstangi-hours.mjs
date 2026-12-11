import { load } from "cheerio";
import { assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END, interval, pageLines,
  regularHours } from "./iceland-pool-hours-shared.mjs";

const heidarborgUrl = "https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-heidarborg";
const hvammstangiUrl = "https://www.hunathing.is/is/thjonusta/ithrottir-tomstundir/ithrottahus-raektin";
const unknownHolidays = today => CHRISTMAS_DATES.filter(date => date >= today)
  .map(date => ({ from: date, to: date, unconfirmed: true }));

export function parseHeidarborgHours(html, source) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "Íþróttamiðstöðin Heiðarborg er opin yfir vetrartímann fyrir almenning. Sundlaug, líkamsræktarsalur og íþróttasalur.",
    "Mánudagar og miðvikudagar: 16:00 - 21:00. Þriðjudagar og fimmtudagar: 14:00 - 21:00. Laugardagar: 10:00 - 15:00.",
  ]);
  const late = [interval("16:00–21:00")];
  const early = [interval("14:00–21:00")];
  return {
    hours: [
      { ...regularHours("Vetraropnun", "swim", [late, early, late, early, null, [interval("10:00–15:00")], null],
        today, EDITION_END, source), facilityOnly: true },
      regularHours("Síðasti aðgangur óstaðfestur", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    exceptions: unknownHolidays(today),
  };
}

export function parseHvammstangiHours(html, source) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "1. júní - 31. ágúst Mánudaga - föstudaga: 07:00-21:00 Laugardaga-sunnudaga: 10:00-18:00",
    "1. september - 31. maí Mánudaga - fimmtudaga: 07:00-21:30 Föstudaga: 07:00-19:00 Laugardag og sunnudag: 10:00-16:00",
    "Hætt er að selja ofan í sundlaug 30 mínútum fyrir auglýstan lokunartíma og skulu gestir hafa yfirgefið húsið eigi síðar en 15 mínútum eftir auglýstan lokunartíma.",
  ]);
  const winter = Array.from({ length: 7 }, (_, day) => [interval(day < 4 ? "07:00–21:30" : day === 4 ? "07:00–19:00" : "10:00–16:00")]);
  const summer = Array.from({ length: 7 }, (_, day) => [interval(day < 5 ? "07:00–21:00" : "10:00–18:00")]);
  const seasonalHours = (label, week, from, until) => [
    regularHours(label, "swim", week, from, until, source),
    regularHours("Miðasala · " + label.toLowerCase(), "entry", week.map(([slot]) => [{ start: slot.start, end: slot.end - 30 }]), from, until, source),
  ];
  return {
    hours: [
      ...seasonalHours("Vetraropnun", winter, today, "2027-05-31"),
      ...seasonalHours("Sumaropnun", summer, "2027-06-01", "2027-08-31"),
    ],
    exceptions: unknownHolidays(today),
  };
}

export function heidarborgAndHvammstangiForRefresh() {
  return [
    { slug: "heidarborg", url: heidarborgUrl, parse: parseHeidarborgHours },
    { slug: "hvammstangi", url: hvammstangiUrl, parse: parseHvammstangiHours },
  ];
}
