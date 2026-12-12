import { load } from "cheerio";

export const santasportId = "fi-santasportin-kylpyla";
export const santasportUrl = "https://santasport.fi/vapaa-aika/kylpyla/";
const ordinaryFrom = "2026-12-10";
const ordinaryTo = "2026-12-20";
const holidayFrom = "2026-12-21";
const holidayTo = "2027-01-08";
const resumeTo = "2027-01-31";
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const normalize = value => value.replace(/\s+/gu, " ").trim();
const rows = [
  ["ma - pe", "14:00 – 21:00"],
  ["la - su", "12:00 – 19:00"],
  ["Aamu-uinti (ma - pe)", "6:30 – 8:00"],
  ["Aamu-uinti (la - su)", "7:30 – 9:00"],
];
const poolInfo = "Allasosasto tyhjennetään 15 minuuttia ennen sulkemisaikaa. Joulun aikana 21.12.2026–8.1.2027: aamu-uinti (ma-pe) klo 7:30–9:00. Muutoin avoinna normaalisti.";

export function parseSantasportPool(html, source, id) {
  const instant = new Date(source.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? localDay.format(instant) : "";
  if (id !== santasportId || source.url !== santasportUrl || day < ordinaryFrom || day > resumeTo) {
    throw new Error("Santasport holiday edition requires review");
  }

  const $ = load(html);
  const title = $("h1");
  const heading = $("h3").filter((_, node) => normalize($(node).text()) === "Aukioloajat");
  const list = heading.closest(".child-module-editor").next(".child-module-time_list").find(".time-list-container");
  const actualRows = list.find(".time-row-container").toArray().map(node =>
    [...$(node).children(".name, .time")].map(cell => normalize($(cell).text())));
  const info = list.children(".additional-info").children();
  info.find("br").replaceWith(" ");
  if (title.length !== 1 || normalize(title.text()) !== "Kylpylä" || heading.length !== 1 || list.length !== 1 ||
      actualRows.length !== rows.length || actualRows.some((row, i) =>
        row.length !== 2 || row.some((field, j) => field !== rows[i][j])) ||
      info.length !== 1 || !info.is("p") || normalize(info.text()) !== poolInfo) {
    throw new Error("Santasport public pool timetable or pool exit needs review");
  }

  const swim = (open, close) => ({ start: open, end: close - 15 });
  const hours = (validFrom, validTo, weekdayMorning) => ({
    label: "Kylpylän altaat", kind: "swim", validFrom, validTo, notes: [], source,
    week: Array.from({ length: 7 }, (_, index) => index < 5
      ? [weekdayMorning, swim(14 * 60, 21 * 60)]
      : [swim(7 * 60 + 30, 9 * 60), swim(12 * 60, 19 * 60)]),
  });
  // The pool-wide 15-minute water-out rule is not a last-admission rule.
  return { hours: [
    hours(ordinaryFrom, ordinaryTo, swim(6 * 60 + 30, 8 * 60)),
    hours(holidayFrom, holidayTo, swim(7 * 60 + 30, 9 * 60)),
    hours("2027-01-09", resumeTo, swim(6 * 60 + 30, 8 * 60)),
  ], exceptions: [] };
}

export const santasportPool = { id: santasportId, url: santasportUrl, parse: parseSantasportPool };
