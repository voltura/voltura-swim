import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, lines, weekdays } from "./swedish-timetable.mjs";

export function ludvikaChristmas($, source, today, hours, prior) {
  const end = "2027-01-06";
  const first = "2026-12-21";
  const url = "https://www.ludvika.se/uppleva-och-gora/sporthallen-ludvika/sporthallen-och-badets-oppettider-och-priser";
  const empty = { exceptions: [], notices: [] };
  if (today > end) return empty;
  const title = $("#h-SporthallenJulNyar21december6januari");
  if (!title.length) {
    if (prior?.notices?.some(n => n.url === url && n.to === end && n.text === "Julens tider enligt sporthallens daterade schema.")) {
      throw Error("Missing Ludvika holiday timetable");
    }
    return empty;
  }
  const link = $('link[rel="canonical"]').attr("href");
  const edition = lines($, $("p,span,time")).find(row => /^Sidan uppdaterades: 2026-12-(?:10|17|21)$/u.test(row));
  const revised = edition === "Sidan uppdaterades: 2026-12-17" || edition === "Sidan uppdaterades: 2026-12-21";
  if (title.length !== 1 || normal(title.text()) !== "Sporthallen Jul & Nyår 21 december-6 januari" ||
      !link || new URL(link, source.url).href !== url || source.url !== url || !edition) throw Error("Unrecognized Ludvika holiday edition");
  const table = title.closest(".sv-text-portlet").nextAll().find("table").first();
  const gather = cell => lines($, $(cell));
  const rows = table.find("tr").toArray().map(row => $(row).children("th,td").toArray().map(gather));
  const [header, ...data] = rows;
  if (header?.map(x => x.join("")).join("|") !== "|Stora Bassängen|Mellan-bassängen|Familjebadet|Ombyte|Receptionen" ||
      data.length !== 17 || hours.map(x => x.label).join("|") !== "Stora bassängen|Mellanbassängen|Familjebadet|Receptionen") {
    throw Error("Unexpected Ludvika holiday columns");
  }
  if (!revised && prior?.exceptions?.some(item => item.from === "2026-12-26" && item.to === item.from &&
      item.label === "Stora bassängen" && item.intervals?.length === 0)) throw Error("Older Ludvika holiday edition");
  const exceptions = [], notices = [];
  const doublePass = new Set(["2026-12-27", "2027-01-02", "2027-01-03", "2027-01-06"]);
  for (const [i, row] of data.entries()) {
    const date = addDays(first, i);
    const heading = row[0];
    const expected = Number(date.slice(8)) + (date.slice(5, 7) === "12" ? " december" : " januari");
    const plainDay = weekdays[weekday(date)];
    if (row.length !== 6 || heading.length !== 2 || heading[1].toLowerCase() !== expected ||
      weekdays.includes(heading[0].toLowerCase()) && heading[0].toLowerCase() !== plainDay) {
      throw Error("Unexpected date row in Ludvika holiday timetable");
    }
    for (const [k, column] of [1, 2, 3, 5].entries()) {
      const group = hours[k], values = row[column];
      if (!revised && !values.length && date === "2026-12-26" && row[5].join("") === "Stängt") {
        exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
        continue;
      }
      if (values.length === 1 && values[0] === "Stängt") { addOverride(exceptions, group, date, []); continue; }
      const times = values.map(value => clockRanges(column === 1 ? value.replace(/[*]{1,2}$/u, "") : value));
      if (!times.length || times.some(t => t?.length !== 1) ||
          revised && times.length !== (column !== 5 && doublePass.has(date) ? 2 : 1)) {
        throw Error("Invalid Ludvika holiday swim or gate time");
      }
      if (times.some(([next], index) => index > 0 && times[index - 1][0].end > next.start)) {
        throw Error("Overlapping Ludvika holiday swim or gate times");
      }
      if (date === "2026-12-27" && column === 3 && times?.[1]?.[0]?.end === 930 &&
          row[1].at(-1) === "13.00-15.00" && row[2].at(-1) === "13.00-15.00") {
        times.pop();
        notices.push({ from: date, to: date, url, text: "Familjebadets andra pass börjar 13:00. Kommunens uppgifter om sluttiden skiljer sig." });
      }
      addOverride(exceptions, group, date, times.flat());
    }
  }
  notices.push({ from: first, to: end, url, text: "Julens tider enligt sporthallens daterade schema." });
  return { exceptions, notices };
}

export function ludvikaCompetitionDay($, source, today, hours, prior) {
  const date = "2026-12-20";
  const url = "https://www.ludvika.se/uppleva-och-gora/sporthallen-ludvika/sporthallen-och-badets-oppettider-och-priser";
  const text = "Simhallen är abonnerad för simtävling 13.00–19.00. Allmänhetens badtid är 10.30–12.30.";
  if (source.url !== url || today !== date) return { exceptions: [], notices: [] };
  const timeBox = $("main #h-Oppettidersondag20december");
  const carried = prior?.notices?.some(item => item.from === date && item.to === date &&
    item.url === url && item.text.startsWith("Simhallen är abonnerad för simtävling"));
  if (!timeBox.length && !carried) return { exceptions: [], notices: [] };
  const canonical = $("link[rel=canonical]").attr("href");
  const linesOfHours = lines($, timeBox.next("p"));
  if (timeBox.length !== 1 || normal(timeBox.text()) !== "Öppettider söndag 20 december" ||
      !canonical || new URL(canonical, url).href !== url ||
      !lines($, $("main p, main span, main time")).includes("Sidan uppdaterades: 2026-12-17") ||
      linesOfHours.join("|") !== "Familjebadet: 10.30–12.30|Simhallen: 10.30–12.30 (Abonnerat för simtävling 13.00–19.00)|Omklädningsrummen: 10.30–13.00|Receptionen: 10.30–14.45." ||
      hours.map(x => x.label).join("|") !== "Stora bassängen|Mellanbassängen|Familjebadet|Receptionen") {
    throw Error("Incomplete Ludvika December 20 competition timetable");
  }
  const exceptions = [];
  for (const [i, group] of hours.entries()) {
    // The operator posts a shared public window for the simhall. Never
    // extend either basin beyond its independently published schedule.
    const windows = i < 2 ? group.week[weekday(date)].map(window => ({
      ...window, start: Math.max(window.start, 630), end: Math.min(window.end, 750),
    })).filter(window => window.start < window.end) : [{ start: 630, end: i === 2 ? 750 : 885 }];
    if (!windows.length) throw Error("Unable to scope Ludvika competition hours to pool");
    addOverride(exceptions, group, date, windows);
  }
  return { exceptions, notices: [{ from: date, to: date, text, url }] };
}
