import { load } from "cheerio";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { emptyWeek, lines } from "./swedish-timetable.mjs";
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

const updatedNotice = "Receptionen följer jullovets tider för allmänt bad. Under motionssimmet är receptionen stängd; kontrollera hur du kommer in.";
const lapLabel = "Motionssim";
const updatedRows = [
  ...christmasRows.slice(0, -1),
  ["7 januari", "2027-01-07", "2027-01-07", true],
  ["8 januari till 10 januari", "2027-01-08", "2027-01-10", false],
];
const exactLap = new Map([
  ["22 december", "2026-12-22"], ["29 december", "2026-12-29"],
  ["5 januari", "2027-01-05"], ["7 januari", "2027-01-07"],
]);
const updatedSlots = (value) => {
  const match = /^([01]?\d|2[0-3])[.:]([0-5]\d)\s*[–-]\s*([01]?\d|2[0-3])[.:]([0-5]\d)$/u.exec(value);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return start < end ? [{ start, end }] : null;
};

function updatedSavarChristmas($, stamp) {
  const block = $("main .sv-text-portlet-content").filter((_, node) =>
    normal($(node).children("h2").first().text()) === "Badets öppettider under jullovet");
  if (block.length !== 1 || !$(".sol-toolbar-item time").toArray().some(node =>
    /^2026-12-(?:1[89]|2[0-9]|3[01])$/u.test(normal($(node).text())))) return;
  const [intro] = lines($, block.children("h2").first().next("p"));
  const [bath, lap, reception] = block.children("h3").toArray().slice(0, 3).map(node => $(node));
  if (intro !== "Följande öppettider gäller från och med 19 december till och med 10 januari." ||
      [bath, lap, reception].some((node, i) => !node || normal(node.text()) !== ["Bad", lapLabel, "Reception"][i]) ||
      lines($, reception.next("ul")).join(" ") !== "Receptionens öppettider under jullovet är desamma som för bad.") return;
  const rows = lines($, bath.next("ul"));
  const lapRows = lines($, lap.next("ul"));
  if (rows.length !== updatedRows.length || lapRows.length !== exactLap.size) return;
  const lapDays = new Map();
  for (const row of lapRows) {
    const [label, value, ...other] = row.split(": ");
    const date = exactLap.get(label);
    const intervals = updatedSlots(value);
    if (!date || lapDays.has(date) || other.length || intervals?.length !== 1) return;
    lapDays.set(date, intervals);
  }
  const offsets = [];
  for (const [i, [lead, from, to, closed]] of updatedRows.entries()) {
    if (!rows[i].startsWith(lead + ": ")) return;
    const value = rows[i].slice(lead.length + 2);
    const jan7 = from === "2027-01-07";
    const intervals = closed ? [] : updatedSlots(value);
    if (closed && (jan7 ? !/^Stängt \(endast motionssim kl[.] (.+)\)$/u.test(value) ||
      JSON.stringify(updatedSlots(value.match(/^Stängt \(endast motionssim kl[.] (.+)\)$/u)[1])) !== JSON.stringify(lapDays.get(from))
      : value !== "Stängt") || !closed && intervals?.length !== 1) return;
    if (!closed && [...lapDays].some(([date, slots]) => date >= from && date <= to &&
      slots.some(slot => intervals.some(window => slot.start < window.end && window.start < slot.end)))) return;
    offsets.push({ from, to, label: water, kind: "swim", intervals });
  }
  for (let date = christmas.from; date <= christmas.to; date = addDays(date, 1)) {
    // A scheduled lap session outside staffed reception does not establish a walk-in gate.
    const intervals = (lapDays.get(date) ?? []).map(window => ({
      ...window, restricted: true, note: "Receptionen är stängd under motionssimmet.",
    }));
    offsets.push({ from: date, to: date, label: lapLabel, kind: "swim", intervals });
  }
  const source = { url: venue, checkedAt: stamp };
  const make = (label, kind) => ({ label, kind, week: emptyWeek(), notes: [], source, validFrom: christmas.from, validTo: christmas.to });
  return { offsets, groups: [{ ...make(lapLabel, "swim"), poolKind: "lap", poolLength: 16 }], source };
}

function retainedUpdatedSavar(previous) {
  const source = previous?.sources.status;
  if (source?.url !== venue || !source.checkedAt ||
    !previous.notices?.some(note => note.url === venue && note.text === updatedNotice &&
      note.from === christmas.from && note.to === christmas.to)) return;
  const groups = previous.hours.filter(g => g.validFrom === christmas.from && g.validTo === christmas.to &&
    g.source.url === venue && g.label === lapLabel && g.kind === "swim");
  const offsets = previous.exceptions.filter(x => x.from >= christmas.from && x.to <= christmas.to &&
    x.kind === "swim" && [water, lapLabel].includes(x.label) &&
    Array.isArray(x.intervals));
  if (groups.length === 1 && offsets.length === 31) return { offsets, groups, source };
}

export async function collectSavarSchoolBreaks(section, previous, html, today, stamp, fetchOfficial, trySource) {
  if (section.closure || !section.hours.some(group => group.kind === "swim" && group.label === water)) return;
  const opening = html && load(html);
  const identity = opening && opening("link[rel=canonical]").attr("href") === venue &&
    normal(opening("main h1").text()) === "Sävar simhall";
  const prior = previous?.sources.status;
  const updated = today <= christmas.to && (
    (identity && updatedSavarChristmas(opening, stamp)) || retainedUpdatedSavar(previous));
  if (updated) {
    section.hours = [...section.hours.filter(g => !(g.validFrom === christmas.from &&
      g.label === lapLabel)), ...updated.groups];
    section.exceptions = section.exceptions.filter(row => !(row.from >= christmas.from && row.to <= christmas.to &&
      row.kind === "swim" && [water, lapLabel].includes(row.label)));
    section.exceptions.push(...updated.offsets);
    section.notices = [...(section.notices ?? []).filter(notice => !(notice.url === venue &&
      [christmas.text, updatedNotice].includes(notice.text) && notice.from === christmas.from && notice.to === christmas.to)),
    { from: christmas.from, to: christmas.to, text: updatedNotice, url: venue }];
    section.sources.status = updated.source;
  }
  const edition = !updated && today <= christmas.to && identity ? savarChristmas(opening) : undefined;
  const saved = !updated && today <= christmas.to && prior?.url === venue && prior.checkedAt &&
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
  if (!updated && !holiday) section.sources.status = found ? { url: calendar, checkedAt: stamp } : prior;
}

