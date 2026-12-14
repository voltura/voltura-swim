import { hoursFor, addDays, weekday } from "../src/availability.ts";
import { clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const page = "https://www.avesta.se/gora-och-uppleva/metropoolen/";
const canonical = "https://avesta.se/gora-och-uppleva/metropoolen/";
const label = "Undervisningsbassängen";
const noticePrefix = "Undervisningsbassängen är bokad kl. ";
const exactScope = (item, date) => item.from === date && item.to === date && item.label === label && item.kind === "swim";

export function applyAvestaTeachingBooking($, section, prior, today) {
  const teaching = section.hours.find(group => group.kind === "swim" && group.label === label);
  if (!teaching) return;
  const retain = () => {
    const notice = prior?.notices.find(item => item.url === page && item.from === item.to && item.from >= today &&
      item.from <= addDays(today, 30) && item.text.startsWith(noticePrefix));
    const held = notice && prior.exceptions.find(item => exactScope(item, notice.from));
    if (!held || section.exceptions.some(item => exactScope(item, notice.from))) return;
    const ordinary = hoursFor(section, teaching, notice.from);
    if (ordinary?.length && Array.isArray(held.intervals)) {
      const intervals = ordinary.flatMap(window => held.intervals.flatMap(retained => {
        const start = Math.max(window.start, retained.start), end = Math.min(window.end, retained.end);
        return start < end ? [{ ...window, start, end }] : [];
      }));
      section.exceptions.push({ ...held, intervals });
      section.notices.push(notice);
    }
  };
  if (!$ || ![page, canonical].includes($("link[rel=canonical]").attr("href")) ||
      normal($("h1").text()) !== "Metropoolen") return retain();
  const area = $(".page-content-main");
  const edition = lines($, $(".publishinginfo")).map(row => row.match(/^Senast granskad\s+(\d{1,2} \p{L}+ 20\d{2})[.]?$/iu)?.[1]).find(Boolean);
  const updated = edition && dateOf(edition, today);
  const matches = lines($, area.find("p")).map(row => row.match(/^(\p{L}+) (\d{1,2}\/\d{1,2}) så blir undervisningsbassängen upptagen mellan (\d{1,2}[:.]\d{2}\s*[-–]\s*\d{1,2}[:.]\d{2}) för extra verksamhet[.]?$/iu))
    .filter(Boolean);
  if (!updated || updated > today || matches.length !== 1) return retain();
  const [, named, dateText, range] = matches[0];
  const date = dateOf(dateText, updated);
  if (!date || date < updated || date < today || date > addDays(today, 30) ||
      named.toLowerCase() !== weekdays[weekday(date)]) return retain();
  const original = hoursFor(section, teaching, date);
  let interruption;
  try { interruption = clockRanges(range)?.[0]; } catch { return retain(); }
  if (!original?.length || !interruption) return;
  const intervals = original.flatMap(item => {
    if (item.end <= interruption.start || item.start >= interruption.end) return [item];
    return [{ ...item, end: interruption.start }, { ...item, start: interruption.end }].filter(span => span.start < span.end);
  });
  if (JSON.stringify(original) === JSON.stringify(intervals)) return;
  section.exceptions = [...section.exceptions.filter(item => !exactScope(item, date)), { from: date, to: date, label, kind: "swim", intervals }];
  section.notices.push({ from: date, to: date, url: page, text: noticePrefix + range.replace(/\s*[-–]\s*/u, "–") + "." });
}
