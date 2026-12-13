import { load } from "cheerio";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { lines } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const calendar = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const water = "Bad och motionssim";
const publicHolidays = ["nyårsdagen", "trettondagen", "långfredagen", "påskdagen", "annandag påsk", "första maj",
  "kristi himmelsfärd", "pingstdagen", "nationaldagen", "midsommardagen", "alla helgons dag", "juldagen", "annandag jul"];

function isDate(day) {
  return /^20\d{2}-\d{2}-\d{2}$/u.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
}

export function savarSchoolBreaks(html, today) {
  const $ = load(html);
  if ($("link[rel=canonical]").attr("href") !== calendar || normal($("main h1").text()) !== "Läsårstider och lov") {
    throw new Error("Unrecognized Umeå school calendar");
  }
  const through = addDays(today, 70);
  const dates = new Set();
  const periods = lines($, $("main p, main li, main tr")).flatMap(row => {
    const match = row.match(/^(?:Jul|Sport|Påsk|Höst|Läs)lov(?:\/[^:]+)?:\s*(?:Vecka \d{1,2},\s*)?(20\d{2}-\d{2}-\d{2})\s*[-–]\s*(20\d{2}-\d{2}-\d{2})[.]?$/iu);
    if (!match) return [];
    const [, from, to] = match;
    if (!isDate(from) || !isDate(to) || to < from || to > addDays(from, 25)) throw new Error("Invalid Umeå school break");
    return [{ from, to }];
  });
  if (!periods.length) throw new Error("No recognized Umeå school breaks");
  for (const { from, to } of periods) {
    for (let day = from; day <= to; day = addDays(day, 1)) {
      if (day >= today && day <= through && weekday(day) !== 6) dates.add(day);
    }
  }
  const year = Number(today.slice(0, 4));
  for (const edition of [year, year + 1]) {
    const days = holidayDates(edition);
    for (const name of publicHolidays) {
      const day = days[name];
      if (day >= today && day <= through && weekday(day) !== 6) dates.add(day);
    }
  }
  return dates;
}

export async function collectSavarSchoolBreaks(section, previous, html, today, stamp, fetchOfficial, trySource) {
  if (section.closure || !section.hours.some(group => group.kind === "swim" && group.label === water)) return;
  const opening = html && load(html);
  const identity = opening && normal(opening("main h1").text()) === "Sävar simhall";
  const proof = identity && lines(opening, opening("main p")).some(row =>
    /^Ordinarie öppettider gäller inte under skollov eller röda dagar utom söndagar\.$/u.test(row));
  const found = proof && await trySource(calendar, async () => savarSchoolBreaks(await fetchOfficial(calendar), today));
  const prior = previous?.sources.status;
  const retained = prior?.url === calendar && prior.checkedAt && previous.exceptions.filter(item =>
    item.from >= today && item.from === item.to && item.label === water && item.kind === "swim" && item.unconfirmed);
  const rows = found ? [...found].sort().map(day => ({ from: day, to: day, label: water, kind: "swim", unconfirmed: true })) : retained;
  if (!rows || !rows.length) return;
  const existing = section.exceptions.filter(item => item.label === water && item.kind === "swim");
  section.exceptions.push(...rows.filter(row => !existing.some(item => item.from <= row.from && item.to >= row.to)));
  section.sources.status = found ? { url: calendar, checkedAt: stamp } : prior;
}

