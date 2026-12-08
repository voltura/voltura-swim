import { load } from "cheerio";

export const mariebad = "https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad";
export const mariebadExceptions = "https://www.mariehamn.ax/idrott-och-fritid/mariebad/avvikande-oppettider-mariebad";
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const timeRange = (value, offset) => {
  const match = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/u.exec(value.trim());
  if (!match) throw new Error("Unrecognised Mariebad opening interval");
  const [sh, sm, eh, em] = match.slice(1).map(Number);
  const start = sh * 60 + sm, end = eh * 60 + em - offset;
  if (sh > 23 || eh > 23 || sm > 59 || em > 59 || start >= end) throw new Error("Invalid Mariebad opening interval");
  return { start, end };
};

export function parseMariebad(html, exceptionHtml, checkedAt) {
  const $ = load(html);
  const main = $("main");
  const text = main.text().replace(/\s+/gu, " ");
  const publicRules = /Kassan stänger 1 timme före Mariebad stänger, och bassängerna 30 minuter innan stängning/iu;
  const advanceRules = /För morgonsimningen kl\. 6\.30-8\.30 krävs förköpta biljetter/iu;
  if (!/Badhuset Mariebad/u.test(main.find("h1").text()) || !publicRules.test(text) || !advanceRules.test(text)) {
    throw new Error("Mariebad identity or last admission terms changed");
  }
  const days = new Map();
  for (const element of main.find(".office-hours__item")) {
    const row = $(element);
    const day = row.find(".office-hours__item-label").text().replace(/:\s*$/u, "").trim();
    if (!weekdays.includes(day) || days.has(day)) throw new Error("Unexpected Mariebad timetable day");
    days.set(day, row.find(".office-hours__item-slots").text().split(",").map(value => value.trim()));
  }
  if (days.size !== 7) throw new Error("Incomplete Mariebad timetable");
  const holiday = load(exceptionHtml);
  const rows = holiday("main table tbody tr").toArray();
  if (!/Avvikande öppettider för Mariebad/iu.test(holiday("main h1").text()) || rows.length < 6) {
    throw new Error("Missing Mariebad exception table");
  }
  const dates = new Set();
  const exceptions = [];
  for (const element of rows) {
    const cells = holiday(element).find("td").map((_, cell) => holiday(cell).text().trim()).get();
    const parts = /^(\d{1,2})\.(\d{1,2})\.(\d{2})$/u.exec(cells[0] ?? "");
    if (!parts || cells.length !== 3) throw new Error("Unexpected Mariebad exception row");
    const [, day, month, year] = parts;
    const date = `20${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    if (dates.has(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error("Invalid or duplicate Mariebad exception date");
    }
    dates.add(date);
    const closed = cells[2] === "Stängt";
    for (const [kind, offset] of [["swim", 30], ["entry", 60]]) {
      exceptions.push({ from: date, to: date, kind, intervals: closed ? [] : [timeRange(cells[2], offset)] });
    }
  }
  const validTo = [...dates].sort().at(-1);
  if (validTo < checkedAt.slice(0, 10)) throw new Error("Expired Mariebad exception table");
  const source = { url: mariebad, checkedAt };
  const hours = [["swim", 30, "Motionssim"], ["entry", 60, "Kassa och insläpp"]].map(([kind, offset, label]) => ({
    label, kind, source, validTo,
    week: weekdays.map(day => days.get(day).flatMap(value => /^06:30\s*[-–]\s*08:30$/u.test(value)
      ? kind === "swim" ? [{ ...timeRange(value, 0), restricted: true, note: "Förköpt biljett krävs" }] : []
      : [timeRange(value, offset)])),
    notes: [],
  }));
  const closure = main.find("p").toArray().map(element => $(element).text().trim())
    .find(value => value.startsWith("Hela äventyrsdelen är stängd under reparationsarbetet."));
  const notices = closure ? [{
    text: "Äventyrsdelen, inklusive barnbassängen och bubbelpoolen, är stängd för reparation. Motionsbassängen och terapibassängen är öppna enligt ordinarie schema.",
    url: mariebad, ongoing: true, unavailableAmenities: ["hotTub"],
  }] : [];
  return { hours, exceptions, notices, source };
}
