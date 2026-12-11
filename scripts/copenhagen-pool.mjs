import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";

const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const asMinutes = (hour, minute) => Number(hour) * 60 + Number(minute);

export function parseCopenhagenPool(html, source) {
  const $ = load(html);
  const tables = $("main table").filter((_, table) => {
    const header = $(table).find("tr").first().find("th").last();
    return header.text().trim() === "Åbningstider";
  });
  if (tables.length !== 1) throw new Error("Expected one regular Copenhagen opening-hours table");
  const week = Array(7).fill(null);
  for (const row of tables.find("tr").toArray().slice(1)) {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Unexpected Copenhagen hours row");
    const dayLabel = $(cells[0]).text().trim();
    const [first, last = first] = dayLabel.split(/\s+(?:[-–]|til|og)\s+/u).map(day => days.indexOf(day));
    if (first < 0 || last < first || week.slice(first, last + 1).some(day => day !== null)) {
      throw new Error("Unexpected Copenhagen weekday range");
    }
    // Breaks separate split shifts. Inserting a space also works when the source has no surrounding whitespace.
    const intervalCell = $(cells[1]);
    intervalCell.find("br").replaceWith(" ");
    const value = intervalCell.text().replace(/\s+/gu, " ").trim();
    const intervals = [];
    if (value !== "Lukket") {
      const intervalPattern = /(\d{2}):([0-5]\d)\s*[-–]\s*(\d{2}):([0-5]\d)/gu;
      if (value.replace(intervalPattern, "").trim()) throw new Error("Unexpected Copenhagen hours text");
      for (const [, startHour, startMinute, endHour, endMinute] of value.matchAll(intervalPattern)) {
        const start = asMinutes(startHour, startMinute);
        const end = asMinutes(endHour, endMinute);
        if (start >= end || end > 1440 || intervals.at(-1)?.end > start) throw new Error("Invalid Copenhagen interval");
        intervals.push({ start, end });
      }
      if (!intervals.length) throw new Error("Missing Copenhagen hours");
    }
    week.fill(intervals, first, last + 1);
  }
  if (source.url.endsWith("/tingbjerg") && week.slice(0, 5).every(day => day === null)
    && week.slice(5).every(day => day?.length)) {
    // Tingbjerg's weekday school sessions are outside the public timetable.
    week.fill([], 0, 5);
  }
  if (week.includes(null) || !week.some(day => day.length)) throw new Error("Incomplete Copenhagen opening hours");
  // The default table covers the whole selected week, including weekdays before the refresh.
  const today = localDate.format(new Date(source.checkedAt));
  const validFrom = addDays(today, -weekday(today));
  const validTo = addDays(validFrom, 6);
  return [{ label: "Offentlig svømning", kind: "swim", week, validFrom, validTo, notes: [], source }];
}

export const kaiPoolId = "dk-kai-vandkulturhuset-papiroeen";
export const kaiStatusUrl = "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/kai";
export const kaiHoursUrl = "https://kai.kk.dk/about-kai/good-to-know-before-your-visit?language=da";

export function parseKaiPool(hoursHtml, statusHtml, source, sections) {
  const $ = load(hoursHtml);
  const normalized = value => value.replace(/\s+/gu, " ").trim();
  const schedule = $("main p").toArray().map(node => normalized($(node).text()))
    .map(line => /^KAIs svømmehal har åbnet hver dag kl\. (\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?(?:[,.]|$)/u.exec(line)).filter(Boolean);
  if (schedule.length !== 1) throw new Error("Missing KAI regular public swim timetable");
  const interval = (sh, sm, eh, em) => {
    const start = asMinutes(sh, sm ?? 0);
    const end = asMinutes(eh, em ?? 0);
    if (Number(sm) >= 60 || Number(em) >= 60 || start >= end || end > 1440) throw new Error("Invalid KAI opening interval");
    return { start, end };
  };
  const regular = interval(...schedule[0].slice(1));
  const status = load(statusHtml);
  const operations = status("main h2").filter((_, node) => normalized(status(node).text()) === "Driftsinfo");
  const activeNotice = normalized(operations.next("div").text());
  const onsenClosed = /^Onsen-badet er desværre lukket pga\. tekniske problemer\.?$/u.test(activeNotice);
  if (operations.length !== 1 || !onsenClosed &&
      !/^(?:Normal drift|Dampbadet er midlertidigt lukket pga\. tekniske (?:udfordringer|hensyn)\.?)$/u.test(activeNotice)) {
    throw new Error("KAI operating notice needs review");
  }
  const notices = status("main li").toArray().map(node => normalized(status(node).text()));
  if (!notices.includes("Tirsdage åbner motionsbassinet først kl. 08") ||
      !notices.includes("Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14")) {
    throw new Error("KAI pool-specific hours need review");
  }
  if (!(regular.start < 480 && regular.end > 840)) throw new Error("KAI pool-specific hours exceed regular opening hours");
  const holidays = $("main h4").filter((_, node) => normalized($(node).text()) === "Ændrede åbningstider over julen");
  const holidayRows = holidays.next("ul").children("li");
  if (holidays.length > 1 || holidays.length && !holidayRows.length) throw new Error("Missing KAI holiday hours");
  const published = new Map();
  for (const row of holidayRows.toArray()) {
    const match = /^(\d{2})\.(\d{2})\.(\d{4}) (?:Lukket|kl\. (\d{2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{2})(?:[.:](\d{2}))?)$/u.exec(normalized($(row).text()));
    if (!match) throw new Error("Unexpected KAI holiday hours");
    const [, day, month, year, sh, sm, eh, em] = match;
    const date = `${year}-${month}-${day}`;
    if (addDays(date, 0) !== date || published.has(date)) throw new Error("Invalid KAI holiday date");
    published.set(date, { from: date, to: date, kind: "swim", intervals: sh ? [interval(sh, sm, eh, em)] : [] });
  }
  const today = localDate.format(new Date(source.checkedAt));
  const missing = sections.filter(section => !section.reservationOnly)
    .flatMap(section => section.exceptions)
    .find(override => override.kind === "swim" && !override.label && override.from === override.to &&
      override.from >= today && Array.isArray(override.intervals) && !published.has(override.from));
  if (missing) throw new Error("Missing previously verified KAI holiday hours for " + missing.from);
  return sections.filter(section => !section.reservationOnly).map(section => {
    const hours = section.hours.filter(group => group.label !== "Onsen-bad").flatMap(group => {
      const week = Array.from({ length: 7 }, () => [regular]);
      if (group.label === "Motionsbassin") week[1] = [{ ...regular, start: 480 }];
      if (group.label !== "Dalbassin og Onsen" && group.label !== "Dalbassin") return [{ ...group, week, source }];
      week[2] = [{ ...regular, end: 600 }, { ...regular, start: 840 }];
      const dal = { ...group, label: "Dalbassin", poolName: "Dalbassin", week, source };
      return onsenClosed ? [dal] : [dal, { ...dal, label: "Onsen-bad", poolName: "Onsen-bad" }];
    });
    const exceptions = section.exceptions.filter(override => override.kind !== "swim" ||
      override.from !== override.to || override.label || !published.has(override.from));
    const onsenNotice = "Onsen-badet er midlertidigt lukket.";
    const notices = section.notices.filter(notice => notice.url !== kaiStatusUrl || notice.text !== onsenNotice);
    if (onsenClosed && section.pools.some(pool => pool.name === "Onsen-bad")) {
      notices.push({ text: onsenNotice, url: kaiStatusUrl, from: today, to: today });
    }
    return { section, hours, exceptions: [...exceptions, ...published.values()], notices };
  });
}
