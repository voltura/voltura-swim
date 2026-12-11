import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END, interval, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

const url = "https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar";
const heading = "Opnunartímar allt árið";
const ordinary = ["Virka daga 6:45-21:00", "Helgar 10:00-19:00"];

function parseHofnHours(html, source) {
  const today = checkEdition(source);
  const lines = pageLines(load(html));
  const start = lines.indexOf(heading);
  if (start < 0 || !ordinary.every((line, index) => line === lines[start + index + 1])) {
    throw new Error("Höfn year-round pool hours changed");
  }
  const week = Array.from({ length: 7 }, (_, day) => [interval(day < 5 ? "06:45–21:00" : "10:00–19:00")]);
  return {
    hours: [
      { ...regularHours("Almennur opnunartími", "swim", week, today, EDITION_END, source), facilityOnly: true },
      regularHours("Síðasti aðgangur óstaðfestur", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    exceptions: CHRISTMAS_DATES.filter(date => date >= today).map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export function hofnForRefresh() {
  return { slug: "sundlaug-hafnar-i-hornafirdi", url, parse: parseHofnHours };
}
