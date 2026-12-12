import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges, makeGroup } from "./swedish-timetable.mjs";

const hoursUrl = "https://tanumstrand.se/oppettider-priser/";
const christmasUrl = "https://tanumstrand.se/paket/julaftonspaket/";
const newYearUrl = "https://tanumstrand.se/paket/nyarspaket/";
const seasonStart = "2026-10-01";
const seasonEnd = "2027-06-18";
const holidayEnd = "2027-01-01";
const regular = /^(?:Kl[.]? )?(\d{1,2}[.]\d{2}\s*[–-]\s*\d{1,2}[.]\d{2})$/iu;
const night = /^Fre och lör från 1 oktober 2026 till 18 juni 2027 [–-] Nightspa kl (17[.]30\s*[–-]\s*23[.]00)$/iu;
const christmasDates = [
  ["2026-12-23", "Onsdag 23 december:", "23"],
  ["2026-12-24", "Torsdag 24 december:", "16"],
  ["2026-12-25", "Fredag 25 december:", "20"],
];

function texts($, nodes) {
  return nodes.toArray().filter(node => !$(node).closest(bookingHidden).length)
    .map(node => normal($(node).clone().find(bookingHidden).remove().end().text()));
}

function canonical($, url) {
  return $ && $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
}

function holidayProof($, heading, pattern) {
  const match = $("h6").filter((_, node) => normal($(node).text()) === heading);
  const rows = texts($, match.next("ul").children("li")).filter(row => row.startsWith("SPA Horisont öppet "));
  return match.length === 1 && rows.length === 1 && pattern.test(rows[0]);
}

export function tanumHorisontHours($, venue, source, today, newYear, christmasHtml) {
  if (venue.id !== "tanumstrand-spa-horisont" || source.url !== hoursUrl || !canonical($, hoursUrl)
      || texts($, $("#content h1")).join() !== "Öppettider & Priser") {
    throw new Error("Unrecognized Spa Horisont hours page");
  }
  const access = texts($, $("#content p")).filter(row => row.startsWith("SPA Horisont är öppet året om"));
  if (access.length !== 1 || !/\. Vi tar emot drop in i mån av plats, men vi rekommenderar varmt att du förbokar din SPA-entré innan ankomst\./u.test(access[0])) {
    throw new Error("Missing current Spa Horisont drop-in terms");
  }
  const heading = "Öppettider alla dagar om året:";
  const groups = $("#content .elementor-widget-container").filter((_, el) =>
    texts($, $(el).children("p")).includes(heading));
  const timetableHeading = groups.children("p").filter((_, el) => normal($(el).text()) === heading);
  if (groups.length !== 1 || timetableHeading.length !== 1) throw new Error("Missing unique Spa Horisont timetable");
  const timetable = texts($, timetableHeading.nextUntil("h6", "p")).filter(Boolean);
  const scopeEnd = timetable.findIndex(row => /^Vi ber om er förståelse att hålla er tid\b/u.test(row));
  const rows = [heading, ...timetable.slice(0, scopeEnd < 0 ? undefined : scopeEnd)];
  const matches = rows.slice(1, 5).map(row => row.match(regular));
  if (matches.length !== 4 || matches.some(match => !match)) throw new Error("Incomplete Spa Horisont timetable");
  const ordinary = matches.map(match => clockRanges(match[1])[0]);
  if (ordinary.some((item, index) => !item || index > 0 && item.start < ordinary[index - 1].end)) {
    throw new Error("Overlapping Spa Horisont sessions");
  }
  const season = rows[5]?.match(night);
  if ((today <= seasonEnd && !season) || rows.length > (season ? 6 : 5)) {
    throw new Error("Missing or conflicting Spa Horisont Nightspa edition");
  }
  const spec = { kind: "swim", label: "Spa Horisont" };
  const recurring = makeGroup(spec, Array.from({ length: 7 }, () => ordinary), source);
  const hours = [recurring];
  const exceptions = [];
  if (today <= seasonEnd) {
    const last = clockRanges(season[1])[0];
    if (last.start !== ordinary.at(-1).start || last.end <= ordinary.at(-1).end) {
      throw new Error("Nightspa is not a replacement for the final ordinary sitting");
    }
    const nights = [...ordinary.slice(0, -1), last];
    const skip = new Set([...christmasDates.map(([day]) => day), holidayEnd]);
    for (let day = today > seasonStart ? today : seasonStart; day <= seasonEnd; day = addDays(day, 1)) {
      if ((weekday(day) === 4 || weekday(day) === 5) && !skip.has(day)) {
        exceptions.push({ from: day, to: day, ...spec, intervals: nights });
      }
    }
  }
  const christmas = christmasHtml && load(christmasHtml);
  for (const [date, text, end] of christmasDates) {
    if (date < today) continue;
    const pattern = new RegExp("^SPA Horisont öppet 09[.]00\\s*[-–]\\s*" + end + "[.]00 [–-] Drop in eller förboka\\b", "u");
    if (!canonical(christmas, christmasUrl) || texts(christmas, christmas("h1")).join() !== "Julaftonspaket"
        || !holidayProof(christmas, text, pattern) || ordinary[0].start !== 540) {
      throw new Error("Missing exact Spa Horisont Christmas exception on " + date);
    }
    // The operator publishes the facility envelope, rather than individual holiday sittings.
    // On Christmas Day it only rules out the evening extension. A different envelope cannot
    // certify a full list of exact sittings; the reviewed visit link gives the stated hours.
    const sameAsOrdinary = end === "20" && ordinary.at(-1).end === 1200;
    exceptions.push({ from: date, to: date, ...spec, ...(sameAsOrdinary
      ? { intervals: ordinary } : { unconfirmed: true }) });
  }
  if (today <= holidayEnd) {
    if (!canonical(newYear, newYearUrl) ||
        texts(newYear, newYear("h3")).filter(row => /^Välkommen att fira in 2027 med oss på TanumStrand\b/u.test(row)).length !== 1 ||
        !holidayProof(newYear, "Alla dagar:", /^SPA Horisont öppet 09[.]00[-–]20[.]00 och på nyårsdagen till 23[.]00 [–-] Drop in eller förboka\b/u)) {
      throw new Error("Missing exact Spa Horisont New Year exception");
    }
    exceptions.push({ from: holidayEnd, to: holidayEnd, ...spec, unconfirmed: true });
  }
  exceptions.sort((a, b) => a.from.localeCompare(b.from));
  return { hours, exceptions, reservationOnly: false };
}
