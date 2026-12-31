import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const skansenId = "dk-skansen-svoemmehal";
const skansenUrl = "https://oplevskansen.dk/bad-wellness/aabningstider.aspx";
const skansenHolidays = "https://oplevskansen.dk/bad-wellness/aabningstider/juleaabningstider-2026.aspx";
const gigantiumId = "dk-gigantium-svoemmehal";
const gigantiumUrl = "https://gigantium.dk/vand-wellness/";
const gigantiumTicketSource = "https://gigantium.dk/aabningstider/";

const clean = value => value.replace(/[\u200b\s]+/gu, " ").trim();
const minutes = value => {
  const match = /^(\d{1,2})[.:]([0-5]\d)$/u.exec(value);
  if (!match || Number(match[1]) > 23) throw new Error("Unrecognised Aalborg pool time");
  return Number(match[1]) * 60 + Number(match[2]);
};
const interval = (from, to) => {
  const start = minutes(from), end = minutes(to);
  if (start >= end) throw new Error("Invalid Aalborg pool interval");
  return { start, end };
};
const localDay = source => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
const weekdays = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag"];
const group = (source, label, kind, week, validFrom, validTo, notes = []) =>
  ({ source, label, kind, week, validFrom, validTo, notes });
const exception = (from, kind, intervals) => ({ from, to: from, kind, intervals });
const paragraphs = ($, scope) => scope.find("p").map((_, p) => clean($(p).text())).get().filter(Boolean);
const skansenTitle = ($, title) => {
  const header = $("h1").filter((_, h) => clean($(h).text()) === title);
  const scope = $(".Main.ContentField");
  if (header.length !== 1 || scope.length !== 1) throw new Error("Skansen opening page or edition changed");
  return paragraphs($, scope);
};
const skansenDates = [
  ["23/12", "2026-12-23"], ["24/12", "2026-12-24"], ["25/12", "2026-12-25"], ["26/12", "2026-12-26"],
  ["27/12", "2026-12-27"], ["28/12", "2026-12-28"], ["29/12", "2026-12-29"], ["30/12", "2026-12-30"],
  ["31/12", "2026-12-31"], ["1/1", "2027-01-01"], ["2/1", "2027-01-02"],
];
const skansenHolidayRows = (lines, heading, kind) => {
  const index = lines.indexOf(heading);
  if (index < 0 || lines.lastIndexOf(heading) !== index) throw new Error("Missing Skansen holiday section");
  return skansenDates.map(([label, date], offset) => {
    const row = /^(\d{1,2}\/\d{1,2})\s*:\s*(Lukket|(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2}))$/u.exec(lines[index + offset + 1] ?? "");
    if (row?.[1] !== label) throw new Error("Skansen holiday date missing or changed");
    return exception(date, kind, row[2] === "Lukket" ? [] : [interval(row[3], row[4])]);
  });
};

export function parseSkansenHours(html, source, id, holidayHtml) {
  const from = "2026-12-10", to = "2027-01-02";
  const date = localDay(source);
  if (id !== skansenId || source.url !== skansenUrl || date < from || date > to) {
    throw new Error("Skansen holiday edition not current");
  }
  const lines = skansenTitle(load(html), "Åbningstider i Skansen Bad & Wellness");
  const index = lines.indexOf("50 meter bassin");
  if (index < 0 || lines.lastIndexOf("50 meter bassin") !== index || lines[index + 7] !== "Fun") {
    throw new Error("Skansen public pool programme missing");
  }
  const week = [...weekdays, "Weekend og helligdage"].map((day, offset) => {
    const row = /^(.*?): kl\. (\d{1,2}\.\d{2}) til (\d{1,2}\.\d{2})$/u.exec(lines[index + offset + 1] ?? "");
    if (row?.[1] !== day) throw new Error("Skansen pool weekday missing");
    return [interval(row[2], row[3])];
  });
  week.push(week.at(-1));
  const tickets = lines.filter(line => line.startsWith("Billetsalget lukker:"));
  const cutoffs = tickets.length === 1 && /^Billetsalget lukker: mandag til torsdag kl\. (\d{1,2}\.\d{2}), fredag kl\. (\d{1,2}\.\d{2}) og weekend og helligdage kl\. (\d{1,2}\.\d{2})\.$/u.exec(tickets[0]);
  if (!cutoffs) throw new Error("Skansen last admission missing or changed");
  const admissions = week.map(([swim], i) => {
    const end = minutes(cutoffs[i < 4 ? 1 : i === 4 ? 2 : 3]);
    if (end > swim.end || end <= swim.start) throw new Error("Skansen admission and swimming contradict");
    return [{ start: swim.start, end }];
  });
  const holiday = skansenTitle(load(holidayHtml), "Juleåbningstider 2026");
  const specialSwim = skansenHolidayRows(holiday, "Svøm og wellness", "swim");
  const specialEntry = skansenHolidayRows(holiday, "Reception og billetsalg", "entry");
  for (const [i, row] of specialSwim.entries()) {
    const swim = row.intervals[0], entry = specialEntry[i].intervals[0];
    if (Boolean(swim) !== Boolean(entry) || swim && (entry.start !== swim.start || entry.end > swim.end)) {
      throw new Error("Skansen holiday admission and swimming contradict");
    }
  }
  const lapLabel = "50 meter bassin";
  const holidayLabel = "Svøm og wellness i juleferien";
  const ordinaryLap = {
    ...group(source, lapLabel, "swim", week, from, to),
    poolLength: 50,
  };
  return {
    hours: [
      ordinaryLap,
      group(source, holidayLabel, "swim", Array.from({ length: 7 }, () => []), from, to, [
        "Ferietiderne gælder svøm og wellness som helhed; de garanterer ikke enkelte bassiner eller baner.",
      ]),
      group(source, "Billetsalg", "entry", admissions, from, to),
    ],
    exceptions: [
      ...specialSwim.flatMap(row => [
        { ...row, label: holidayLabel },
        row.intervals.length ? { from: row.from, to: row.to, kind: "swim", label: lapLabel, unconfirmed: true }
          : { ...row, label: lapLabel },
      ]),
      ...specialEntry,
    ],
  };
}

export function parseGigantiumHours(html, source, id, ticketHtml) {
  const from = "2026-08-17", to = "2027-05-02";
  const date = localDay(source);
  if (id !== gigantiumId || source.url !== gigantiumUrl || date < from || date > to) {
    throw new Error("Gigantium timetable edition not current");
  }
  const $ = load(html);
  const panel = $("section").filter((_, n) =>
    $(n).find("h2,h3").toArray().some(h => clean($(h).text()) === "ÅbningstiderGigantium Vand & Wellness"));
  if (panel.length !== 1) throw new Error("Gigantium pool timetable not found");
  const lines = paragraphs($, panel);
  if (!lines.includes("Gældende fra d. 17. august 2026 til 2. maj 2027") ||
      !lines.some(line => line.includes("d. 24. d. 25. d. 26. og d. 31. december samt d. 1. januar.")) ||
      !lines.some(line => line.includes("Lukketiderne angiver, hvornår der kaldes op af bassinerne.")) ||
      !lines.some(line => line.includes("billetsalget lukker en time før bassinerne."))) {
    throw new Error("Gigantium edition, closure or admission evidence changed");
  }
  const tickets = load(ticketHtml);
  if (!tickets("p").toArray().some(p =>
    clean(tickets(p).text()).includes("billetsalg til svømmehallen en halv time før bassinernes lukketid."))) {
    throw new Error("Gigantium conflicting admission source changed; recheck both pages");
  }
  const dayNames = [...weekdays, "Lørdag", "Søndag/Helligdage"];
  const reviewedRows = dayNames.map(day => {
    const rows = lines.filter(line => line.startsWith(day + ":"));
    if (rows.length !== 1) throw new Error("Gigantium pool weekday missing or changed");
    return rows[0];
  });
  const closed = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
  const shift = (value, n) => new Date(Date.parse(value + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  const localWeekday = (new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7;
  const weekStart = shift(date, -localWeekday), weekEnd = shift(weekStart, 6);
  const currentWeek = reviewedRows.some(line => line.endsWith(": Lukket"));
  if (currentWeek) {
    // The operator's two pages now display actual weekday closures for
    // this particular week. Accept only the named holiday closure dates,
    // with an identical published weekly table on the second authority.
    // These are not permanent Thursday/Friday rules for the season.
    const otherRows = dayNames.map(day => {
      const rows = tickets("p").toArray().map(p => clean(tickets(p).text())).filter(line => line.startsWith(day + ":"));
      if (rows.length !== 1) throw new Error("Gigantium current-week corroboration missing");
      return rows[0];
    });
    if (!same(reviewedRows, otherRows) || reviewedRows.some((line, i) =>
      line.endsWith(": Lukket") !== closed.includes(shift(weekStart, i)))) {
      throw new Error("Gigantium current-week closure dates or corroboration changed");
    }
  }
  const week = reviewedRows.map(line => {
    if (currentWeek && line.endsWith(": Lukket")) return [];
    const row = /^.+: (\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})$/u.exec(line);
    if (!row) throw new Error("Gigantium pool weekday missing or changed");
    return [interval(row[1], row[2])];
  });
  const supplement = { ...source, url: gigantiumTicketSource };
  if (currentWeek) {
    const swim = "Offentlig svømning";
    const gate = "Billetsalg ikke bekræftet";
    return {
      currentWeek: true,
      hours: [
        group(source, swim, "swim", week, weekStart, weekEnd, [
          "Den aktuelle uges offentlige tider. Undervisning og klubtræning kan begrænse adgangen til enkelte bassiner eller baner."
        ]),
        group(source, gate, "entry", Array(7).fill(null), weekStart, weekEnd, [
          "Billetsalgets sidste tidspunkt er ikke bekræftet: operatørens sider angiver henholdsvis 30 og 60 minutter før bassinlukning."
        ]),
      ],
      hoursSupplement: supplement,
      exceptions: closed.filter(day => day >= weekStart && day <= weekEnd)
        .map(day => ({ ...exception(day, "swim", []), label: swim })),
    };
  }
  // The operator explicitly groups public holidays with Sundays, except
  // the named shutdowns above. These are Easter holidays inside this edition.
  const easter = ["2027-03-25", "2027-03-26", "2027-03-28", "2027-03-29"];
  return {
    hours: [
      group(source, "Offentlig svømning", "swim", week, from, to, [
        "Undervisning og klubtræning kan begrænse adgangen til enkelte bassiner eller baner.",
      ]),
      // Null entry windows keep the pool timetable visible but prevent
      // the planner from treating any unchecked arrival as confirmed.
      group(source, "Billetsalg ikke bekræftet", "entry", Array(7).fill(null), from, to, [
        "Billetsalgets sidste tidspunkt er ikke bekræftet: operatørens sider angiver henholdsvis 30 og 60 minutter før bassinlukning.",
      ]),
    ],
    hoursSupplement: supplement,
    exceptions: [...closed.map(day => exception(day, "swim", [])), ...easter.map(day => exception(day, "swim", week[6]))],
  };
}

// A verified actual-week edition must not erase the last-good ordinary
// programme or refresh its older timestamps. Clip the older scope around
// the newly checked week; its future/past windows remain stale until the
// operator again publishes the ordinary weekday table.
export function retainGigantiumRegular(section, programme) {
  if (!programme.currentWeek) return programme;
  const [swim, gate] = programme.hours;
  const source = swim.source, start = swim.validFrom, end = swim.validTo;
  const previous = section.sources?.hours;
  if (Date.parse(previous?.checkedAt) > Date.parse(source.checkedAt) ||
      section.sources?.hoursSupplement && section.sources.hoursSupplement.url !== gigantiumTicketSource ||
      section.closure || section.holidays?.length) throw new Error("Independent Gigantium programme needs review");
  const shift = (value, n) => new Date(Date.parse(value + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  const retained = [];
  for (const old of section.hours) {
    if (old.source?.url !== gigantiumUrl || !(Date.parse(old.source.checkedAt) <= Date.parse(source.checkedAt)) ||
        !old.validFrom || !old.validTo) throw new Error("Independent Gigantium programme needs review");
    // Keep the programme labels and scopes identical across dated editions.
    // The availability model then suppresses superseded, stale scopes on
    // dates governed by the currently verified edition.
    if (!(old.label === swim.label && old.kind === "swim" || old.label === gate.label && old.kind === "entry") ||
        old.facilityOnly !== (old.kind === "swim" ? swim.facilityOnly : gate.facilityOnly) ||
        old.poolName || old.poolLength || old.poolKind || old.bookingSlots || old.weeklyBookingSlots) {
      throw new Error("Independent Gigantium programme needs review");
    }
    if (old.validFrom === start && old.validTo === end) continue;
    if (old.validFrom < start) retained.push({ ...old, validTo: old.validTo < start ? old.validTo : shift(start, -1) });
    if (old.validTo > end) retained.push({ ...old, validFrom: old.validFrom > end ? old.validFrom : shift(end, 1) });
  }
  const oldExceptions = [];
  for (const rule of section.exceptions) {
    if (rule.from <= end && rule.to >= start) {
      // Do not discard an independently reviewed exception or unknown
      // date. The exact known holiday closures are the only superseded rows.
      if (rule.kind !== "swim" || rule.unconfirmed || rule.intervals?.length !== 0 ||
          rule.label && !["Offentlig svømning", swim.label].includes(rule.label) ||
          !programme.exceptions.some(next => next.from === rule.from && next.to === rule.to)) {
        throw new Error("Independent Gigantium weekly exception needs review");
      }
      continue;
    }
    // Retain exact old exceptions under the same programme scope. On
    // dates outside the current week its edition is superseded by the
    // retained ordinary programme's original (unrefreshed) source.
    if (rule.kind !== "swim" || rule.label && rule.label !== "Offentlig svømning") {
      throw new Error("Independent Gigantium seasonal exception needs review");
    }
    oldExceptions.push({ ...rule, label: "Offentlig svømning" });
  }
  return { ...programme, hours: [...programme.hours, ...retained], exceptions: [...programme.exceptions, ...oldExceptions] };
}

export const aalborgPools = [
  { id: skansenId, url: skansenUrl, parse: parseSkansenHours,
    extra: ({ fetchImpl }) => fetchNordicSource(skansenHolidays, { fetchImpl }) },
  { id: gigantiumId, url: gigantiumUrl, parse: parseGigantiumHours, extraUrl: gigantiumTicketSource,
    retainRegular: retainGigantiumRegular,
    extra: ({ fetchImpl }) => fetchNordicSource(gigantiumTicketSource, { fetchImpl }) },
];
