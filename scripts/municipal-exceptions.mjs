import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays, weekdayStart, bookingHidden, minutes, clockRanges, dateOf, lines, heading, addOverride, combineSwimWindows, weeklyCell } from "./swedish-timetable.mjs";

export function listedAdmission(windows, lead, cutoff = 1440) {
  const staffed = windows.filter(window => !listedMemberHours(window))
    .map(({ start, end }) => ({ start, end }));
  return combineSwimWindows(staffed).map(({ start, end }) => ({ start, end: Math.min(end - lead, cutoff) }))
    .filter(({ start, end }) => start < end);
}

function listedMemberHours(window) {
  return /meröppet/iu.test(window.note ?? "");
}

function listedExceptions(html, url, today, hours, admissionLead, holidayMemberVenue) {
  const $ = load(html);
  const notices = [];
  const exceptions = [];
  const swimming = hours.filter(group => group.kind === "swim");
  const entry = hours.find(group => group.kind === "entry");
  for (const node of $("main li").toArray()) {
    const line = normal($(node).text());
    if (!weekdayStart.test(line)) continue;
    const date = dateOf(line, today);
    const weekday = weekdays.indexOf(line.match(weekdayStart)?.[0].toLowerCase());
    if (!date || (new Date(date).getUTCDay() + 6) % 7 !== weekday) continue;
    if (date < today) continue;
    const scoped = /undervisningsbassäng|familjedel|hopplagun|relax/iu.test(line);
    if (scoped) {
      notices.push({ text: line, url, from: date, to: date });
      if (/\bfamiljedel(?:en)?\b.*\bstängda?\b/iu.test(line)) {
        const family = swimming.find(group => group.label === "Familjedelen");
        if (family) addOverride(exceptions, family, date, []);
      }
      continue;
    }
    const swimmable = line.slice(line.indexOf(":") + 1);
    let intervals;
    try { intervals = weeklyCell(swimmable); } catch { intervals = null; }
    const close = line.match(/\b(?:badhuset|badet) stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const gate = line.match(/\bkassan stänger (?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const first = line.match(/\b(?:badhuset|badet) öppnar (?:redan )?(?:klockan )?(\d{1,2})[.:](\d{2})/iu);
    const swimEnd = close ? minutes(close[1], close[2]) : 1440;
    const entryEnd = gate ? minutes(gate[1], gate[2]) : 1440;
    const hasExactHours = intervals?.length || intervals && /\bstängt\b/iu.test(swimmable);
    const memberHoursCancelled = $(node).siblings("li").toArray().some(item => /^meröppet utgår/iu.test(normal($(item).text())));
    if (!hasExactHours && !close && !gate && !first &&
      /information kommer inom kort|^\s*\d[\d.:]*\s*[-–—]/iu.test(swimmable)) {
      for (const group of hours) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
    }
    for (const [index, group] of swimming.entries()) {
      let windows = hasExactHours ? intervals : group.week[weekday];
      if (hasExactHours && group.label === "Familjedelen") {
        // The facility-wide holiday window does not replace the family area's separate opening hours.
        windows = intervals.flatMap(window => (group.week[weekday] ?? []).map(regular => ({
          ...window, start: Math.max(window.start, regular.start), end: Math.min(window.end, regular.end),
        })).filter(({ start, end }) => start < end));
      }
      if (first && !hasExactHours && windows?.length) {
        const [regular, ...rest] = windows;
        const start = minutes(first[1], first[2]);
        if (start < regular.end) windows = [{ ...regular, start }, ...rest];
      }
      if (windows && (hasExactHours || close || first)) {
        const scheduled = memberHoursCancelled ? windows.filter(window => !listedMemberHours(window)) : windows;
        const limited = scheduled.map(interval => ({ ...interval, end: Math.min(interval.end, swimEnd) }))
          .filter(({ start, end }) => start < end);
        addOverride(exceptions, group, date, limited);
        if (!index && entry) addOverride(exceptions, entry, date, listedAdmission(limited, admissionLead, entryEnd));
      }
    }
    if (gate && !hasExactHours && !close && !first && entry) {
      exceptions.push({ from: date, to: date, label: entry.label, kind: entry.kind, cap: entryEnd });
    }
    if (!intervals && !close && !gate && !first) notices.push({ text: line, url, from: date, to: date });
  }
  // The explicitly cancelled pass-holder swim is independent from public hours.
  // Some ordinarily affected weekdays do not have their own holiday row.
  if (holidayMemberVenue) {
    const selector = holidayMemberVenue === "hallstavik-badhus" ? "main h2, main p" : "main h2";
    const christmas = $(selector).filter((_, node) => /^jul och nyår$/iu.test(normal($(node).text())));
    const rows = christmas.length === 1 ? christmas.next("ul").children("li").toArray().map(node => normal($(node).text())) : [];
    if (rows.some(row => /^meröppet utgår hela perioden[.]?$/iu.test(row))) {
      const dates = rows.filter(row => weekdayStart.test(row)).map(row => {
        const date = dateOf(row, today);
        return date && weekdays[weekday(date)] === row.match(weekdayStart)[0].toLowerCase() ? date : undefined;
      });
      const from = dates[0], to = dates.at(-1);
      if (!from || !to || from.slice(5, 7) !== "12" || to.slice(5, 7) !== "01" || Number(to.slice(0, 4)) !== Number(from.slice(0, 4)) + 1
        || to > addDays(from, 31) || dates.some((date, index) => !date || index > 0 && date <= dates[index - 1])) {
        throw new Error("Unrecognized municipal Christmas Meröppet period");
      }
      for (let date = today > from ? today : from; date <= to; date = addDays(date, 1)) {
        for (const group of swimming) {
          if (exceptions.some(item => item.from === date && item.label === group.label && item.kind === group.kind)) continue;
          const regular = group.week[weekday(date)];
          if (regular?.some(listedMemberHours)) addOverride(exceptions, group, date, regular.filter(window => !listedMemberHours(window)));
        }
      }
    }
  }
  return { exceptions, notices };
}

export function rimboHolidayNotice(html, { date, url }) {
  const $ = load(html);
  const details = $("main .eventpage-dl dt").toArray().map(label =>
    [normal($(label).text()), normal($(label).next("dd").text())]);
  const values = new Map(details);
  const time = values.get("Tid:");
  const announcedDate = values.get("Datum:");
  if (!heading($, "^En jul för alla$").length || values.get("Plats:") !== "Rimbo, Rimbo badhus" ||
    values.get("Kostnad:") !== "Kostnadsfri" || !time || !clockRanges(time)?.length ||
    !announcedDate || dateOf(announcedDate, date) !== date ||
    !lines($, $("main .eventpage-text p")).some(row => /bad, dusch och bastu finns/iu.test(row))) {
    throw new Error("Missing Rimbo holiday event confirmation");
  }
  return { from: date, to: date, text: `En jul för alla ${time}. Fri entré med bad, dusch och bastu.`, url };
}

export function rimboRestrictedHolidayNotice(html, { date, url }) {
  const $ = load(html);
  $("nav,aside,footer,header,[role='navigation'],[inert]," + bookingHidden).remove();
  $("[style]").filter((_, node) =>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style") ?? "")).remove();
  const title = $("main h1");
  const sessions = $("main h3").filter((_, node) =>
    /^Bad för barn med särskilda behov\b/iu.test(normal($(node).text())));
  const label = normal(sessions.text());
  const copy = sessions.nextUntil("h1,h2,h3,h4", "p").toArray().map(node => normal($(node).text()));
  const time = copy.find(row => /^Klockan \d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/iu.test(row))?.slice(8).trim();
  const dateLabel = label.split(/\s+[-–]\s+/u)[1] ?? "";
  if (title.length !== 1 || normal(title.text()) !== "Jullov på Rimbo badhus" || sessions.length !== 1) {
    throw new Error("Missing Rimbo restricted holiday swim confirmation");
  }
  if ([label, ...copy].some(row =>
    /^Bad för barn med särskilda behov\b.*\binställt\b|^(?:Badet|Badtiden|Badpasset|Aktiviteten) är inställ[dt]\b/iu.test(row))) return null;
  const announced = dateOf(dateLabel, date);
  if (!announced || !weekdayStart.test(dateLabel) || weekdays[weekday(announced)] !== dateLabel.match(weekdayStart)[0].toLowerCase() ||
    !time || clockRanges(time)?.length !== 1 || !copy.some(row => /^Badhuset är reserverat\b/iu.test(row)) ||
    !copy.some(row => /\bföranmälan krävs\b/iu.test(row))) {
    throw new Error("Missing Rimbo restricted holiday swim confirmation");
  }
  // An explicit rescheduling supersedes this notice. Do not retain the old date.
  if (announced !== date) return null;
  return { from: date, to: date, text: `Bad för barn med särskilda behov ${time}. Föranmälan krävs.`, url };
}

export const hallstavikHolidayUrl = "https://www.norrtalje.se/nyheterna/2026-12/jullov-pa-hallstavik-badhus/";

// Activities supplement the operator's dated timetable. They never imply
// public admission, availability on closed days, or an entire pool closure.
export function hallstavikHolidayNotices(html, today, previous = []) {
  const $ = load(html);
  $("nav,aside,footer,header,[role='navigation'],[inert]," + bookingHidden).remove();
  $("[style]").filter((_, node) =>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style") ?? "")).remove();
  const title = $("main h1");
  if (title.length !== 1 || normal(title.text()) !== "Jullov på Hallstavik badhus" ||
      !lines($, $("main .topDate")).includes("15 december 2026")) {
    throw new Error("Unconfirmed Hallstavik holiday programme edition");
  }
  const notices = [];
  const add = (name, checks, from, to, text) => {
    if (to < today) return;
    const section = $("main h2").filter((_, node) => name.test(normal($(node).text())));
    const paragraphs = section.length === 1 ? lines($, section.nextUntil("h1,h2,h3,h4", "p")) : [];
    if (paragraphs.some(row => /(?:^|\s)(?:är|blir)\s+inställ(?:d|t|da)\b/iu.test(row))) return;
    if (checks.every(check => paragraphs.some(row => check.test(row)))) {
      notices.push({ from, to, text, url: hallstavikHolidayUrl });
    } else {
      const lastGood = previous.find(item => item.url === hallstavikHolidayUrl && item.from === from && item.to === to);
      if (lastGood) notices.push(lastGood);
    }
  };
  add(/^Wibitbana$/u, [/^22 december\s*[-–]\s*11 januari$/u,
    /^Vardagar 13[.]00\s*[-–]\s*16[.]00, helger 12[.]00\s*[-–]\s*15[.]00$/u, /^Ordinarie entré[.]$/u],
    "2026-12-22", "2027-01-11",
    "Wibitbana under jullovet: vardagar 13.00–16.00 och helger 12.00–15.00, när badhuset är öppet. Ordinarie entré.");
  // The municipal headline currently misspells “onsdag” as “onsadg”.
  add(/^Bad för barn med särskilda behov\s*[-–]\s*(?:onsdag|onsadg) 30 december$/iu,
    [/^Klockan 09[.]00\s*[-–]\s*11[.]00$/u, /^Badhuset är reserverat\b/u, /\bföranmälan krävs\b/iu],
    "2026-12-30", "2026-12-30",
    "Badhuset är reserverat 09.00–11.00 för barn med särskilda behov. Föranmälan krävs. Allmänhetens badtider visas separat.");
  add(/^Sjöjungfrusim\s*[-–]\s*tisdag 5 januari$/iu,
    [/^Klockan 12[.]00\s*[-–]\s*12[.]30 samt 12[.]45\s*[-–]\s*13[.]15$/u, /\bföranmälan krävs\b/iu,
      /^För simkunniga barn\b/u, /^Ordinarie entré[.]$/u],
    "2027-01-05", "2027-01-05",
    "Sjöjungfrusim för simkunniga barn 12.00–12.30 och 12.45–13.15. Föranmälan krävs. Ordinarie entré.");
  return notices;
}

export function municipalExceptions(venue, html, today, hours, admissionLead) {
  const norrtalje = venue.municipalityCode === "0188" &&
    ["norrtalje-badhus", "hallstavik-badhus", "rimbo-badhus"].includes(venue.id);
  let recognized;
  if (norrtalje) {
    // Entity-encoded headings are ordinary text after parsing. Require the exact venue,
    // not a general navigation label or another municipal pool's timetable.
    const $ = load(html);
    $("nav,aside,footer,header,[role='navigation'],[inert]," + bookingHidden).remove();
    $("[style]").filter((_, node) =>
      /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style") ?? "")).remove();
    const headings = $("main h1");
    const title = normal(headings.text()).toLocaleLowerCase("sv");
    recognized = headings.length === 1 && title === ("Alla planerade avvikande öppettider på " + venue.name).toLocaleLowerCase("sv")
      && $("main li").toArray().some(node => {
        const line = normal($(node).text());
        return weekdayStart.test(line) && dateOf(line, today);
      });
    html = $.html();
  } else recognized = /avvikande\s+öppettider/iu.test(html);
  if (!recognized) throw new Error("Unrecognized exception schedule");
  return listedExceptions(html, venue.exceptionsUrl, today, hours, admissionLead,
    norrtalje && ["rimbo-badhus", "hallstavik-badhus"].includes(venue.id) ? venue.id : undefined);
}
