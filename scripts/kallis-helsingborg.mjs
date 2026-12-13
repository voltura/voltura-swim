import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, dateOf, emptyWeek, heading, lines, makeGroup, minutes, weekdays } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

const official = "https://helsingborg.se/uppleva-och-gora/kallbadhus/kallis-helsingborgs-kallbadhus/";
const generalCutoff = /^Entré stänger en timme innan kallbadhuset stänger[.]$/u;
const weekly = /^(\p{L}+):\s*(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})(.*)$/u;
const dated = /^(?:[\p{L} ]+, )?(\p{L}+) (\d{1,2} (?:december|januari)):\s*(.+)$/iu;
const otherBath = /^stängt(?:, men Pålsjöbaden har öppet \d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}[.] Välkommen dit!| på grund av byte av mjukfog[.] Pålsjöbaden har öppet, välkommen dit[.])?$/iu;

export function parseKallis($, _venue, source, today, _supporting, previous) {
  if (source.url !== official || $("link[rel=canonical]").attr("href") !== official ||
      normal($("main h1").text()) !== "Kallis" || $("meta[http-equiv=refresh i]").length) {
    throw new Error("Unrecognized Kallis venue page");
  }
  const regular = heading($, "^Ordinarie öppettider$").next("p");
  if (!generalCutoff.test(lines($, regular.next("p")).join(" "))) throw new Error("Missing Kallis public entry policy");
  const water = emptyWeek(), gate = emptyWeek();
  for (const row of lines($, regular)) {
    const data = weekly.exec(row);
    const day = weekdays.indexOf(data?.[1].toLowerCase());
    if (day < 0 || water[day]) throw new Error("Unrecognized Kallis weekday schedule");
    const operating = clockRanges(data[2])?.[0];
    if (!operating) throw new Error("Missing Kallis bathing interval");
    const tail = data[3];
    const exact = tail.match(/^\s*\(sista insläpp klockan (\d{1,2})[.:](\d{2})\)$/u);
    const continues = day === 1 && tail === ". Se tider för aufguss längre ner under Aufguss på kallbadhusen.";
    if (tail && !exact && !continues) throw new Error("Unrecognized Kallis weekday admission text");
    const end = exact ? minutes(exact[1], exact[2]) : operating.end - 60;
    if (!(end > operating.start && end <= operating.end)) throw new Error("Invalid Kallis entry cutoff");
    water[day] = [operating];
    gate[day] = [{ start: operating.start, end }];
  }
  if (water.includes(null)) throw new Error("Incomplete Kallis week");
  const swim = makeGroup({ label: "Havsbad och bastu", kind: "swim" }, water, source);
  const entry = makeGroup({ label: "Insläpp", kind: "entry" }, gate, source);
  const exceptions = [];
  const holiday = heading($, "^Öppettider under jul och nyår$");
  if (holiday.length) {
    const stamp = $("meta[property='article:modified_time']").attr("content")?.slice(0, 10);
    if (!stamp || !/^20\d{2}-(?:0[1-2]|1[12])-\d{2}$/u.test(stamp) || stamp > today ||
        !generalCutoff.test(lines($, holiday.next("p")).join(" "))) throw new Error("Unverified Kallis holiday policy");
    const dateRows = lines($, holiday.next("p").next("p"));
    let lastDate;
    if (!dateRows.length || dateRows.length > 23) throw new Error("Unrecognized Kallis holiday timetable size");
    for (const row of dateRows) {
      const m = dated.exec(row);
      const date = m && dateOf(m[2], stamp);
      const closed = m && otherBath.test(m[3]);
      const windows = m && (closed ? [] : /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u.test(m[3]) && clockRanges(m[3]));
      const maintenance = closed && m[3].includes("byte av mjukfog");
      if (!date || date < addDays(stamp, -45) || date > addDays(stamp, 65) ||
          weekdays[weekday(date)] !== m[1].toLowerCase() || !windows ||
          (lastDate && (date <= lastDate || (!maintenance && date !== addDays(lastDate, 1)))) ||
          windows.some(window => window.end - 60 <= window.start)) throw new Error("Ambiguous Kallis holiday date or hours: " + row);
      lastDate = date;
      if (date < today) continue;
      addOverride(exceptions, swim, date, windows);
      addOverride(exceptions, entry, date, windows.map(window => ({ ...window, end: window.end - 60 })));
    }
  }
  if (previous?.exceptions.some(record => record.from >= today && !exceptions.some(item =>
    item.from === record.from && item.label === record.label && item.kind === record.kind))) throw new Error("Unverified Kallis timetable withdrawal");
  return { hours: [swim, entry], exceptions };
}
