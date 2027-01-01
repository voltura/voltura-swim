import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";

// Skrea Camping, pool (skreacamping.se/Om).
// The pool timetable is a dated list for one season ("Poolen – öppettider
// 2027"): scattered pre-season dates, daily ranges for the summer, scattered
// after-season dates, and "Poolen är stängd övriga dagar". It follows the
// parseSitevisionSwimCalendar shape: one swim group with an empty week and
// one exception per open date range, plus a seasonal closure outside the
// season. The reception hours on the same page are a different timetable and
// are not used. The page notes that hours can change in bad weather.
const months = { jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
const monthName = "(?:jan(?:uari)?|feb(?:ruari)?|mar(?:s)?|apr(?:il)?|maj|jun(?:i)?|jul(?:i)?|aug(?:usti)?|sep(?:tember)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const timeRange = /(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/u;

function monthOf(name) {
  return months[name.toLowerCase().slice(0, 3)];
}

function iso(year, day, month) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function expandList(text, year) {
  const dates = [];
  for (const item of text.split(/,\s*|\s+och\s+/u).map(part => part.trim()).filter(Boolean)) {
    const range = new RegExp(`^(\\d{1,2})\\s*[–-]\\s*(\\d{1,2})\\s+(${monthName})$`, "u").exec(item)
      ?? new RegExp(`^(\\d{1,2})\\s+(${monthName})\\s*[–-]\\s*(\\d{1,2})\\s+(${monthName})$`, "u").exec(item);
    if (range && range.length === 4) {
      const month = monthOf(range[3]);
      if (!month) return null;
      for (let day = Number(range[1]); day <= Number(range[2]); day++) dates.push(iso(year, day, month));
      continue;
    }
    if (range) {
      const fromMonth = monthOf(range[2]);
      const toMonth = monthOf(range[4]);
      if (!fromMonth || !toMonth) return null;
      let date = iso(year, Number(range[1]), fromMonth);
      const to = iso(year, Number(range[3]), toMonth);
      while (date <= to) {
        dates.push(date);
        date = addDays(date, 1);
      }
      continue;
    }
    const single = new RegExp(`^(\\d{1,2})\\s+(${monthName})$`, "u").exec(item);
    if (!single) return null;
    const month = monthOf(single[2]);
    if (!month) return null;
    dates.push(iso(year, Number(single[1]), month));
  }
  return dates;
}

function clock(text) {
  const match = timeRange.exec(text);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return start < end && end <= 1440 ? [{ start, end }] : null;
}

export function parseSkreaPool($, venue, source, today) {
  const text = normal($("main").text() || $("body").text());
  const heading = text.match(/Poolen – öppettider (20\d{2})/u);
  if (!heading) throw new Error("Missing Skrea Camping pool timetable");
  const year = Number(heading[1]);
  const section = text.slice(heading.index, text.indexOf("Sweet", heading.index) === -1 ? undefined : text.indexOf("Sweet", heading.index));
  if (!/Poolen är stängd övriga dagar/u.test(section)) throw new Error("Missing Skrea Camping pool closure note");
  const closing = section.match(/stänger för säsongen efter den (\d{1,2} \p{L}+)/u);
  const lastDate = closing && expandList(closing[1], year)?.[0];
  const exceptions = [];
  const spec = venue.groups[0];
  const override = (from, to, intervals) => {
    if (!intervals) throw new Error("Invalid Skrea Camping pool hours");
    exceptions.push({ from, to, label: spec.label, kind: spec.kind, intervals });
  };
  // "Kl. 11.00–16.00:" followed by a date list (pre-season), and the
  // after-season form where the date list comes first.
  for (const match of section.matchAll(/Kl\.\s*(\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2})\s*:\s*([^.]+)\./gu)) {
    const dates = expandList(match[2], year);
    if (!dates?.length) throw new Error("Invalid Skrea Camping pool dates: " + match[2]);
    const intervals = clock(match[1]);
    for (const date of dates) override(date, date, intervals);
  }
  for (const match of section.matchAll(new RegExp(`((?:\\d{1,2}\\s+${monthName}(?:\\s*[–-]\\s*\\d{1,2}\\s+${monthName})?(?:,\\s*|\\s+och\\s*)?)+)\\s*Kl\\.\\s*(\\d{1,2}[.:]\\d{2}\\s*[–-]\\s*\\d{1,2}[.:]\\d{2})\\.`, "gu"))) {
    const dates = expandList(match[1], year);
    if (!dates?.length) throw new Error("Invalid Skrea Camping pool dates: " + match[1]);
    const intervals = clock(match[2]);
    for (const date of dates) override(date, date, intervals);
  }
  // "14–23 juni" followed by "11.00–16.00, dagligen".
  for (const match of section.matchAll(new RegExp(`(\\d{1,2}\\s*[–-]\\s*\\d{1,2}\\s+${monthName}|\\d{1,2}\\s+${monthName}\\s*[–-]\\s*\\d{1,2}\\s+${monthName})\\s*(\\d{1,2}[.:]\\d{2}\\s*[–-]\\s*\\d{1,2}[.:]\\d{2}), dagligen`, "gu"))) {
    const dates = expandList(match[1], year);
    if (!dates?.length) throw new Error("Invalid Skrea Camping pool dates: " + match[1]);
    const intervals = clock(match[2]);
    override(dates[0], dates.at(-1), intervals);
  }
  if (!exceptions.length || !lastDate) throw new Error("Missing Skrea Camping pool timetable");
  const dates = exceptions.flatMap(({ from, to }) => {
    const list = [];
    for (let date = from; date <= to; date = addDays(date, 1)) list.push(date);
    return list;
  });
  const firstOpen = dates.sort()[0];
  const lastOpen = dates.at(-1);
  if (lastOpen !== lastDate) throw new Error("Skrea Camping pool season end does not match the published dates");
  // The explicit "stängd övriga dagar" is part of this dated timetable.
  // Leave the weekly template unknown so the 2027 closure never repeats
  // into another year. Encode unlisted dates as bounded closed overrides.
  const openDates = new Set(dates);
  let gapStart;
  for (let date = `${year}-01-01`; date <= `${year}-12-31`; date = addDays(date, 1)) {
    if (!openDates.has(date)) gapStart ??= date;
    else if (gapStart) {
      override(gapStart, addDays(date, -1), []);
      gapStart = undefined;
    }
  }
  if (gapStart) override(gapStart, `${year}-12-31`, []);
  const notes = /Öppettiderna kan ändras vid dåligt väder eller särskilda evenemang[.]/u.test(section)
    ? ["Öppettiderna kan ändras vid dåligt väder eller särskilda evenemang."] : [];
  const group = { label: spec.label, kind: spec.kind, week: Array(7).fill(null), source, notes };
  const closure = today < firstOpen
    ? { from: year > Number(today.slice(0, 4)) ? today : `${year}-01-01`, to: addDays(firstOpen, -1), text: "Stängt för säsongen", url: source.url }
    : today > lastOpen
      ? { from: addDays(lastOpen, 1), to: `${year}-12-31`, text: "Stängt för säsongen", url: source.url }
      : undefined;
  if (closure && today > lastOpen) return { closure };
  return { hours: [group], exceptions, ...(closure ? { closure } : {}) };
}
