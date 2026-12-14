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
  const edition = lines($, $("p,span,time")).includes("Sidan uppdaterades: 2026-12-10");
  if (title.length !== 1 || normal(title.text()) !== "Sporthallen Jul & Nyår 21 december-6 januari" ||
      !link || new URL(link, source.url).href !== url || source.url !== url || !edition) throw Error("Unrecognized Ludvika holiday edition");
  const table = title.closest(".sv-text-portlet").nextAll().find("table").first();
  const gather = cell => lines($, $(cell).find("p").length ? $(cell).find("p") : $(cell));
  const rows = table.find("tr").toArray().map(row => $(row).children("th,td").toArray().map(gather));
  const [header, ...data] = rows;
  if (header?.map(x => x.join("")).join("|") !== "|Stora Bassängen|Mellan-bassängen|Familjebadet|Ombyte|Receptionen" ||
      data.length !== 17 || hours.map(x => x.label).join("|") !== "Stora bassängen|Mellanbassängen|Familjebadet|Receptionen") {
    throw Error("Unexpected Ludvika holiday columns");
  }
  const exceptions = [], notices = [];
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
      if (!values.length && date === "2026-12-26" && row[5].join("") === "Stängt") {
        exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
        continue;
      }
      if (values.length === 1 && values[0] === "Stängt") { addOverride(exceptions, group, date, []); continue; }
      const times = values.map(value => clockRanges(column === 1 ? value.replace(/[*]$/u, "") : value));
      if (!times.length || times.some(t => t?.length !== 1)) throw Error("Invalid Ludvika holiday swim or gate time");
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
