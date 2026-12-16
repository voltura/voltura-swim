import { load } from "cheerio";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { lines } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const calendar = "https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const venue = "https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/savarsimhall.4.7d7d901172bb372c5d38fd.html";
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
    const match = row.match(/^(Jul|Sport|Påsk|Höst|Läs)lov(?:\s*\(höstlov\))?(?:\/[^:]+)?:\s*(?:Vecka \d{1,2},\s*)?(20\d{2}-\d{2}-\d{2})\s*[-–]\s*(20\d{2}-\d{2}-\d{2})(?:\s*\([^()]*\))?[.]?$/iu);
    if (!match) return [];
    const [, title, from, to] = match;
    if (!isDate(from) || !isDate(to) || to < from || to > addDays(from, 25)) throw new Error("Invalid Umeå school break");
    return [{ title, from, to }];
  });
  if (!periods.length) throw new Error("No recognized Umeå school breaks");
  const year = Number(today.slice(0, 4));
  const monthDay = today.slice(5);
  if ((monthDay >= "11-01" || monthDay <= "01-10") && !periods.some(period =>
    period.title.toLowerCase() === "jul" && period.from.startsWith(String(year - (monthDay <= "01-10" ? 1 : 0)) + "-12-")
    && period.to.startsWith(String(year + (monthDay <= "01-10" ? 0 : 1)) + "-01-"))) {
    throw new Error("Missing current Umeå Christmas break edition");
  }
  for (const { from, to } of periods) {
    for (let day = from; day <= to; day = addDays(day, 1)) {
      if (day >= today && day <= through && weekday(day) !== 6) dates.add(day);
    }
  }
  for (const edition of [year, year + 1]) {
    const days = holidayDates(edition);
    for (const name of publicHolidays) {
      const day = days[name];
      if (day >= today && day <= through && weekday(day) !== 6) dates.add(day);
    }
  }
  return dates;
}

// The operator's holiday page omits the year. Anchor this edition to the
// municipality's page update, not the collector date or a later school year.
const christmas = { from: "2026-12-19", to: "2027-01-10", text: "Inget motionssim under jullovet." };
const christmasRows = [
  ["19 december till 23 december", "2026-12-19", "2026-12-23", false],
  ["24 och 25 december", "2026-12-24", "2026-12-25", true],
  ["26 december till 30 december", "2026-12-26", "2026-12-30", false],
  ["31 december och 1 januari", "2026-12-31", "2027-01-01", true],
  ["2 januari till 5 januari", "2027-01-02", "2027-01-05", false],
  ["6 januari", "2027-01-06", "2027-01-06", true],
  ["7 januari till 10 januari", "2027-01-07", "2027-01-10", false],
];

function savarChristmas($) {
  const block = $("main .sv-text-portlet-content").filter((_, node) =>
    normal($(node).children("h2").first().text()) === "Badets öppettider under jullovet");
  if (block.length !== 1 || !$(".sol-toolbar-item time").toArray().some(node =>
    /^2026-12-(?:1[4-9]|2[0-9]|3[01])$/u.test(normal($(node).text())))) return undefined;
  const heading = block.children("h2").first();
  const description = heading.next("p");
  const bath = description.next("h3");
  const swim = bath.next("ul").next("h3");
  if (normal(description.text()) !== "Följande öppettider gäller från och med 19 december till och med 10 januari." ||
      normal(bath.text()) !== "Bad" || normal(swim.text()) !== "Motionssim" ||
      normal(swim.next("ul").text()) !== christmas.text) return undefined;
  const lines = bath.next("ul").children("li").toArray().map(node => normal($(node).text()));
  if (lines.length !== christmasRows.length) return undefined;
  const rows = [];
  for (const [i, [lead, from, to, closed]] of christmasRows.entries()) {
    if (!lines[i].startsWith(lead + ": ")) return undefined;
    const value = lines[i].slice(lead.length + 2);
    const match = /^(\d{1,2})[.:]([0-5]\d)\s*[–-]\s*(\d{1,2})[.:]([0-5]\d)$/u.exec(value);
    if (closed ? value !== "Stängt" : !match) return undefined;
    const start = match && Number(match[1]) * 60 + Number(match[2]);
    const end = match && Number(match[3]) * 60 + Number(match[4]);
    if (match && (start >= end || end > 1440)) return undefined;
    rows.push({ from, to, label: water, kind: "swim", intervals: closed ? [] : [{ start, end }] });
  }
  return rows;
}

export async function collectSavarSchoolBreaks(section, previous, html, today, stamp, fetchOfficial, trySource) {
  if (section.closure || !section.hours.some(group => group.kind === "swim" && group.label === water)) return;
  const opening = html && load(html);
  const identity = opening && opening("link[rel=canonical]").attr("href") === venue &&
    normal(opening("main h1").text()) === "Sävar simhall";
  const prior = previous?.sources.status;
  const edition = today <= christmas.to && identity ? savarChristmas(opening) : undefined;
  const saved = today <= christmas.to && prior?.url === venue && prior.checkedAt &&
    christmasRows.map(([, from, to, closed]) => previous.exceptions.find(row =>
      row.from === from && row.to === to && row.kind === "swim" && row.label === water &&
      row.intervals?.length === (closed ? 0 : 1)));
  const completeSaved = saved && saved.every(Boolean) ? saved : undefined;
  const holiday = edition ?? completeSaved;
  if (holiday) {
    section.exceptions = section.exceptions.filter(row => !(row.kind === "swim" && row.label === water &&
      ((row.unconfirmed && row.from >= christmas.from && row.to <= christmas.to) ||
        holiday.some(item => item.from === row.from && item.to === row.to && row.intervals))));
    section.exceptions.push(...holiday);
    const notices = section.notices ??= [];
    if (!notices.some(notice => notice.from === christmas.from && notice.to === christmas.to &&
      notice.text === christmas.text && notice.url === venue)) notices.push({ ...christmas, url: venue });
    section.sources.status = !edition || JSON.stringify(edition) === JSON.stringify(completeSaved) ?
      prior : { url: venue, checkedAt: stamp };
  }
  const proof = identity && lines(opening, opening("main p")).some(row =>
    /^Ordinarie öppettider gäller inte under skollov eller röda dagar utom söndagar\.$/u.test(row));
  const found = proof && await trySource(calendar, async () => savarSchoolBreaks(await fetchOfficial(calendar), today));
  const retained = prior?.url === calendar && prior.checkedAt && previous.exceptions.filter(item =>
    item.from >= today && item.from === item.to && item.label === water && item.kind === "swim" && item.unconfirmed);
  const rows = found ? [...found].sort().map(day => ({ from: day, to: day, label: water, kind: "swim", unconfirmed: true })) : retained;
  if (!rows || !rows.length) return;
  const existing = section.exceptions.filter(item => item.label === water && item.kind === "swim");
  section.exceptions.push(...rows.filter(row => !existing.some(item => item.from <= row.from && item.to >= row.to)));
  if (!holiday) section.sources.status = found ? { url: calendar, checkedAt: stamp } : prior;
}

