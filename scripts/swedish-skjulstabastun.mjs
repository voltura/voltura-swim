import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, makeGroup } from "./swedish-timetable.mjs";

export const skjulstaSource = "https://skjulstabastun.se/";
const ids = ["Tisdag", "Fredag", "Sista söndagen i månaden – Mix Bastu", "Entrépris"];
const label = "Bastu och åbad", entryLabel = "Insläpp";

export function parseSkjulstabastun($, venue, source, today) {
  const match = ($("p").toArray()).map(node => normal($(node).text()));
  if (venue?.id !== "skjulstabastun" || source.url !== skjulstaSource || normal($("title").text()) !== "Skjulstabastun" ||
      !match.some(row => row === "Adress: Skjulstabastun, Skjulsta Kvarnväg, 632 29 Eskilstuna") ||
      !match.some(row => row === "Sista insläpp en timma före stängning") ||
      !match.some(row => row === "Vi tar emot betalning via Swish eller jämna kontanter.")) {
    throw Error("Missing Skjulstabastun identity or public entry witnesses");
  }

  const witnessed = new Map();
  for (const node of $(".info-card").toArray()) {
    const card = $(node), key = card.children(".info-label"), value = card.children(".info-value");
    const name = normal(key.text());
    if (!ids.includes(name)) continue;
    if (witnessed.has(name) || key.length !== 1 || value.length !== 1) throw Error("Ambiguous Skjulstabastun hours or admission");
    witnessed.set(name, normal(value.text()));
  }
  if (witnessed.size !== ids.length || !/^[1-9]\d{0,3} kr$/u.test(witnessed.get(ids[3]))) throw Error("Missing Skjulstabastun public price");
  const [tue, fri, sunday] = ids.slice(0, 3).map(key => {
    const text = witnessed.get(key);
    const parsed = /^\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}$/u.test(text) && clockRanges(text);
    if (parsed?.length !== 1 || parsed[0].end - parsed[0].start <= 60) throw Error("Invalid Skjulstabastun opening window");
    return parsed[0];
  });
  const door = slot => ({ start: slot.start, end: slot.end - 60 });
  const week = [[], [tue], [], [], [fri], [], []];
  const hours = [makeGroup({ label, kind: "swim" }, week, source),
    makeGroup({ label: entryLabel, kind: "entry" }, week.map(windows => windows.map(door)), source)];
  const exceptions = [];
  const finalDay = addDays(today, 62);
  const years = [...new Set([Number(today.slice(0, 4)), Number(finalDay.slice(0, 4))])];
  const holidays = new Set(years.flatMap(year => Object.values(holidayDates(year))));
  for (let date = today; date <= finalDay; date = addDays(date, 1)) {
    const mixed = weekday(date) === 6 && addDays(date, 7).slice(0, 7) !== date.slice(0, 7);
    if (holidays.has(date) && (mixed || week[weekday(date)].length)) {
      // The public page lists an ordinary programme but no holiday-specific edition.
      for (const group of hours) exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
    } else if (mixed) {
      addOverride(exceptions, hours[0], date, [{ ...sunday, note: "Mixbastu med badkläder" }]);
      addOverride(exceptions, hours[1], date, [door(sunday)]);
    }
  }
  return { hours, exceptions };
}
