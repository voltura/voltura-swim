import { load } from "cheerio";
import { extractText } from "unpdf";
import { assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END, interval, normalized, pageLines, pageTables,
  regularHours, weekFromLines } from "./iceland-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const thelamorkUrl = "https://www.horgarsveit.is/is/thjonusta/ithrottir-og-tomstundarstarf/ithrottamidstodin-a-thelamork";
export const holidayGuideUrl = "https://www.visitakureyri.is/static/files/2012-VISIT/pdf/activities-and-opening-hours-christmas-new-year-2026-upda.pdf";
export const earthLagoonUrl = "https://www.earthlagoon.is/is";
export const earthLagoonFaqUrl = "https://www.earthlagoon.is/faq?lang=en";
export const geoSeaHoursUrl = "https://www.geosea.is/about-us/geosea";
export const geoSeaEnglishHoursUrl = "https://www.geosea.is/en/about-us/geosea";
export const fjorubodinHoursUrl = "https://www.fjorubodin.is/";
export const fjorubodinTermsUrl = "https://www.fjorubodin.is/terms-condition";
const holidayEnd = "2027-01-02";

const holidayHeader = "21 Dec 22 Dec 23 Dec 24 Dec 25 Dec 26 Dec 27 Dec 28 Dec 29 Dec 30 Dec 31 Dec 1 Jan 2 Jan";
const thelamorkHolidayRow = "16:00-22:30 16:00-22:30 16:00-22.30 10:00-12:00 Closed 11:00-18:00 11:00-18:00 16:00-22.30 16:00-22.30 16:00-22.30 10:00-12:00 Closed 11:00-18:00";
const namedRow = (text, name, row) => {
  const match = text.indexOf(name);
  if (match < 0 || text.indexOf(name, match + name.length) !== -1 ||
      !text.slice(match).startsWith(name + " " + row + " ")) {
    throw new Error("Missing or changed dated pool row: " + name);
  }
};

export function parseThelamorkPool(html, source, pdfText) {
  const today = checkEdition(source);
  const $ = load(html);
  assertCapturedLines(pageLines($), ["Sundlaugin á Þelamörk, Jónasarlaug", "Síminn er 460 1780"]);
  const tables = pageTables($).filter(rows => rows[0]?.[0] === "Vetur 24. ágúst - 5. júní");
  if (tables.length !== 1 || tables[0][0][2] !== "Sumar 6. júní - 23. ágúst" ||
      tables[0].length !== 5 || tables[0].slice(1).some(row => row.length !== 4)) {
    throw new Error("Unexpected Jónasarlaug seasonal timetable");
  }
  const winter = weekFromLines(tables[0].slice(1).map(([label, time]) => label + ": " + time));
  const [[, , summerWeekday, weekdayTime], [, , summerWeekend, weekendTime]] = tables[0].slice(1);
  if (summerWeekday !== "Sunnudagar - fimmtudagar" || summerWeekend !== "Föstudagar - laugardagar") {
    throw new Error("Unexpected Jónasarlaug summer weekdays");
  }
  const summer = weekFromLines([
    "Mánudaga - fimmtudaga: " + weekdayTime, "Sunnudaga: " + weekdayTime,
    "Föstudaga - laugardaga: " + weekendTime,
  ]);
  const text = normalized(pdfText);
  if (today <= holidayEnd) {
    if (!text.includes("Christmas and New Year 2026-2027") || !text.includes(holidayHeader) ||
        !text.includes("Geothermal pools and baths Tel: (+354) Mon Tue Wed Thu Fri Sat Sun Mon Tue Wed Thu Fri Sat")) {
      throw new Error("Missing 2026–27 Visit Akureyri pool timetable header");
    }
    namedRow(text, "Geothermal pool - Sundlaugin Þelamörk 460 1780", thelamorkHolidayRow);
  }
  const exceptions = today <= holidayEnd ? [
    ["2026-12-24", "10:00-12:00"], ["2026-12-25"], ["2026-12-26", "11:00-18:00"],
    ["2026-12-27", "11:00-18:00"], ["2026-12-31", "10:00-12:00"], ["2027-01-01"],
  ].map(([date, time]) => ({ from: date, to: date, kind: "swim", intervals: time ? [interval(time)] : [] })) : [];
  return {
    hours: [
      regularHours("Vetraropnun", "swim", winter, today, "2027-06-05", source),
      regularHours("Sumaropnun", "swim", summer, "2027-06-06", "2027-08-23", source),
    ],
    exceptions,
    ...(today <= holidayEnd && { specialHours: { ...source, url: holidayGuideUrl } }),
  };
}

async function holidayGuide(fetchImpl) {
  const response = await fetchSourceResponse(holidayGuideUrl, { signal: AbortSignal.timeout(12000) },
    (destination, options) => fetchImpl(destination.href, options));
  if (!response.ok || response.url && response.url !== holidayGuideUrl ||
      !/^application\/pdf\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Visit Akureyri holiday guide unavailable: " + holidayGuideUrl);
  }
  const { text } = await extractText(await readSourceResponse(response, "bytes"), { mergePages: true });
  return text;
}

export function parseEarthLagoonHours(html, faq, source) {
  const today = checkEdition(source);
  const lines = pageLines(load(html));
  const faqLines = pageLines(load(faq));
  assertCapturedLines(lines, ["Jarðbaðshólar, 660 Mývatn", "Opið daglega: 12:00–22:00"]);
  assertCapturedLines(faqLines, [
    "Jarðbaðshólar, 660 Mývatn",
    "Walk-ins are welcome as long as we have lockers available.",
    "Guests can enjoy the baths until 21:40 in the wintertime and 22:40 in the summertime. Everyone has to leave the building before closing time.",
  ]);
  if (lines.some(line => line.startsWith("Opið daglega:") &&
      !/^Opið daglega: 12:00–22:00(?: Jólaopnun hér að neðan)?$/u.test(line))) {
    throw new Error("Conflicting Earth Lagoon regular hours");
  }
  if (today <= holidayEnd) {
    for (const [page, date, time] of [
      [lines, "24 desember", "12:00–16:00"], [lines, "25 desember", "12:00–16:00"],
      [lines, "31 desember", "12:00–16:00"], [lines, "1 janúar", "Lokað"],
      [faqLines, "24 December", "12:00–16:00"], [faqLines, "25 December", "12:00–16:00"],
      [faqLines, "31 December", "12:00–16:00"], [faqLines, "1 January", "Closed"],
    ]) {
      const expected = date + ": " + time;
      const rows = page.map(line => line.replace(/^(\d+)\. /u, "$1 ")).filter(line => line.startsWith(date + ": "));
      if (!rows.length || rows.some(line => line !== expected)) throw new Error("Conflicting Earth Lagoon holiday hours: " + date);
    }
  }
  const faqSource = { ...source, url: earthLagoonFaqUrl };
  return {
    hours: [
      { ...regularHours("Vetraropnun lóns", "swim", Array.from({ length: 7 }, () => [interval("12:00–21:40")]),
        today, EDITION_END, faqSource), facilityOnly: true },
      regularHours("Aðgangur háður lausum skápum", "entry", Array(7).fill(null), today, EDITION_END, faqSource),
    ],
    exceptions: today <= holidayEnd ? [
      ...["2026-12-24", "2026-12-25", "2026-12-31"].map(date => ({ from: date, to: date, kind: "swim", unconfirmed: true })),
      { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] },
    ] : [],
  };
}

export function parseGeoSeaHours(icelandic, english, source) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(icelandic)), [
    "desember - 28. febrúar", "16:00 - 22:00 (mán-fimmt)", "10:00 - 22:00 (föst-sun)",
    "Gestir geta notið baðanna til 21:45",
  ]);
  const lines = pageLines(load(english)).map(line => line === "Gests are able to enjoy the baths"
    ? "Guests are able to enjoy the baths" : line);
  assertCapturedLines(lines, [
    "December 1st - February 28th", "16:00 - 22:00 (Monday - Thursday)", "12:00 - 22:00 (Friday - Sunday)",
    "Guests are able to enjoy the baths", "until 21:45",
  ]);
  // Both operator pages agree on Monday–Thursday. The Friday–Sunday start and all festive dates are unresolved.
  const winterWeek = Array.from({ length: 7 }, (_, day) => day < 4 ? [interval("16:00-21:45")] : null);
  return {
    hours: [
      { ...regularHours("Vetraropnun lóns", "swim", winterWeek, today, EDITION_END, source), facilityOnly: true },
      regularHours("Aðgangur háður framboði", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    exceptions: CHRISTMAS_DATES.filter(date => date >= today).map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export function parseFjorubodinHours(html, terms, source) {
  const today = checkEdition(source);
  assertCapturedLines(pageLines(load(html)), [
    "Open daily from 9:00 - 20:00",
    "The beach baths are open during regular hours, and if you wish to visit outside of those times, a pre-booking is required along with key access arranged in advance.",
  ]);
  if (!pageLines(load(terms)).some(line => line.startsWith("Visitors are expected to pay for the visit in advance on the website fjorubodin.is. The payment is valid for one day and for the whole day"))) {
    throw new Error("Fjöruböðin advance-payment section changed: " + fjorubodinTermsUrl);
  }
  const week = Array.from({ length: 7 }, () => [interval("09:00-20:00")]);
  return {
    hours: [
      { ...regularHours("Opnunartími Fjörubaðanna", "swim", week, today, EDITION_END, source), facilityOnly: true },
      regularHours("Aðgangur með fyrirframgreiðslu", "entry", Array(7).fill(null), today, EDITION_END, source),
    ],
    exceptions: CHRISTMAS_DATES.filter(date => date >= today).map(date => ({ from: date, to: date, unconfirmed: true })),
  };
}

export const northIcelandVenuesForRefresh = () => [
  {
    slug: "thelamork", url: thelamorkUrl,
    async collect(source, _slug, { fetchImpl }) {
      const today = checkEdition(source);
      const [html, pdf] = await Promise.all([
        fetchNordicSource(thelamorkUrl, { fetchImpl }),
        today <= holidayEnd ? holidayGuide(fetchImpl) : "",
      ]);
      return parseThelamorkPool(html, source, pdf);
    },
  },
  {
    slug: "myvatn-nature-baths", url: earthLagoonUrl,
    async collect(source, _slug, { fetchImpl }) {
      checkEdition(source);
      const [html, faq] = await Promise.all([earthLagoonUrl, earthLagoonFaqUrl]
        .map(url => fetchNordicSource(url, { fetchImpl })));
      return parseEarthLagoonHours(html, faq, source);
    },
  },
  {
    slug: "geosea", url: geoSeaHoursUrl,
    async collect(source, _slug, { fetchImpl }) {
      checkEdition(source);
      const [icelandic, english] = await Promise.all([geoSeaHoursUrl, geoSeaEnglishHoursUrl]
        .map(url => fetchNordicSource(url, { fetchImpl })));
      return parseGeoSeaHours(icelandic, english, source);
    },
  },
  {
    slug: "fjorubodin", url: fjorubodinHoursUrl,
    async collect(source, _slug, { fetchImpl }) {
      checkEdition(source);
      const [html, terms] = await Promise.all([fjorubodinHoursUrl, fjorubodinTermsUrl]
        .map(url => fetchNordicSource(url, { fetchImpl })));
      return parseFjorubodinHours(html, terms, source);
    },
  },
];
