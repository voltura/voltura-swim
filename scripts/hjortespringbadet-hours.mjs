import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const id = "dk-hjortespringbadet";
const officialSite = "https://go.herlev.dk/hjortespringbadet";
const statusPage = "https://hjortespringbadet.statusside.dk/";
const statusApi = statusPage + "wp-json/statusmate/v1/status";
const weekdays = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const oneDay = 86_400_000;
const closureText = "Hjortespringbadet er midlertidigt lukket.";

function parseWeek(html) {
  const $ = load(html);
  const rows = $(".dynamic-opening-hours__list > li").toArray();
  if ($('a[rel="home"]').attr("href") !== statusPage.slice(0, -1) || rows.length !== 7) {
    throw new Error("Missing Hjortespringbadet weekly timetable at " + statusPage);
  }
  return rows.map((row, index) => {
    const cells = $(row).children("div").toArray().map(cell => $(cell).text().trim());
    const intervals = cells[1]?.split(/,\s*/u).map(text => {
      const time = /^([01]\d|2[0-3]):([0-5]\d)\s*[-–]\s*([01]\d|2[0-3]):([0-5]\d)$/u.exec(text);
      if (!time) throw new Error("Unrecognized Hjortespringbadet hours at " + statusPage + ": " + text);
      const [, fromHour, fromMinute, toHour, toMinute] = time.map(Number);
      return { start: fromHour * 60 + fromMinute, end: toHour * 60 + toMinute };
    });
    if (cells[0] !== weekdays[index] + ":" || intervals?.length !== (index < 5 ? 2 : 1) ||
        index < 5 && (intervals[0].start !== 360 || intervals[0].end !== 570) ||
        intervals.some(({ start, end }, i) => end - start <= 60 || i > 0 && start < intervals[i - 1].end)) {
      throw new Error("Unexpected Hjortespringbadet timetable row at " + statusPage + ": " + weekdays[index]);
    }
    return intervals;
  });
}

function operationalStatus(json) {
  const status = JSON.parse(json);
  if (status.app?.homeUrl !== statusPage.slice(0, -1) || typeof status.isManuallyClosed !== "boolean" ||
      !Array.isArray(status.facilities) || !Array.isArray(status.incidents)) {
    throw new Error("Incomplete Hjortespringbadet operating status at " + statusApi);
  }
  const saunas = ["Sauna (Dameomklædning)", "Sauna (Herreomklædning)"];
  return {
    closed: status.isManuallyClosed,
    saunaListed: saunas.every(title => status.facilities.some(facility =>
      facility?.title === title && facility.type === "secondary" && facility.post_status === "publish")),
  };
}

function makeIntervals(intervals, closingOffset) {
  return intervals.map(({ start, end }) => ({ start, end: end - closingOffset,
    ...(start === 360 && end === 570 && { note: "Kun banesvømning" }) }));
}

function holidayExceptions(week, today) {
  // GOHerlev publishes the school-holiday timetable and five annual
  // closure dates. The municipal school calendar supplies the 2026/27 dates.
  const holidayPeriods = [
    ["2026-12-18", "2027-01-03"], ["2027-02-15", "2027-02-19"],
    ["2027-03-22", "2027-03-29"], ["2027-05-06", "2027-05-09"],
    ["2027-05-17", "2027-05-17"], ["2027-06-26", "2027-08-08"],
  ];
  const holidayDates = new Set(["2027-03-25", "2027-03-26", "2027-03-28", "2027-03-29",
    "2027-05-06", "2027-05-16", "2027-05-17"]);
  const closedDates = new Set(["01-01", "12-24", "12-25", "12-26", "12-31"]);
  const year = Number(today.slice(0, 4));
  const dates = new Set([...holidayDates, ...[year, year + 1].flatMap(y => [...closedDates].map(day => `${y}-${day}`))]);
  for (const [from, to] of holidayPeriods) {
    for (let day = Date.parse(from); day <= Date.parse(to); day += oneDay) {
      dates.add(new Date(day).toISOString().slice(0, 10));
    }
  }
  return [...dates].sort().flatMap(date => {
    if (closedDates.has(date.slice(5))) return [{ from: date, to: date, intervals: [] }];
    const index = (new Date(date).getUTCDay() + 6) % 7;
    if (!holidayDates.has(date) && (index === 4 || index >= 5)) return [];
    const intervals = holidayDates.has(date) ? [{ start: 480, end: 1020 }]
      : [week[index][0], { start: 600, end: 1260 }];
    return [
      { from: date, to: date, kind: "swim", intervals: makeIntervals(intervals, 30) },
      { from: date, to: date, kind: "entry", intervals: makeIntervals(intervals, 60) },
    ];
  });
}

export const hjortespringbadetPool = {
  id,
  url: statusPage,
  async collect({ fetchImpl, source, facility, section }) {
    if (facility.name !== "Hjortespringbadet" || facility.municipalityCode !== "163" || section.id !== id ||
        !section.website?.startsWith(officialSite + "/")) {
      throw new Error("Unexpected Hjortespringbadet catalogue destination");
    }
    const [page, status] = await Promise.all([statusPage, statusApi].map(url => fetchNordicSource(url, { fetchImpl })));
    const week = parseWeek(page);
    // The operator's linked status page both serves the same seven-day
    // timetable and confirms whether the whole hall is currently closed.
    const today = localDate.format(new Date(source.checkedAt));
    const { closed, saunaListed } = operationalStatus(status);
    return {
      hours: [
        { kind: "swim", label: "Svømning", source, notes: [], week: week.map(day => makeIntervals(day, 30)) },
        { kind: "entry", label: "Billetsalg", source, notes: [], week: week.map(day => makeIntervals(day, 60)) },
      ],
      exceptions: [
        { from: "2026-12-07", to: "2026-12-09", intervals: [] },
        ...holidayExceptions(week, today),
      ],
      ...(closed && { closure: { text: closureText, url: statusPage, from: today, ongoing: true } }),
      closed,
      saunaListed,
      status: { url: statusApi, checkedAt: source.checkedAt },
    };
  },
  applyDetails(_facility, section, { closed, saunaListed, status }) {
    if (!closed && section.closure?.url === statusPage && section.closure.text === closureText) delete section.closure;
    section.sources.status = status;
    section.statusRequired = true;
    if (saunaListed) section.amenities.sauna = { available: true, source: status };
  },
};
