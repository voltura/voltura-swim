import { load } from "cheerio";
import { bolungarvikHolidayUrl, datedPoolNotice, municipalHolidaySource, municipalPoolDestination, ownsMunicipalPoolProgramme, retainMunicipalExceptions } from "./is-year-end-pool-notices.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { addDays, holidayDates } from "../src/availability.ts";
import {
  buildWeek, dateIn, ICELAND_TZ, normalized, parseDayValuePairs,
  regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const bolungarvikHoursUrl = "https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar";
const slug = "bolungarvik";
const scheduleLine = "Virkir dagar 06:00-21:00 Helgar 10:00-18:00";

const nextWeekday = (day, target) => addDays(day, (target - new Date(day).getUTCDay() + 7) % 7);

// Calendar only, not operator opening hours. Icelandic holiday families:
// https://island.is/en/o/hvest/opening-hours (public-holiday list).
// Easter-derived dates are also the same civil dates in the app's calendar.
// The 23 December / Easter Saturday planning days are precautionary unknowns.
// Do not treat any of these days as closed without operator evidence.
function potentiallyExceptionalDates(year) {
  const civil = holidayDates(year);
  return [
    `${year}-01-01`, civil["skärtorsdag"], civil["långfredagen"], civil["påskafton"],
    civil["påskdagen"], civil["annandag påsk"], nextWeekday(`${year}-04-19`, 4),
    `${year}-05-01`, civil["kristi himmelsfärd"], civil["pingstdagen"],
    addDays(civil["pingstdagen"], 1), `${year}-06-17`, nextWeekday(`${year}-08-01`, 1),
    ...[23, 24, 25, 26, 31].map(day => `${year}-12-${day}`),
  ];
}

export function parseBolungarvikPool(html, source, requested, holiday) {
  if (requested !== slug || source?.url !== bolungarvikHoursUrl || !Number.isFinite(Date.parse(source.checkedAt))) {
    throw new Error("Unexpected Bolungarvík municipal pool source");
  }
  const $ = load(html);
  // Only accept the pool's visitor information card, not the matching
  // weekly text elsewhere on the municipal site or in the sports centre.
  const cards = $("#mainContent .subpageAbove").filter((_, node) =>
    normalized($(node).children("h1").text()) === "Musteri vatns og vellíðunar");
  const info = cards.children(".addressInfo");
  const hours = info.children(".openingHours");
  const address = normalized(info.children(".address").text());
  const candidates = hours.children("p");
  const rows = candidates.toArray().map(node => {
    const row = $(node).clone();
    row.find("br").replaceWith(" ");
    return normalized(row.text());
  });
  const holidayLine = "Jólaopnun Þorláksmessa 06:00-21:00 Aðfangadagur 10:00-12:00 Jóladagur Lokað " +
    "Annar í jólum 10:00-18:00 Gamlársdagur 10:00-12:00 Nýársdagur Lokað";
  // This card adds an undated second paragraph. Validate it separately.
  // Leave the actual dates unconfirmed unless the municipality also supplies a year.
  if (cards.length !== 1 || info.length !== 1 || hours.length !== 1 ||
      hours.children().length !== rows.length || rows.length > 2 || rows.length === 2 && rows[1] !== holidayLine ||
      hours.find("*").toArray().some(node => !isVisibleIcelandEvidence($, node)) ||
      address !== "Höfðastígur 1, 415 Bolungarvík" ||
      info.find(".email a").attr("href") !== "mailto:sundlaug@bolungarvik.is" ||
      rows[0] !== scheduleLine) {
    throw new Error("Bolungarvík pool identity or ordinary timetable changed; re-review");
  }
  const pairs = parseDayValuePairs(scheduleLine);
  const week = buildWeek([...pairs].map(([index, slots]) => ({ indexes: [index], slots })));
  const today = dateIn(source, ICELAND_TZ);
  // Undated ordinary schedule, rechecked each run. Give the 32-day planner
  // room to operate while never promising that hours will apply indefinitely.
  const through = addDays(today, 45);
  const years = [...new Set([today, through].map(day => Number(day.slice(0, 4))))];
  const exceptions = unconfirmedExceptions([...new Set(years.flatMap(potentiallyExceptionalDates))]
    .filter(day => day >= today && day <= through).sort());
  return { hours: [regularHours("Almennir opnunartímar", "swim", week, today, through, source)],
    ...datedPoolNotice(slug,holiday,source,exceptions) };
}

export function bolungarvikVenuesForRefresh() {
  return [{ slug, url: bolungarvikHoursUrl, parse: parseBolungarvikPool, extraUrl:bolungarvikHolidayUrl,
    extra:municipalHolidaySource(slug), destination:municipalPoolDestination(slug,bolungarvikHoursUrl),
    owns:ownsMunicipalPoolProgramme(slug,bolungarvikHoursUrl), retainPriorExceptions:retainMunicipalExceptions(slug) }];
}
