import { normal } from "./stockholm.mjs";
import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { weekdays, dateOf, clockRanges, lines, addOverride } from "./swedish-timetable.mjs";

const sourceUrl = "https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/oppettider-simhall/";
const titlePattern = /^Jullovs öppet (\d{1,2})\/12\s*[-–]\s*(\d{1,2})\/1$/iu;

export function alvsbynWinterScope($, scope, source, updated) {
  if (source.url !== sourceUrl) return {};
  const matches = scope.find("h4").filter((_, node) => titlePattern.test(normal($(node).text())));
  if (!matches.length) return {};
  if (matches.length !== 1) throw new Error("Ambiguous Älvsbyn winter editions");
  const title = normal(matches.text()).match(titlePattern);
  const year = Number(updated.slice(0,4));
  const from = dateOf(title[1] + " december", updated, year);
  const to = dateOf(title[2] + " januari", updated, year + 1);
  if (!from || !to || updated < year + "-12-01" || updated > from || from > to || to > addDays(from,31)) {
    throw new Error("Unrecognized Älvsbyn winter holiday edition dates");
  }
  return { heading: matches, from, to, year };
}

export function appendAlvsbynWinter($, edition, hours, exceptions, lanes, today) {
  if (!edition.heading || edition.to < today) return;
  const { heading, from, to, year } = edition;
  const programmes = new Map(hours.map(h=>[h.label,h]));
  const validHoliday = { ...holidayDates(year), ...Object.fromEntries(Object.entries(holidayDates(year+1))
    .filter(([,date])=>date.startsWith((year+1)+"-01"))) };
  // Resolve only exact displayed holiday labels as well as an independently consistent weekday.
  const aliases = { julafton:"julafton", juldagen:"juldagen", "annandag jul":"annandag jul",
    nyårsafton:"nyårsafton", nyårsdagen:"nyårsdagen", trettondagsafton:"trettondagsafton", trettondagen:"trettondagen" };
  const reviewedDates = new Set();
  for (const node of heading.nextUntil("h4","p").toArray()) {
    if ($(node).closest("[hidden],[aria-hidden='true'],[inert]").length) continue;
    const [label,...rows] = lines($, node);
    if (/^(?:Sista insläpp|Kassan|Observera|Allt bad|Dusch och bastu stänger)/iu.test(label ?? "") && reviewedDates.has(to)) break;
    const match = label?.match(/^([\p{L} ]+):?\s+(\d{1,2})\/(12|1)$/iu);
    if (!match) throw new Error("Missing Älvsbyn holiday day label");
    const [, name, d, month] = match;
    const date = (month === "12" ? year + "-12-" : (year + 1) + "-01-") + d.padStart(2,"0");
    const lower = name.trim().toLowerCase();
    const follows = addDays(from,reviewedDates.size);
    if (date !== follows || date > to || (weekdays[weekday(date)] !== lower && validHoliday[aliases[lower]] !== date)) {
      throw new Error("Conflicting Älvsbyn winter holiday day");
    }
    const daily = new Map();
    let generalOnly = false;
    const push = (label, interval) => daily.set(label,[...(daily.get(label) ?? []),interval]);
    for (const row of rows.filter(Boolean)) {
      const match = row.match(/^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s+(.+?)\.?$/iu);
      const intervals = match && clockRanges(match[1]);
      if (intervals?.length !== 1) throw new Error("Unrecognized Älvsbyn winter holiday clock");
      const [interval] = intervals, topic = match[2].trim();
      if (/^Motionssim hel bassäng\s*&\s*rehab (?:i )?varmvattenbassäng$/iu.test(topic)) {
        push("Motionssim",{ ...interval,note:"hel bassäng" });
        push("Allmän rehab",{ ...interval,restricted:true });
      } else if (/^(?:Bara )?Allmänbad$/iu.test(topic)) {
        generalOnly ||= /^Bara Allmänbad$/iu.test(topic);
        push("Allmänbad",interval);
      }
      else if (/^Allmänbad\s*&\s*1 bana motionssim$/iu.test(topic)) {
        push("Allmänbad",interval);
        push("Motionssim",{ ...interval,note:"1 bana" });
      } else throw new Error("Unrecognized Älvsbyn holiday swim programme");
    }
    if (!daily.size) throw new Error("Missing Älvsbyn holiday swim programme");
    if (generalOnly) {
      if (daily.size !== 1) throw new Error("Conflicting Älvsbyn general-only holiday programme");
      // Explicitly no separate lap or rehab programme. Access to other pools is not established by this wording.
      daily.set("Motionssim", []);
      daily.set("Allmän rehab", []);
    }
    reviewedDates.add(date);
    if (date < today) continue;
    for (const [label, windows] of daily) {
      const group = programmes.get(label);
      if (!group || exceptions.some(x=>x.from===date&&x.label===label)) throw new Error("Conflicting Älvsbyn holiday swim programme");
      addOverride(exceptions,group,date,windows);
    }
    lanes.set(date,(daily.get("Motionssim")??[]).filter(w=>w.note==="1 bana")
      .map(({start,end})=>({date,start,end,publicLanes:1,activities:[]})));
  }
  if (!reviewedDates.has(to)) throw new Error("Incomplete Älvsbyn winter holiday edition");
}
