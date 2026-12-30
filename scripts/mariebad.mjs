import { load } from "cheerio";

export const previousMariebad = "https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad";
export const mariebad = "https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad";
export const mariebadExceptions = mariebad + "/oppettider-mariebad-vid-helgdagar";
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const months = "januari februari mars april maj juni juli augusti september oktober november december".split(" ");
const earlySwim = /^06[:.]30\s*[-–]\s*08[:.]30$/u;
const text = node => node.text().replace(/\s+/gu, " ").trim();

function visiblePage(html) {
  const $ = load(html);
  $("script,style,noscript,template,nav,footer,svg,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  if ($("main").length !== 1 || $("main h1").length !== 1 || $("meta[http-equiv=refresh i]").length) {
    throw Error("Ambiguous Mariebad source");
  }
  return $;
}

const timeRange = (value, offset) => {
  const match = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/u.exec(value.trim());
  if (!match) throw new Error("Unrecognised Mariebad opening interval");
  const [sh, sm, eh, em] = match.slice(1).map(Number);
  const start = sh * 60 + sm, end = eh * 60 + em - offset;
  if (sh > 23 || eh > 23 || sm > 59 || em > 59 || start >= end) throw new Error("Invalid Mariebad opening interval");
  return { start, end };
};

function rows($, table, headers) {
  const header = table.find("thead th").map((_, cell) => text($(cell))).get();
  if (headers.join("|") !== header.join("|")) throw Error("Unexpected Mariebad timetable heading");
  return table.find("tbody tr").toArray().map(row => {
    const cells = $(row).children("td").map((_, cell) => text($(cell))).get();
    if (cells.length !== headers.length || cells.some(value => !value)) throw Error("Incomplete Mariebad timetable row");
    return cells;
  });
}

function regularHours($, current) {
  const main = $("main");
  const body = text(main);
  if (text(main.find("h1")) !== "Badhuset Mariebad") throw Error("Unexpected Mariebad heading");
  const days = new Map();
  if (current) {
    const table = main.find("table");
    if (text($("title")) !== "Badhuset Mariebad | Mariehamns stad" || table.length !== 1 ||
        !body.includes("Kassan stänger en timme före badhusets stängning och bassängerna 30 minuter före stängning.") ||
        !body.includes("På onsdagar och fredagar är det morgonsimning kl. 06.30–08.30. Biljetten behöver köpas i förväg.")) {
      throw Error("Mariebad identity or last admission terms changed");
    }
    for (const [label, value] of rows($, table, ["Dag", "Öppettider"])) {
      const day = weekdays.find(name => name + "ar" === label.toLowerCase());
      const slots = value.split(" och ");
      const advance = day === "onsdag" || day === "fredag";
      if (!day || days.has(day) || slots.length !== (advance ? 2 : 1) || earlySwim.test(slots[0]) !== advance ||
          (advance && timeRange(slots[1], 0).start < timeRange(slots[0], 0).end)) {
        throw Error("Unexpected Mariebad timetable day or advance-ticket session");
      }
      days.set(day, slots);
    }
  } else {
    if (!body.includes("Kassan stänger 1 timme före Mariebad stänger, och bassängerna 30 minuter innan stängning") ||
        !body.includes("För morgonsimningen kl. 6.30-8.30 krävs förköpta biljetter")) {
      throw Error("Mariebad last admission terms changed");
    }
    for (const element of main.find(".office-hours__item")) {
      const row = $(element);
      const day = text(row.find(".office-hours__item-label")).replace(/:$/u, "");
      if (!weekdays.includes(day) || days.has(day)) throw Error("Unexpected Mariebad timetable day");
      days.set(day, text(row.find(".office-hours__item-slots")).split(",").map(value => value.trim()));
    }
  }
  if (days.size !== 7) throw Error("Incomplete Mariebad timetable");
  return days;
}

function holidayRows($, current) {
  if (!current) {
    const legacy = $("main table tbody tr").toArray();
    if (text($("main h1")) !== "Avvikande öppettider för Mariebad" || legacy.length < 6) {
      throw Error("Missing Mariebad exception table");
    }
    return legacy.map(element => {
      const cells = $(element).find("td").map((_, cell) => text($(cell))).get();
      const parts = /^(\d{1,2})\.(\d{1,2})\.(\d{2})$/u.exec(cells[0] ?? "");
      if (!parts || cells.length !== 3) throw Error("Unexpected Mariebad exception row");
      return ["20" + parts[3], parts[2], parts[1], cells[2]];
    });
  }
  const heading = "Öppettider för Mariebad vid helgdagar";
  if (text($("main h1")) !== heading || text($("title")) !== heading + " | Mariehamns stad") {
    throw Error("Unexpected Mariebad holiday page");
  }
  const years = new Set();
  return $("main table").toArray().flatMap(element => {
    const table = $(element);
    const year = text(table.children("caption"));
    if (!/^20\d\d$/u.test(year) || years.has(year)) throw Error("Invalid Mariebad holiday year");
    years.add(year);
    return rows($, table, ["Datum", "Dag", "Avvikande öppettid"]).map(([label, , times]) => {
      const parts = /^(\d{1,2}) ([a-zåäö]+)$/u.exec(label);
      if (!parts || !months.includes(parts[2])) throw Error("Invalid Mariebad holiday date");
      return [year, String(1 + months.indexOf(parts[2])), parts[1], times];
    });
  });
}

export function parseMariebad(html, exceptionHtml, checkedAt, previousExceptions = []) {
  const $ = visiblePage(html);
  const current = !$("main .office-hours__item").length;
  const days = regularHours($, current);
  const dates = new Set();
  const exceptions = [];
  for (const [year, month, day, value] of holidayRows(visiblePage(exceptionHtml), current)) {
    const date = [year, month.padStart(2, "0"), day.padStart(2, "0")].join("-");
    if (dates.has(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw Error("Invalid or duplicate Mariebad exception date");
    }
    dates.add(date);
    for (const [kind, offset] of [["swim", 30], ["entry", 60]]) {
      exceptions.push({ from: date, to: date, kind, intervals: value === "Stängt" ? [] : [timeRange(value, offset)] });
    }
  }
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Mariehamn" }).format(new Date(checkedAt));
  const validTo = [...dates].sort().at(-1);
  if (!validTo || validTo < today) throw Error("Expired Mariebad exception table");
  // A truncated calendar must not silently reopen previously closed holidays.
  if (current && (validTo.slice(5) !== "12-31" || dates.size < 5 ||
      previousExceptions.some(({ from }) => from >= today && !dates.has(from)))) {
    throw Error("Incomplete Mariebad exception table");
  }
  const source = { url: mariebad, checkedAt };
  const hours = [["swim", 30, "Motionssim"], ["entry", 60, "Kassa och insläpp"]].map(([kind, offset, label]) => ({
    label, kind, source, validTo,
    week: weekdays.map(day => days.get(day).flatMap(value => earlySwim.test(value)
      ? kind === "swim" ? [{ ...timeRange(value, 0), restricted: true, note: "Förköpt biljett krävs" }] : []
      : [timeRange(value, offset)])),
    notes: [],
  }));
  const main = $("main");
  const closure = current
    ? text(main).includes("Hela äventyrsdelen är stängd under reparationsarbetet, även barnbassängen och bubbelpoolen.")
    : text(main).includes("Hela äventyrsdelen är stängd under reparationsarbetet.");
  if (current && (!closure || !/Följande delar har öppet precis som vanligt på Mariebad:\s*Motionsbassängen\s*Terapibassängen\s*Relaxavdelningen/u.test(text(main)))) {
    throw Error("Mariebad repair status needs review");
  }
  const notices = closure ? [{
    text: "Äventyrsdelen, inklusive barnbassängen och bubbelpoolen, är stängd för reparation. Motionsbassängen och terapibassängen är öppna enligt ordinarie schema.",
    url: mariebad, ongoing: true, unavailableAmenities: ["hotTub"],
  }] : [];
  return { hours, exceptions, notices, source };
}

const oldDetails = "https://www.mariehamn.ax/idrott-och-fritid/mariebad/";
const replacedLinks = new Map([
  [oldDetails + "avvikande-oppettider-mariebad", mariebadExceptions],
  [oldDetails + "trivselregler", mariebad + "/trivselregler-pa-mariebad"],
  [oldDetails + "relaxavdelning", mariebad + "/relaxavdelning"],
  [oldDetails + "rekreationsbad-och-bassanger", mariebad + "/bad-bassanger-och-sandstrand"],
]);

export function updateMariebadLinks(facility, section, notices) {
  if (facility.directory === previousMariebad) facility.directory = mariebad;
  section.website = mariebad;
  if (section.spaSource === oldDetails + "relaxavdelning") section.spaSource = mariebad + "/relaxavdelning";
  for (const link of section.visit?.links ?? []) {
    if (!replacedLinks.has(link.url)) continue;
    if (link.title === "Bilder och karta över rekreationsbadet") link.title = "Bad, bassänger och sandstrand";
    link.url = replacedLinks.get(link.url);
  }
  for (const notice of section.notices ?? []) {
    if (![mariebad, previousMariebad].includes(notice.url) ||
        !notice.text.startsWith("Äventyrsdelen, inklusive barnbassängen och bubbelpoolen, är stängd för reparation.")) {
      notices.push(notice);
    }
  }
}

// Replace only the four original city references. Other operators and later
// decisions, including an explicit negative, retain their own evidence.
const formerReferences = {
  cafe: "cafe-och-restaurang", sauna: "rekreationsbad-och-bassanger",
  hotTub: "rekreationsbad-och-bassanger", relaxArea: "relaxavdelning",
};
export function allowMariebadAmenityReview(sameSite, section, key, next, checkedAt) {
  if (!Object.hasOwn(formerReferences, key)) return true;
  const previous = section.amenities[key];
  return sameSite && next.available === true && Date.parse(next.source?.checkedAt) <= Date.parse(checkedAt) &&
    (previous?.available == null && !previous?.source || (previous?.available === true &&
      previous.source?.url === oldDetails + formerReferences[key] &&
      previous.source.checkedAt === "2026-12-07T14:42:13.411Z"));
}
