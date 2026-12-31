import { load } from "cheerio";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { lines } from "./swedish-timetable.mjs";

export const storsjohallenSchoolCalendar = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const canonical = "https://www.storsjohallen.se/sida/storsjohallen/oppettiderpriser.4.f60a3e617a56bfaa633180.html";
const lap = "Motionssim";
const toddler = "Djungelpool (separata tider)";
const publicHolidays = ["nyårsdagen", "trettondagen", "långfredagen", "påskdagen", "annandag påsk", "första maj",
  "kristi himmelsfärd", "pingstdagen", "nationaldagen", "midsommardagen", "alla helgons dag", "juldagen", "annandag jul"];

function validDate(date) {
  return Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}

export function storsjohallenBreaks(html, today) {
  const page = load(html);
  if (page("link[rel=canonical]").attr("href") !== storsjohallenSchoolCalendar || normal(page("main h1").text()) !== "Läsårstider och lov") {
    throw new Error("Unrecognized Umeå school calendar for Storsjöhallen");
  }
  const periodPattern = /^(Jul|Sport|Påsk|Höst|Läs)lov(?:\s*\(höstlov\))?(?:\/[^:]+)?:\s*(?:Vecka \d{1,2},\s*)?(20\d{2}-\d\d-\d\d)\s*[-–—]\s*(20\d{2}-\d\d-\d\d)(?:\s*\([^()]*\))?[.]?$/iu;
  const through = addDays(today, 70);
  const periods = new Map(), dates = new Set();
  for (const row of lines(page, page("main p, main li, main tr"))) {
    const found = periodPattern.exec(row);
    if (!found) continue;
    const [, title, from, to] = found;
    if (!validDate(from) || !validDate(to) || to < from || to > addDays(from, 25)) throw new Error("Invalid Umeå school break");
    const key = title.toLowerCase() + ":" + from.slice(0, 4);
    if (periods.has(key) && periods.get(key) !== from + "/" + to) throw new Error("Conflicting Umeå school break");
    periods.set(key, from + "/" + to);
  }
  const year = Number(today.slice(0, 4));
  const monthDay = today.slice(5);
  const winterYear = monthDay <= "01-10" ? year - 1 : year;
  if (!periods.size || ((monthDay >= "11-01" || monthDay <= "01-10") && !periods.has("jul:" + winterYear))) {
    throw new Error("Missing current Umeå school calendar edition");
  }
  for (const period of periods.values()) {
    const [from, to] = period.split("/");
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (date >= today && date <= through) dates.add(date);
    }
  }
  return dates;
}

export async function collectStorsjohallenBreaks(section, previous, html, today, stamp, fetchOfficial, trySource) {
  if (section.closure) return;
  const lapGroup = section.hours.find(group => group.kind === "swim" && group.label === lap);
  const toddlerGroup = section.hours.find(group => group.kind === "swim" && group.label === toddler);
  if (!lapGroup || !toddlerGroup) return;
  const pool = html && load(html);
  const identity = pool && pool("link[rel=canonical]").attr("href") === canonical &&
    normal(pool("main h1").text()) === "Öppettider, priser";
  const evidence = identity ? lines(pool, pool("main p")) : [];
  const christmas = evidence.includes("Under jullovet 2026/2027 har vi begränsade tider för motionssim.");
  if (identity && christmas && today <= "2027-01-10") {
    const expected = ["Måndag 21 dec 11.00-19.00", "Tisdag 22 dec 11.00-19.00", "Onsdag 23 dec 11.00-16.00",
      "Julafton 09.00-13.00", "Juldagen 11.00-15.00", "Annandag jul 11.00-15.00", "Söndag 27 dec 11.00-16.00",
      "Måndag 28 dec 11.00-19.00", "Tisdag 29 dec 11.00-19.00", "Onsdag 30 dec 11.00-19.00",
      "Nyårsafton 11.00-15.00", "Nyårsdagen 11.00-15.00", "Lördag 2 jan 11.00-16.00", "Söndag 3 jan 11.00-16.00",
      "Måndag 4 jan 11.00-19.00", "Tisdag 5 jan 11.00-19.00", "Trettondag jul 11.00-15.00", "Torsdag 7 jan 11.00-19.00",
      "Fredag 8 jan 11.00-19.00", "Lördag 9 jan 11.00-16.00", "Söndag 10 jan 11.00-16.00"];
    const first = evidence.indexOf("Öppettider under jullovet:");
    const main = section.hours.find(group => group.kind === "swim" && group.label === "Simhall och upplevelsebad");
    if (main && first >= 0 && evidence.slice(first + 1, first + 22).join("|") === expected.join("|") &&
        evidence.includes("Vardagar kl. 11-12") &&
        evidence.includes("21-22 december, 4-5 januari samt 7 januari har vi även motionssim kl. 20-21") &&
        evidence.includes("Under skolornas lovveckor är det dock öppettider och entrépriser till Aquarean som gäller.")) {
      const explicit = [];
      const eveningDates = new Set([0, 1, 14, 15, 17]);
      const ambiguousEves = new Set([3, 10]);
      const redDays = new Set([4, 5, 11, 16]);
      for (const [index, sentence] of expected.entries()) {
        const date = addDays("2026-12-21", index);
        if (date < today) continue;
        const match = sentence.match(/(\d{2})[.](\d{2})-(\d{2})[.](\d{2})$/u);
        const start = Number(match[1]) * 60 + Number(match[2]), end = Number(match[3]) * 60 + Number(match[4]);
        const override = (group, value) => ({ from: date, to: date, kind: group.kind, label: group.label,
          ...(value === null ? { unconfirmed: true } : { intervals: value }) });
        explicit.push(override(main, [{ start, end }]), override(toddlerGroup, []));
        // Weekday sessions are not guaranteed on Christmas Eve or New Year's Eve.
        const laps = ambiguousEves.has(index) ? null : redDays.has(index) || weekday(date) >= 5 ? [] :
          [{ start: 660, end: 720 }, ...(eveningDates.has(index) ? [{ start: 1200, end: 1260 }] : [])];
        explicit.push(override(lapGroup, laps));
      }
      // Exact published pool holiday timings supersede older general school-calendar estimates.
      section.exceptions = section.exceptions.filter(row => !explicit.some(replacement =>
        row.from === replacement.from && row.to === replacement.to && row.label === replacement.label && row.kind === replacement.kind));
      section.exceptions.push(...explicit);
      section.sources.status = { url: canonical, checkedAt: stamp };
      return;
    }
    // A changed named holiday edition is still evidence that ordinary timings
    // are not applicable. Refuse an obsolete school-calendar estimate.
    for (let date = today < "2026-12-21" ? "2026-12-21" : today; date <= "2027-01-10"; date = addDays(date, 1)) {
      for (const group of [main, lapGroup, toddlerGroup].filter(Boolean)) {
        section.exceptions.push({ from: date, to: date, kind: group.kind, label: group.label, unconfirmed: true });
      }
    }
    section.sources.status = { url: canonical, checkedAt: stamp };
    return;
  }
  const lapRule = evidence.some(row => /^Under lov- och helgdagar gäller motionssim morgon och kväll[.] Passen måndag[–-]torsdag klockan 10[–-]15 och fredag klockan 10[–-]14 utgår då[.]$/u.test(row));
  const toddlerRule = evidence.some(row => /^Under skolornas lovveckor är det dock öppettider och entrépriser till Aquarean som gäller[.]$/u.test(row));
  const school = (lapRule && toddlerRule) && await trySource(storsjohallenSchoolCalendar, async () =>
    storsjohallenBreaks(await fetchOfficial(storsjohallenSchoolCalendar), today));
  const prior = previous?.sources.status;
  const rows = [];
  if (school) {
    const year = Number(today.slice(0, 4)), through = addDays(today, 70);
    const lapDates = new Set(school);
    for (const edition of [year, year + 1]) {
      const days = holidayDates(edition);
      for (const name of publicHolidays) {
        const date = days[name];
        if (date >= today && date <= through) lapDates.add(date);
      }
    }
    for (const date of [...lapDates].sort()) {
      const day = weekday(date), regular = lapGroup.week[day];
      const affected = day <= 4 && regular?.filter(interval => interval.start === 600 && interval.end === (day === 4 ? 840 : 900));
      if (affected?.length === 1) rows.push({ from: date, to: date, kind: "swim", label: lap,
        intervals: regular.filter(interval => interval !== affected[0]) });
    }
    for (const date of [...school].sort()) {
      if (toddlerGroup.week[weekday(date)]?.length) rows.push({ from: date, to: date, kind: "swim", label: toddler, intervals: [] });
    }
  } else if (prior?.url === storsjohallenSchoolCalendar && prior.checkedAt) {
    rows.push(...previous.exceptions.filter(row => row.kind === "swim" && [lap, toddler].includes(row.label) &&
      row.from === row.to && row.from >= today && row.to <= addDays(today, 70)));
  }
  const current = section.exceptions.slice();
  section.exceptions.push(...rows.filter(row => !current.some(other => other.kind === row.kind && other.label === row.label &&
    other.from <= row.from && other.to >= row.to)));
  if (rows.length) section.sources.status = school ? { url: storsjohallenSchoolCalendar, checkedAt: stamp } : prior;
}
