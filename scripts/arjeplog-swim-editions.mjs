import { addDays } from "../src/availability.ts";
import { addOverride, clockRanges, emptyWeek, lines, makeGroup, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

export const arjeplogContactUrl = "https://arjeplog.se/kontakt/";
const venueUrl = "https://arjeplog.se/uppleva-och-gora/friluftsliv-och-motion/sim-och-sporthall/";
const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript";
const holidayFrom = "2026-12-23", holidayTo = "2027-01-12";
const firstEditionCheck = "2026-12-15";
const editions = [
  ["23 december", "2026-12-23", "2026-12-23"],
  ["28–30 december", "2026-12-28", "2026-12-30"],
  ["4–5 januari", "2027-01-04", "2027-01-05"],
  ["7–9 januari", "2027-01-07", "2027-01-09"],
  ["11–12 januari", "2027-01-11", "2027-01-12"],
];
const clock = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;
const category = ["Motionssim", "Barnbad (över 10 år)", "Allmänt bad"];

function accordions(page, title) {
  return page(".accordion-item").toArray().filter(node => !page(node).closest(hidden).length &&
    normal(page(node).children().first().text()) === title);
}
function paragraphs(page, node) {
  const button = page(node).children("button[aria-controls][id]").filter((_, x) => !page(x).closest(hidden).length);
  const panel = page(node).children(".accordion-item__hidden[role=region]").filter((_, x) =>
    page(x).attr("id") === button.attr("aria-controls") && page(x).attr("aria-labelledby") === button.attr("id"));
  // A collapsed, user-expandable panel is still public. Ignore hidden descendants inside its content.
  if (button.length !== 1 || panel.length !== 1) return [];
  return panel.find(".accordion-item__content p").toArray().filter(el =>
    !page(el).parentsUntil(panel, hidden).length && !page(el).is(hidden))
    .map(el => {
      const copy = page(el).clone();
      copy.find(hidden + ",script,style").remove();
      return lines(page, copy);
    });
}
function ownPage(page, url, title) {
  const canon = page("link[rel=canonical]");
  const titleNodes = page("main h1").filter((_, node) => !page(node).closest(hidden).length);
  return canon.length === 1 && canon.attr("href") === url && titleNodes.length === 1 &&
    normal(titleNodes.text()) === title;
}
function exactParagraph(rows, title) {
  const matches = rows.filter(([label]) => label === title);
  if (matches.length !== 1) throw new Error("Missing unique Arjeplog swim paragraph: " + title);
  return matches[0].slice(1);
}
function clockList(text) {
  const pieces = text.split(/ och /u);
  const slots = pieces.flatMap(part => clock.test(part) ? clockRanges(part) ?? [] : []);
  if (pieces.length !== slots.length || slots.some((slot, idx) => idx > 0 && slot.start < slots[idx - 1].end)) {
    throw new Error("Invalid Arjeplog swim times: " + text);
  }
  return slots;
}
function ordinary(rows, scopedDays, week, note) {
  const found = new Set();
  for (const row of rows) {
    const [dayText, ranges, extra] = row.split(": ");
    if (ranges === undefined || extra !== undefined) throw new Error("Invalid Arjeplog weekday row");
    const slots = clockList(ranges);
    for (const day of dayText.toLowerCase().split(/(?:,\s*| och )/u)) {
      const index = weekdays.indexOf(day);
      if (!scopedDays.includes(index) || found.has(index)) throw new Error("Unexpected Arjeplog weekday");
      found.add(index);
      week[index] = [...(week[index] ?? []), ...slots.map(slot=>note ? {...slot, note, restricted:true} : slot)]
        .sort((a,b)=>a.start-b.start);
      if (week[index].some((slot, i)=>i && slot.start < week[index][i-1].end)) throw new Error("Overlapping Arjeplog hours");
    }
  }
  if (found.size !== scopedDays.length) throw new Error("Incomplete Arjeplog ordinary swim week");
}
function holidayBlock(rows) {
  const at = rows.findIndex(([title]) => title === "Över jul och nyår");
  if (at < 0 || rows.filter(([title]) => title === "Över jul och nyår").length !== 1 ||
      rows[at].length !== 1 || JSON.stringify(rows[at+1]) !== JSON.stringify(editions.map(([label])=>label)) ||
      rows[at+2]?.length !== category.length) throw new Error("Unverified Arjeplog Christmas date edition");
  return rows[at+2].map((row, i) => {
    const prefix = category[i] + ": ";
    if (!row.startsWith(prefix)) throw new Error("Missing Arjeplog Christmas swim programme");
    const slots = clockList(row.slice(prefix.length));
    if (slots.length !== 1) throw new Error("Invalid Arjeplog Christmas swim programme");
    return slots[0];
  });
}
function verifyCalendarYears(page) {
  const libraries = accordions(page, "Biblioteket");
  if (libraries.length !== 1) return false;
  const rows = paragraphs(page, libraries[0]).flat();
  // Only use the neighbouring council calendar’s week numbers to identify
  // the year (2026 ends on ISO week 53), never its library times or closures.
  return ["Vecka 52, 21–25 december", "Vecka 53, 28 december–1 januari", "Vecka 1, 4–8 januari"]
    .every(label => rows.filter(row => row === label).length === 1);
}

export function arjeplogConsolidatedWeek(page, venue, source, today, calendar, previous) {
  const regular = accordions(page,"Sport- och simhall");
  if (!regular.length) {
    if (today <= holidayTo && previous?.sources.hours.url === venueUrl && previous.exceptions.some(rule =>
      rule.unconfirmed && rule.from >= holidayFrom && rule.to <= holidayTo && rule.kind === "swim" &&
      category.includes(rule.label))) throw new Error("Missing previously verified Arjeplog consolidated timetable");
    return;
  }
  if (regular.length !== 1 || venue.id !== "arjeplogs-simhall" || source.url !== venueUrl ||
      !ownPage(page, venueUrl, "Sim- och sporthall")) throw new Error("Unrecognized Arjeplog swim page");
  const rows = paragraphs(page, regular[0]);
  const lapWeek = emptyWeek(), childrenWeek = emptyWeek();
  ordinary(exactParagraph(rows,"Motionssim"),[0,1,2,3,4,5],lapWeek);
  ordinary(exactParagraph(rows,"Barnbad"),[1,3,4,5],childrenWeek);
  ordinary(exactParagraph(rows,"Barn under 10 år, tillsammans med vårdnadshavare:"),[5],childrenWeek,
    "Barn under 10 år med målsman");
  const hours = venue.groups.map((group,i)=>makeGroup(group,(i===0?lapWeek:childrenWeek).map(slots=>slots??[]),source));
  const gyms = rows.filter(([label]) => label === "Gym");
  let gym;
  if (gyms.length === 1 && gyms[0].length === 3) {
    const weekdaysRow = /^Måndag[–-]fredag: (.+)$/u.exec(gyms[0][1]);
    const saturdayRow = /^Lördag: (.+)$/u.exec(gyms[0][2]);
    if (weekdaysRow && saturdayRow) {
      const weekdayHours = clockList(weekdaysRow[1]), saturdayHours = clockList(saturdayRow[1]);
      if (weekdayHours.length === 1 && saturdayHours.length === 1) {
        gym = makeGroup({ label:"Gym", kind:"gym" }, [0,1,2,3,4,5,6].map(day =>
          day < 5 ? weekdayHours.map(window=>({...window})) : day === 5 ? saturdayHours : []), source);
        hours.push(gym);
      }
    }
  }
  const exceptions = [];
  if (today < firstEditionCheck || today > holidayTo) return {hours,exceptions};
  const contacts = calendar && accordions(calendar,"Sport- och simhall");
  if (venue.hoursCalendarUrl !== arjeplogContactUrl || contacts?.length !== 1 ||
      !ownPage(calendar, arjeplogContactUrl, "Kontakta och påverka") || !verifyCalendarYears(calendar)) {
    throw new Error("Unconfirmed Arjeplog Christmas edition");
  }
  const slots = holidayBlock(rows);
  const contactRows = paragraphs(calendar,contacts[0]);
  const holidayGymRule = "Gymmet är öppet 06.00–21.00 under jullovet.";
  const holidayGym = gym && rows.flat().filter(line=>line===holidayGymRule).length === 1 &&
    contactRows.flat().filter(line=>line===holidayGymRule).length === 1;
  if (JSON.stringify(slots) !== JSON.stringify(holidayBlock(contactRows)) ||
      slots.some((slot,i)=>i && slot.start < slots[i-1].end)) throw new Error("Conflicting Arjeplog Christmas swim programmes");
  const listed = new Set();
  for (const [, from, to] of editions) {
    for (let date=from; date<=to;date=addDays(date,1)) listed.add(date);
  }
  for (let date=holidayFrom;date<=holidayTo;date=addDays(date,1)) {
    if (date < today) continue;
    if (listed.has(date)) {
      addOverride(exceptions,hours[0],date,[slots[0]]);
      addOverride(exceptions,hours[1],date,[{...slots[1],note:category[1],restricted:true},slots[2]]);
      if (holidayGym) addOverride(exceptions,gym,date,[{start:360,end:1260}]);
      else if (gym) exceptions.push({from:date,to:date,label:gym.label,kind:gym.kind,unconfirmed:true});
    } else {
      for (const {label,kind} of hours) exceptions.push({from:date,to:date,label,kind,unconfirmed:true});
    }
  }
  return {hours,exceptions};
}
