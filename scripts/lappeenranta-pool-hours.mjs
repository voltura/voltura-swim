import { load } from "cheerio";

const base = "https://lappeenranta.fi";
export const lappeenrantaSummary = base + "/fi/ajankohtaista/uimahallien-aukioloajat-11-8-2025-alkaen";
const from = "2026-12-07";
const regularRule = "Lipunmyynti päättyy 45 min ennen uimahallin sulkemisaikaa. Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika 2 tuntia.";
const cashierRule = "Lipunmyynti kassapisteellä päättyy 45 min ennen uimahallin sulkemisaikaa, jonka jälkeen lippuja saa automaatista korttimaksulla. Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa. Uintiaika 2 tuntia.";
const dates = {
  "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
  "2026-12-31": [360, 960], "2027-01-01": [], "2027-01-06": [600, 1080],
};
const commonRows = ["24.-26.12. suljettu", "31.12. klo 6-16", "1.1. suljettu", "6.1. klo 10-18"];
const main = {
  id: "fi-lappeenrannan-uimahalli", title: "Lappeenrannan uimahalli",
  url: base + "/fi/palvelupaikat/lappeenrannan-uimahalli", to: "2027-01-31",
  weekly: ["ma, ke, to klo 6-20", "ti, pe klo 12-20", "la klo 11-19", "su klo 10-18"],
  starts: [360, 720, 360, 360, 720, 660, 600], dec23: 360,
  rows: [...commonRows, "11.12. yleisöuintiaika klo 12-14.30, lasten vesitapahtuma klo 16-20",
    "14.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas ja hyppyallas suljettu",
    "16.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas ja hyppyallas suljettu",
    "23.12. klo 6-16", "23.1. suljettu, uintikilpailut"],
};
const lauritsala = {
  id: "fi-lauritsalan-uimahalli", title: "Lauritsalan uimahalli",
  url: "https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli", to: "2027-04-03",
  weekly: ["ma, ke klo 12-20", "ti, to, pe klo 6-20", "la klo 11-19", "su klo 10-18"],
  starts: [720, 360, 720, 360, 360, 660, 600], dec23: 600,
  rows: [...commonRows, "lauantaina 12.12., 9.1., 6.2., 6.3., 3.4. uimahalli avautuu klo 13, lasten vesipeuhu klo 11-13",
    "ti 15.12. klo 6-8 ja klo 17-19.30 tunnelmauinnit, lastenallas suljettu", "23.12. klo 10-16"],
};
const normalize = value => value.replace(/\s+/gu, " ").trim();
const clock = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const exact = (nodes, selector, label) => nodes(selector).filter((_, x) => normalize(nodes(x).text()) === label);
const delayed = ["2026-12-12", "2027-01-09", "2027-02-06", "2027-03-06", "2027-04-03"];
const unverifiedHolidays = ["2027-03-26", "2027-03-28", "2027-03-29"];

export function parseLappeenrantaPool(html, source, id, summaryHtml) {
  const descriptor = [main, lauritsala].find(entry => entry.id === id);
  const instant = new Date(source.checkedAt);
  const day = Number.isFinite(instant.getTime()) ? clock.format(instant) : "";
  if (!descriptor || source.url !== descriptor.url || day < from || day > descriptor.to) {
    throw new Error("Lappeenranta timetable edition needs review");
  }
  const $ = load(html);
  const summary = load(summaryHtml ?? "");
  const scope = exact(summary, "h1", descriptor.title + " ja kuntosali");
  const sharedRule = descriptor === main ? regularRule : cashierRule;
  if (scope.length !== 1 || exact(summary, "h1", "Uimahallien aukioloajat").length !== 1 ||
      scope.nextUntil("h1", "p").filter((_, x) => normalize(summary(x).text()) === sharedRule).length !== 1 ||
      exact($, "h1", descriptor.title).length !== 1 || exact($, "h3#alkaen", "10.8.2026 alkaen").length !== 1) {
    throw new Error("Lappeenranta venue or admission policy needs review");
  }
  const list = $("h3#alkaen").next("ul");
  const weekly = list.children("li").toArray().map(node =>
    normalize($(node).text()).replace(" " + regularRule, ""));
  const rule = descriptor === main ? normalize(list.next("p").text()) : normalize(list.children("li").last().text());
  if (weekly.length !== descriptor.weekly.length || descriptor.weekly.some((row, i) => row !== weekly[i]) ||
      (descriptor === main ? rule !== regularRule : rule !== descriptor.weekly.at(-1) + " " + regularRule)) {
    throw new Error("Lappeenranta ordinary timetable or pool closing needs review");
  }
  const exceptionsList = $("h3#poikkeavat-aukioloajat").next("ul").children("li");
  const observed = exceptionsList.toArray().map(node => normalize($(node).text())).filter(row => row !== "6.12. suljettu");
  const archived = day >= "2026-12-30" && !observed.includes(commonRows[0]);
  const remaining = descriptor === main ? "23.1. suljettu, uintikilpailut" :
    "la 9.1., 6.2., 6.3., 3.4. uimahalli avautuu klo 13, lasten vesipeuhu klo 11-13";
  const required = archived ? [...commonRows.slice(1),remaining] : descriptor.rows;
  if (observed.length !== required.length || required.some(row => observed.filter(value => value === row).length !== 1)) {
    throw new Error("Lappeenranta dated exceptions need review");
  }
  const ends = [1200, 1200, 1200, 1200, 1200, 1140, 1080];
  const gatesUnknown = descriptor === lauritsala;
  const first = archived ? "2026-12-30" : from;
  const makeHours = (label, kind, offset) => ({ label, kind, source, validFrom: first, validTo: descriptor.to,
    notes: [],
    week: descriptor.starts.map((start, i) => gatesUnknown && kind === "entry" ? null : [{ start, end: ends[i] - offset }]) });
  const result = {
    hours: [makeHours(gatesUnknown ? "Sisäänpääsy (viimeinen aika vahvistamatta)" : "Lipunmyynti", "entry", 45),
      makeHours("Yleisöuinti", "swim", 30)], exceptions: [],
  };
  const schedules = { ...dates, "2026-12-23": [descriptor.dec23, 960] };
  if (descriptor === main) schedules["2027-01-23"] = [];
  else for (const date of delayed) schedules[date] = [780, 1140];
  const add = (date, kind, value) => result.exceptions.push({ from: date, to: date, kind, ...value });
  for (const [date, interval] of Object.entries(schedules)) {
    if (date < first) continue;
    for (const [kind, offset] of [["entry", 45], ["swim", 30]]) {
      add(date, kind, interval.length === 0 ? { intervals: [] } : kind === "entry" && gatesUnknown ?
        { unconfirmed: true } : { intervals: [{ start: interval[0], end: interval[1] - offset }] });
    }
  }
  if (descriptor === main && !archived) {
    add("2026-12-11", "entry", { unconfirmed: true });
    add("2026-12-11", "swim", { intervals: [{ start: 720, end: 870 }] });
  } else if (descriptor === lauritsala) {
    for (const date of unverifiedHolidays) for (const kind of ["entry", "swim"]) add(date, kind, { unconfirmed: true });
  }
  return result;
}

export const lappeenrantaPools = [main, lauritsala].map(({ id, url }) => ({
  id, url, extraUrl: lappeenrantaSummary, parse: parseLappeenrantaPool,
}));
