import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, interval, pageLines, regularHours,
} from "./iceland-pool-hours-shared.mjs";

const url = "https://dalir.is/ithrottamidstodin-i-budardal/";

function parseBudardalurHours(html, source) {
  const today = checkEdition(source);
  const lines = pageLines(load(html));
  assertCapturedLines(lines, [
    "Opnunartími á við bæði sali og sundlaug.",
    "Athugið hætt er að hleypa ofan í sundlaugina hálftíma fyrir lokun.",
    "Lokað er á stórhátíðardögum!",
  ]);
  const season = (label, weekendText, weekend, from, until) => {
    const start = lines.indexOf(label);
    if (start < 0 || lines[start + 1] !== "Mánudaga – föstudaga: 07:00-21:00" || lines[start + 2] !== weekendText) {
      throw new Error("Búðardalur seasonal pool timetable changed: " + label);
    }
    const week = Array.from({ length: 7 }, (_, day) => [interval(day < 5 ? "07:00–21:00" : weekend)]);
    const entry = week.map(([slot]) => [{ start: slot.start, end: slot.end - 30 }]);
    return [
      { ...regularHours(label, "swim", week, from, until, source), facilityOnly: true },
      regularHours("Síðasti aðgangur í sund", "entry", entry, from, until, source),
    ];
  };
  return {
    hours: [
      ...season("Vetraropnunartími:", "Laugardaga og sunnudaga: 10:00-16:00 (einnig aðra frídaga)",
        "10:00–16:00", today, "2027-05-31"),
      ...season("Sumaropnunartími 1.júní – 31. ágúst", "Laugardaga og sunnudaga: 10:00-18:00 (einnig aðra frídaga)",
        "10:00–18:00", "2027-06-01", "2027-08-31"),
    ],
    exceptions: CHRISTMAS_DATES.filter(date => date >= today).map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export function budardalurForRefresh() {
  return { slug: "sundlaug-budardals", url, parse: parseBudardalurHours };
}
