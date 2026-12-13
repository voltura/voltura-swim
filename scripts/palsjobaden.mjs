import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, dateOf, emptyWeek, heading, lines, makeGroup, minutes, weekdays } from "./swedish-timetable.mjs";

const official = "https://helsingborg.se/uppleva-och-gora/kallbadhus/palsjobaden/";
const clock = "([0-9]{1,2})[.:]([0-9]{2})";
const departure = new RegExp("^ [(]ute " + clock + "[)], " + clock + "[–-]" + clock + " mixbastu$", "iu");
const lastEntry = new RegExp("^ [(]sista insläpp " + clock + "[)]$", "iu");
const asMinute = (h, m) => +h < 24 && +m < 60 ? minutes(h, m) : NaN;
const holidayLead = /^Entré stänger en timme innan kallbadhuset stänger[.]$/iu;
const ordinaryLead = /^Entré och café stänger en timme innan kallbadhuset stänger[.]/iu;
const mixRule = /Vid dessa tillfällen kan män och kvinnor basta tillsammans om de kommer i sällskap[.]/iu;
const readDay = /^([\p{L}]+):\s*([0-9]{1,2}[.:][0-9]{2})\s*[–-]\s*([0-9]{1,2}[.:][0-9]{2})(.*)$/u;
const holidayDay = /^(?:[\p{L} ]+, )?([\p{L}]+) (\d{1,2}) (december|januari):\s*(stängt|[0-9]{1,2}[.:][0-9]{2}\s*[–-]\s*[0-9]{1,2}[.:][0-9]{2})$/iu;

export function parsePalsjobaden($, venue, source, today, _supporting, previousSection) {
  if (source.url !== official || $("link[rel=canonical]").attr("href") !== official ||
      $("main h1").length !== 1 || $("main h1").text().trim() !== "Pålsjöbaden") {
    throw new Error("Wrong Pålsjöbaden venue page");
  }
  const ordinary = heading($, "^Öppettider$");
  const regular = ordinary.next("p");
  const ordinaryPolicy = lines($, regular.next("p")).join(" ");
  const exactThursday = /insläpp för separata bastugäster \(dam respektive herr\) stänger 17[.]00 på torsdagar/iu.test(ordinaryPolicy);
  const mixing = lines($, heading($, "^Mixbastu på Pålsjöbaden$").next("p")).join(" ");
  if (ordinary.length !== 1 || !ordinaryLead.test(ordinaryPolicy)) throw new Error("Missing Pålsjöbaden entry rule");
  const entryWeek = emptyWeek(), swimWeek = emptyWeek();
  for (const row of lines($, regular)) {
    const m = readDay.exec(row);
    const day = weekdays.indexOf(m?.[1].toLowerCase());
    const publicWindows = m && clockRanges(m[2] + "–" + m[3]);
    if (day < 0 || !publicWindows || publicWindows.length !== 1 || swimWeek[day]) {
      throw new Error("Ambiguous Pålsjöbaden ordinary hours: " + row);
    }
    const [normal] = publicWindows;
    let cutoff = normal.end - 60;
    const tail = m[4];
    if (day === 3 && tail) {
      const match = departure.exec(tail);
      const leave = match && asMinute(match[1], match[2]);
      const begin = match && asMinute(match[3], match[4]);
      const end = match && asMinute(match[5], match[6]);
      if (!exactThursday || !mixRule.test(mixing) || normal.end !== 1020 ||
          !(normal.end < leave && leave < begin && begin < end)) {
        throw new Error("Ambiguous Pålsjöbaden Thursday mixed sauna terms");
      }
      cutoff = normal.end;
      swimWeek[day] = [normal, { start: begin, end, restricted: true, note: "Mixbastu (sällskap)" }];
    } else {
      const explicit = lastEntry.exec(tail);
      if (explicit) cutoff = asMinute(explicit[1], explicit[2]);
      else if (tail && !(day === 1 && tail.startsWith(" Se tider för aufguss "))) {
        throw new Error("Unrecognized Pålsjöbaden hours suffix");
      }
      swimWeek[day] = [normal];
    }
    if (!(normal.start < cutoff && cutoff <= normal.end)) throw new Error("Invalid Pålsjöbaden last entry");
    entryWeek[day] = [{ start: normal.start, end: cutoff }];
  }
  if (swimWeek.includes(null)) throw new Error("Incomplete Pålsjöbaden timetable");
  const swim = makeGroup({ label: venue.groups[0].label, kind: "swim" }, swimWeek, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, entryWeek, source);
  const exceptions = [];
  const holiday = heading($, "^Öppettider under jul och nyår$");
  if (holiday.length) {
    const published = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
    if (holiday.length !== 1 || !published || !/^20\d{2}-(?:0[1-2]|1[12])-\d{2}$/u.test(published) ||
        !Number.isFinite(Date.parse(published)) || published > today ||
        !holidayLead.test(lines($, holiday.next("p")).join(" "))) {
      throw new Error("Unverified Pålsjöbaden holiday edition or admission terms");
    }
    const rows = lines($, holiday.next("p").next("p"));
    const dates = [];
    for (const row of rows) {
      const m = holidayDay.exec(row);
      const date = m && dateOf(m[2] + " " + m[3], published);
      const windows = m && clockRanges(m[4]);
      if (!date || weekdays[weekday(date)] !== m[1].toLowerCase() ||
          (dates.length && date !== addDays(dates.at(-1), 1)) || !windows || windows.length > 1 ||
          windows.some(w => w.end - 60 <= w.start)) throw new Error("Unverified Pålsjöbaden holiday day: " + row);
      dates.push(date);
      if (date < today) continue;
      addOverride(exceptions, swim, date, windows);
      addOverride(exceptions, entry, date, windows.map(w => ({ ...w, end: w.end - 60 })));
    }
    if (!dates.length || dates.length > 20) throw new Error("Invalid Pålsjöbaden holiday block size");
  }
  if (previousSection?.exceptions.some(prior => prior.from >= today && !exceptions.some(item =>
      item.from === prior.from && item.label === prior.label && item.kind === prior.kind))) {
    throw new Error("Unverified withdrawal of Pålsjöbaden holiday timetable");
  }
  return { hours: [swim, entry], exceptions };
}
