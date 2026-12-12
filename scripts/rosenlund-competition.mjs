import { addDays, holidayDates, hoursFor } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { bookingHidden, clockRanges } from "./swedish-timetable.mjs";

const url = "https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/rosenlundsbadet/oppettider-och-kontakt";
const start = "2026-12-03", end = "2027-12-31";
const part = "Motionssim";
const week = ["Sön", "Mån", "Tis", "Ons", "Tor", "Fre", "Lör"];
const competitionHeading = "Avvikande öppettider i bassäng 2027";
const holidayHeading = "Avvikande öppettider i samband med helgdagar";
const publicClosure = "Under nedanstående datum, tider och bassänger är det stängt för allmänheten.";
const holidayScope = "Öppettiderna gäller receptionen. Badtiden upphör 30 minuter efter receptionen har stängt.";
const holidayNames = new Map([
  ["Nyårsdagen", "nyårsdagen"], ["Trettondedag jul", "trettondagen"],
  ["Skärtorsdag", "skärtorsdag"], ["Långfredag", "långfredagen"], ["Påskafton", "påskafton"],
  ["Påskdagen", "påskdagen"], ["Annandag påsk", "annandag påsk"], ["Första maj", "första maj"],
  ["Kristi himmelsfärdsdag", "kristi himmelsfärdsdag"], ["Nationaldagen", "nationaldagen"],
  ["Midsommarafton", "midsommarafton"], ["Midsommardagen", "midsommardagen"],
  ["Alla helgons dag", "alla helgons dag"], ["Julafton", "julafton"], ["Juldagen", "juldagen"],
  ["Annandag jul", "annandag jul"], ["Nyårsafton", "nyårsafton"],
]);
const range = /^\d{1,2}[.]\d{2}\s*[-–]\s*\d{1,2}[.]\d{2}$/u;
const display = minute => String(Math.floor(minute / 60)).padStart(2, "0") + "." + String(minute % 60).padStart(2, "0");

const visible = ($, nodes) => nodes.filter((_, node) => !$(node).closest(bookingHidden).length);

function publishedPane($, title) {
  const head = $("main h2").filter((_, node) => normal($(node).text()) === title && !$(node).closest(bookingHidden).length);
  const pane = head.closest(".sv-script-portlet").next(".sol-decoration-expand").children(".sv-decoration-content");
  if (head.length !== 1 || visible($, pane).length !== 1) throw new Error("Missing Rosenlundsbadet programme: " + title);
  return pane;
}

function holidayLimits($) {
  const pane = publishedPane($, holidayHeading);
  if (!visible($, pane.find("p")).toArray().some(node => normal($(node).text()).startsWith(holidayScope))) {
    throw new Error("Missing Rosenlundsbadet holiday gate scope");
  }
  const limits = new Map();
  const dates = holidayDates(2027);
  for (const [label, name] of holidayNames) {
    const rows = visible($, pane.find("li")).toArray().map(node => normal($(node).text())).filter(line => line.startsWith(label + " "));
    if (rows.length !== 1) throw new Error("Missing unique Rosenlundsbadet holiday: " + label);
    const raw = rows[0].slice(label.length + 1);
    const slots = raw === "stängt" ? [] : range.test(raw) ? clockRanges(raw) : null;
    if (!slots || slots.some(item => item.end > 1410)) throw new Error("Invalid Rosenlundsbadet holiday: " + label);
    limits.set(dates[name], slots.map(item => ({ ...item, end: item.end + 30 })));
  }
  return limits;
}

export function rosenlundCompetition($, source, timetable, today) {
  if (source.url !== url || today < start || today > end) return;
  const canonical = $("link[rel=canonical]");
  if (canonical.length !== 1 || canonical.attr("href") !== url ||
      $("main h1").length !== 1 || normal($("main h1").text()) !== "Öppettider och kontakt") {
    throw new Error("Unrecognized Rosenlundsbadet hours page");
  }
  const calendar = publishedPane($, competitionHeading);
  const table = visible($, calendar.find("table"));
  if (table.length !== 1 || !visible($, calendar.find("p")).toArray().some(node => normal($(node).text()) === publicClosure)) {
    throw new Error("Unrecognized Rosenlundsbadet competition table");
  }
  const [head, ...rows] = visible($, table.find("tr")).toArray().map(node => visible($, $(node).children("th,td")).toArray().map(cell => normal($(cell).text())));
  if (head?.join("|") !== "Datum|Tid|Bassäng|Aktivitet" || !rows.length || rows.length > 150) {
    throw new Error("Missing Rosenlundsbadet competition rows");
  }
  const matches = timetable.hours.filter(group => group.kind === "swim" && group.poolKind === "lap" &&
    group.label === part && group.poolLength === 50);
  if (matches.length !== 1) throw new Error("Missing unique public 50 m programme at Rosenlundsbadet");
  const pool = matches[0], holidays = holidayLimits($), seen = new Set();
  for (const cells of rows) {
    const [label, clock, area, event] = cells;
    const [, name, day, month] = label?.match(/^(Sön|Mån|Tis|Ons|Tor|Fre|Lör) (\d{1,2})\/(\d{1,2})$/u) ?? [];
    const date = "2027-" + (month ?? "").padStart(2, "0") + "-" + (day ?? "").padStart(2, "0");
    if (cells.length !== 4 || !event || !["Simbassängen *", "Hoppbassängen"].includes(area) || !name ||
        !Number.isFinite(Date.parse(date)) || addDays(date, 0) !== date || week[new Date(date).getUTCDay()] !== name ||
        !range.test(clock) || seen.has(date + area)) throw new Error("Ambiguous Rosenlundsbadet competition row: " + cells.join(" | "));
    seen.add(date + area);
    if (date < today || area !== "Simbassängen *") continue;
    const [closed] = clockRanges(clock);
    const ordinary = hoursFor(timetable, pool, date);
    if (ordinary !== null) {
      // The competition exception can only remove time. Start with the effective
      // timetable, then respect the explicitly published holiday reception cap.
      const limits = holidays.get(date);
      const effective = limits ? ordinary.flatMap(window => limits.map(edge => ({
        ...window, start: Math.max(window.start, edge.start), end: Math.min(window.end, edge.end),
      })).filter(window => window.start < window.end)) : ordinary;
      const intervals = effective.flatMap(window => [
        { ...window, end: Math.min(window.end, closed.start) }, { ...window, start: Math.max(window.start, closed.end) },
      ].filter(piece => piece.start < piece.end));
      timetable.exceptions.push({ from: date, to: date, label: part, kind: "swim", intervals });
    }
    timetable.notices.push({ from: date, to: date, url,
      text: "Motionsbassängen (50 m) är stängd för allmänheten kl. " + display(closed.start) + "–" + display(closed.end) + "." });
  }
}
