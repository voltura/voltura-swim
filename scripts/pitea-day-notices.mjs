import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { weekdays, dateOf, lines, addOverride } from "./swedish-timetable.mjs";

export const piteaDayNoticesUrl = "https://www.pitea.se/bad/";

// The landing page's short notices have different scope from the holiday table:
// Hortlax explicitly closes the pool; Öjebyn describes reception and a named session.
const lunchCancelled = /[.] Lunchsim utgår[.]$/iu;
const lapLabel = "Stora bassängen";

export function piteaDayNotices(venue, html, today, hours, prior, otherExceptions = []) {
  const name = { "hortlax-simhall": "Hortlax simhall", "ojeby-simhall": "Öjeby simhall" }[venue.id];
  if (!name) return { exceptions: [], notices: [] };
  const sameGroup = (x, group) => x.kind === group.kind && x.label === group.label;
  const conflicts = (group, date) => otherExceptions.some(x => sameGroup(x, group) && x.from <= date && date <= x.to);
  const retain = () => {
    const notices = (prior?.notices ?? []).filter(n => n.url === piteaDayNoticesUrl && n.from === n.to && n.to >= today);
    return { notices, exceptions: (prior?.exceptions ?? [])
      .filter(x => x.from === x.to && x.kind === "swim" && Array.isArray(x.intervals) && !conflicts(x, x.from) &&
        notices.some(n => n.from === x.from && (
          name === "Hortlax simhall" ? !x.intervals.length :
            x.label === lapLabel && lunchCancelled.test(n.text) && !!x.intervals.length &&
              x.intervals.every(w => w.note !== "Lunchsim")))) };
  };
  if (!html) return retain();

  const $ = load(html);
  if (!/^Piteå simhallar$/iu.test(normal($("h1").first().text()))) return retain();
  const labels = $("h2,h3,h4,p,strong").filter((_, el) => /^Aktuellt alla simhallar$/iu.test(normal($(el).text())));
  if (!labels.length) return retain();

  // An undated cached notice cannot be rolled forward into the next season.
  const text = lines($, $("body"));
  const edited = text.flatMap(t => t.match(/^Texten uppdaterad (\d{1,2} \p{L}+(?: 20\d{2})?)$/iu)?.[1] ?? []);
  const dates = [...new Set(edited.map(t => dateOf(t, today)).filter(Boolean))];
  if (dates.length !== 1) return retain();
  const [stamp] = dates;
  if (stamp > today || addDays(stamp, 35) < today) return retain();

  const rows = $("p:has(> strong)").filter((_, node) => normal($(node).text()) === name);
  if (rows.length !== 1 || !rows.next().is("ul")) return retain();
  const notices = [], exceptions = [];
  for (const raw of lines($, rows.next("ul").children("li"))) {
    const row = raw.match(/^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag)\s+(\d{1,2}\/\d{1,2})\s+(.+)$/iu);
    if (!row) continue;
    const date = dateOf(row[2], stamp);
    if (!date || date < today || date < stamp || date > addDays(stamp, 35) ||
        weekdays[weekday(date)] !== row[1].toLowerCase()) continue;
    const wholePool = name === "Hortlax simhall" && /^är simhallen stängd pga planeringsdag[.]?$/iu.test(row[3]);
    const reception = name === "Öjeby simhall" &&
      /^receptionen (?:Öjeby simhall )?(?:stänger \d{1,2}[.:]\d{2} pga planering[s]?dag|stängd \d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}[.] Lunchsim utgår[.])[.]?$/iu.test(row[3]);
    if (!wholePool && !reception) continue;
    const sameDay = { from: date, to: date, text: raw, url: piteaDayNoticesUrl };
    if (!notices.some(n => n.from === date && n.text === raw)) notices.push(sameDay);
    if (wholePool) {
      for (const group of hours) if (group.kind === "swim" && date >= group.validFrom && date <= group.validTo &&
          !exceptions.some(x => x.from === date && x.label === group.label)) addOverride(exceptions, group, date, []);
    } else if (lunchCancelled.test(raw)) {
      // The named cancellation is not a closure of the reception hours or any other basin.
      const current = hours.filter(group => group.kind === "swim" && group.label === lapLabel &&
        date >= group.validFrom && date <= group.validTo);
      if (current.length !== 1 || conflicts(current[0], date) ||
          exceptions.some(x => x.from === date && sameGroup(x, current[0]))) continue;
      const windows = current[0].week?.[weekday(date)] ?? [];
      const remaining = windows.filter(w => w.note !== "Lunchsim");
      if (windows.length - remaining.length === 1 && remaining.length) addOverride(exceptions, current[0], date, remaining);
    }
  }
  return { exceptions, notices };
}
