import { load } from "cheerio";
import { extractText } from "unpdf";
import { addDays, noticeApplies, publicHoursFor, weekday } from "../src/availability.ts";
import { normal, parseWeek } from "./stockholm.mjs";

const days = ["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"];
const columns = Array.from({ length: 10 }, (_, index) => "Bana " + index).join(" ");
const scheduleTitle = "Bassängschema · 50-metersbassängen";
const countable = new Set(["Motionssim", "Fartbana"]);
const laneCell = /Motionssim\*?|Fartbana|Simlyftet|Skolbad|Företag|Förening|Stängd|SLS G/gu;

export function valhallaLaneWeek(text) {
  const [title, ...lines] = text.split(/\r?\n/u).map(normal).filter(Boolean);
  if (title !== "Bassängschema för Valhallabadets 50-metersbassäng") throw new Error("Unrecognized Valhallabadet lane calendar");
  const week = Array.from({ length: 7 }, () => []);
  let day = -1;
  for (const line of lines) {
    if (line === days[day + 1] + " " + columns) {
      day++;
      continue;
    }
    if (day === 6 && /^\* Med reservation för eventuell uthyrning\b/u.test(line)) continue;
    const row = /^(\d{2}):(\d{2})\s*[-–]\s*(\d{2}):(\d{2}) (.+)$/u.exec(line);
    if (day < 0 || !row) throw new Error("Unrecognized Valhallabadet lane calendar row");
    const [, startHours, startMinutes, endHours, endMinutes, assignments] = row;
    const start = Number(startHours) * 60 + Number(startMinutes);
    const end = Number(endHours) * 60 + Number(endMinutes);
    const cells = assignments.match(laneCell);
    if (Number(startMinutes) > 59 || Number(endMinutes) > 59 || start >= end || end > 1440 ||
      start < (week[day].at(-1)?.end ?? 0) || cells?.length !== 10 || cells.join(" ") !== assignments) {
      throw new Error("Incomplete or overlapping Valhallabadet lane calendar row");
    }
    // Motionssim* is explicitly subject to possible rental, so count only the unconditional cells.
    const publicCells = cells.filter(cell => countable.has(cell));
    week[day].push({ start, end, publicLanes: publicCells.length, activities: [...new Set(publicCells)].sort() });
  }
  if (week.some(rows => !rows.length)) throw new Error("Incomplete Valhallabadet lane calendar week");
  return week;
}

function lanePdf(url, page) {
  const resource = URL.parse(url, page);
  return resource?.origin === new URL(page).origin && /^\/media\/[^/]+\/[^/]+\.pdf$/iu.test(resource.pathname)
    ? resource.href : undefined;
}

function hallCalendar(html, page) {
  const $ = load(html);
  if (normal($("main h1").text()) !== "50-metershallen") return;
  const heading = $("main p").filter((_, node) => normal($(node).text()) === "Öppettider 50-metershallen");
  const lines = heading.next("p").clone();
  lines.find("br").replaceWith("\n");
  const hall = parseWeek(lines.text().split("\n").map(normal));
  const links = $("main a[href]").filter((_, node) => normal($(node).text()) === "Ladda ner bassängschema (pdf)");
  const pdf = links.length === 1 && lanePdf(links.attr("href"), page);
  if (heading.length === 1 && pdf && hall.every(Array.isArray)) return { hall, pdf };
}

function withinPublicHours(section, windows, today, hall) {
  const swimming = section.hours.find(group => group.kind === "swim" && group.poolLength === 50)
    ?? section.hours.find(group => group.kind === "swim" && !group.poolLength);
  if (!swimming || section.reservationOnly) return [];
  return windows.filter(({ date }) => date >= today).flatMap(window => {
    const { date } = window;
    // This is the ordinary weekly allocation. A published exception or competition can replace it.
    if (section.exceptions.some(override => noticeApplies(override, date))
      || section.notices.some(notice => notice.from && noticeApplies(notice, date) && /\b50\s*m(?:eters)?[- ]?bassäng/iu.test(notice.text))) return [];
    const admission = (publicHoursFor(section, swimming, date) ?? []).filter(slot => !slot.restricted);
    const hallHours = hall ? hall[weekday(date)].filter(slot => !slot.restricted) : [window];
    return admission.flatMap(slot => hallHours.flatMap(hours => {
      const start = Math.max(slot.start, hours.start, window.start), end = Math.min(slot.end, hours.end, window.end);
      return start < end ? [{ ...window, start, end }] : [];
    }));
  });
}

export async function collectValhallaLanes(section, prior, venue, fetchOfficial, trySource, checkedAt, today) {
  const page = venue.schedule;
  const previous = prior?.schedules.find(schedule => schedule.title === scheduleTitle && schedule.length === 50
    && schedule.from <= today && schedule.to >= today && schedule.windows?.length && schedule.checkedAt && lanePdf(schedule.url, page));
  const add = (schedule, hall) => {
    if (!schedule) return;
    const windows = withinPublicHours(section, schedule.windows, today, hall);
    if (windows.length) section.schedules.push({ ...schedule, windows });
  };
  const html = await trySource(page, () => fetchOfficial(page));
  if (html === undefined) return add(previous);
  const calendar = hallCalendar(html, page);
  if (!calendar) return;
  const { hall, pdf } = calendar;
  const bytes = await trySource(pdf, () => fetchOfficial(pdf, "bytes"));
  if (bytes === undefined) return add(previous?.url === pdf ? previous : undefined, hall);
  const week = await trySource(pdf, async () => {
    const { text } = await extractText(bytes.slice());
    if (text.length !== 1) throw new Error("Unexpected Valhallabadet lane calendar page count");
    return valhallaLaneWeek(text[0]);
  });
  if (!week) return;
  const to = addDays(today, 6);
  const windows = [];
  for (let date = today; date <= to; date = addDays(date, 1)) {
    windows.push(...week[weekday(date)].filter(row => row.publicLanes > 0).map(row => ({ ...row, date })));
  }
  add({ title: scheduleTitle, url: pdf, length: 50, checkedAt, from: today, to, windows }, hall);
}
