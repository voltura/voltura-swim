import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { checkEdition, CHRISTMAS_DATES, EDITION_START, EDITION_END, interval, normalized, regularHours } from "./iceland-pool-hours-shared.mjs";

const url = "https://reykjavik.is/ylstrondin";
const extraUrl = "https://reykjavik.is/en/geothermal-beach/opening-hours";
const id = "is-nautholsvik";
const label = "Baðaðstaða við þjónustumiðstöðina";
const days = ["Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur", "Sunnudagur"];
const englishDays = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];
const text = node => normalized(node.text());

function requireEvidence(condition) {
  if (!condition) throw Error("Nauthólsvík winter timetable or facility identity changed");
}

function page(html, english) {
  const $ = load(assertVisibleIcelandHoursDocument(html));
  $("script,style,svg,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => !isVisibleIcelandEvidence($, node)).remove();
  const article = $("article");
  requireEvidence(article.length === 1 && article.find("h1").length === 1 &&
    $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === (english ? extraUrl : url) &&
    text(article.find("h1")) === (english ? "Geothermal Beach" : "Ylströndin") &&
    text($("title")) === (english ? "Geothermal beach - Opening hours | Reykjavik" : "Ylströndin - Forsíða | Reykjavik"));
  return $;
}

function checkNotices($) {
  // The weather card shows the time of the latest sea temperature reading.
  $(".statistic-card__updated").remove();
  requireEvidence(!/lokað|lokuð|lokun|lokar|viðhald|breyttir|breyting|closed|maintenance|holiday|december|january|desember|janúar|\d{1,2}:\d\d|\d\s*[ap]\.m\./iu.test(text($("article"))));
}

function winterWeek($) {
  const heading = $("article h4").filter((_, element) => text($(element)) === "Vetraropnun 19. ágúst – 14. maí");
  const list = heading.next("ul");
  requireEvidence(heading.length === 1 && text(heading.closest(".island-alt__content").find("h2")) === "Afgreiðslutímar" &&
    list.children().length === 7 && list.children("li").length === 7);
  const week = days.map((day, i) => {
    const row = text(list.children().eq(i));
    if (row === day + " - Lokað") return [];
    const prefix = day + " kl. ";
    requireEvidence(row.startsWith(prefix));
    return [interval(row.slice(prefix.length))];
  });
  list.remove();
  checkNotices($);
  return week;
}

function table($, title) {
  const heading = $("article h2").filter((_, element) => text($(element)) === title);
  const grid = heading.next(".TableWrapper").find("table");
  requireEvidence(heading.length === 1 && grid.length === 1);
  const rows = grid.find("tbody > tr").toArray().map(row => $(row).children().toArray().map(cell => text($(cell))));
  grid.remove();
  heading.remove();
  return rows;
}

// The English table uses whole hours and explicitly labels the winter column.
function englishHours(value) {
  if (value === "Closed") return [];
  const match = /^([1-9]|1[01]) a\.m\.–([1-9]|1[01]) p\.m\.$/u.exec(value);
  requireEvidence(match);
  return [{ start: Number(match[1]) * 60, end: (Number(match[2]) + 12) * 60 }];
}

function verifyEnglish($, week) {
  const [header, ...regular] = table($, "Regular hours");
  requireEvidence(header?.length === 3 && header[2].replace(/\s/gu, "") === "WinterAug.19-May14" && regular.length === 7);
  regular.forEach((row, i) => {
    requireEvidence(row.length === 3 && row[0] === englishDays[i] &&
      JSON.stringify(englishHours(row[2])) === JSON.stringify(week[i]));
  });
  // Only the December-to-January block ending in the explicitly dated
  // New Year's Day belongs to this edition. Never reuse spring 2026 rows.
  const holidays = table($, "Opening hours on public holidays");
  checkNotices($);
  const labels = ["December 23 - Mass of St. Thorlac", "December 24 - Christmas Eve", "December 25 - Christmas Day",
    "December 26 - Boxing Day", "December 31 - New Year's Eve", "January 1 - New Year's Day 2027"];
  const first = holidays.length - labels.length;
  requireEvidence(first >= 0 && holidays.slice(0, first).every(row => /^(April|May|June|August) \d+ - /u.test(row[0])));
  const exceptions = labels.map((name, i) => {
    const row = holidays[first + i];
    requireEvidence(row.length === 2 && row[0] === name);
    if (!i) requireEvidence(row[1] === "Regular hours. Closed if Mon./Sun.");
    const date = CHRISTMAS_DATES[i];
    return { from: date, to: date, kind: "swim", intervals: i ? englishHours(row[1]) : week[2] }; // 23 December 2026 is Wednesday.
  });
  // The importer appends protected closures after the open days on subsequent runs.
  return exceptions.sort((a, b) => b.intervals.length - a.intervals.length);
}

export const nautholsvik = {
  slug: "nautholsvik", url, extraUrl,
  destination(facility, section) {
    return facility.id === id && facility.municipalityCode === "0000" && facility.sections.length === 1 &&
      section.id === id && section.website === url && section.environment === "outdoor" &&
      section.name === "Ylströndin í Nauthólsvík" && section.sources.hours.url === url;
  },
  owns(section) {
    return !section.hours.length || section.hours.length === 1 && section.hours[0].label === label &&
      section.hours[0].facilityOnly && section.hours[0].source?.url === url;
  },
  parse(html, source, slug, extra) {
    checkEdition(source);
    requireEvidence(source.url === url && slug === "nautholsvik" && extra);
    const week = winterWeek(page(html, false));
    const exceptions = verifyEnglish(page(extra, true), week);
    const hours = regularHours(label, "swim", week, EDITION_START, EDITION_END, source);
    hours.facilityOnly = true;
    hours.notes.push("Afgreiðslutímar þjónustumiðstöðvarinnar gilda ekki um sjósund eða sjávarlónið.");
    return { hours: [hours], exceptions, specialHours: { url: extraUrl, checkedAt: source.checkedAt } };
  },
};
