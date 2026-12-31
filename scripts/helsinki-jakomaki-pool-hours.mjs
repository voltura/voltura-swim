import { visibleServiceMap, normalizeServiceMap as normalize, reviewedServiceMapDates } from "./helsinki-service-map-dates.mjs";

export const jakomakiId = "fi-jakomaen-uimahalli";
export const jakomakiUrl = "https://palvelukartta.hel.fi/fi/unit/40838";
const from = "2026-12-10";
const to = "2027-01-31";
const weekly = [
  "Syys- ja kevätkausi 2026-2027:",
  "– ma",
  "6.15-7.00 Aamu-uinti",
  "14.00-15.45 varauksella \"Naisten vuoro*\"",
  "15.45-17.30 varauksella \"Naisten vuoro*\"",
  "– ma 17.45-19.30 Varattu \"uimaseurat\"",
  "– ti",
  "6.15-7.00 Aamu-uinti",
  "14.00-16.00 varauksella \"Naisten vuoro*\"",
  "16.00-18.00 varauksella \"Naisten vuoro*\"",
  "– ti 18.00-20.00 varauksella \"Naisten vuoro*\"",
  "– ke 14.00-19.30",
  "– to",
  "6.15-7.00 Aamu-uinti",
  "14.00-19.30",
  "– pe 14.00-19.30",
  "– la-su",
  "11.00-17.30",
  "17.45-19.30 Varattu \"uimaseurat\"",
].join(" ");
const dates = [
  ["2026-12-23","Jouluaaton aatto: 23.12.2026 suljettu"],
  ["2026-12-24","Jouluaatto: 24.12.2026 suljettu"],
  ["2026-12-25","Joulupäivä: 25.12.2026 suljettu"],
  ["2026-12-26","Tapaninpäivä (toinen joulupäivä): 26.12.2026 suljettu"],
  ["2026-12-31","Uudenvuodenaatto: 31.12.2026 suljettu"],
  ["2027-01-01","Uudenvuodenpäivä: 1.1.2027 suljettu"],
  ["2027-01-06","Loppiainen: 6.1.2027 - 14.00-19.30 Auki normaalisti"],
].map(([date,text]) => ({date,text}));

export function parseJakomakiPool(html, source) {
  const $ = visibleServiceMap(html);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  const title = $("h3").filter((_, node) => normalize($(node).text()) === "Jakomäen uimahalli");
  const paragraphs = $("p").toArray().map(node => normalize($(node).text()));
  const candidates = paragraphs.filter(value => value.startsWith("Syys- ja kevätkausi"));
  if (localDay < from || localDay > to || title.length !== 1 || candidates.length !== 1 ||
      source.url !== jakomakiUrl || !paragraphs.some(value =>
        value.startsWith("Uintiaika päättyy kaikkina päivinä 30 min. kassan sulkemisen jälkeen") &&
        value.includes("Naisten vuorolle varataan paikka etukäteen"))) {
    throw new Error("Jakomäki public timetable, booked sessions or checkout cutoff requires review");
  }

  const published = reviewedServiceMapDates(candidates[0], weekly, dates, localDay);

  const morning = [375, 420];
  const afternoon = [840, 1170];
  const weekend = [660, 1050];
  const entry = [[morning], [morning], [afternoon], [morning, afternoon], [afternoon], [weekend], [weekend]];
  // Never extend a labeled morning session or give the public time
  // reserved for swimming clubs. The weekend club reservation starts
  // at 17:45, 15 minutes after the last published general admission.
  const swim = entry.map((day, i) => day.map(([start, end]) =>
    [start, start === morning[0] ? end : Math.min(end + 30, i >= 5 ? 1065 : 1440)]));
  const interval = ([start, end]) => ({ start, end });
  const definitions = [["Kassan aukiolo", "entry", entry, 1170], ["Yleisöuinti", "swim", swim, 1200]];
  const hours = definitions.map(([label, kind, week]) =>
    ({ label, kind, week: week.map(day => day.map(interval)), validFrom: from, validTo: to, source, notes: [] }));
  const closed = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
  const exceptions = definitions.flatMap(([, kind, , epiphanyEnd]) => [
    ...closed.map(day => ({ kind, from: day, to: day, ...(published.has(day) ? {intervals: []} : {unconfirmed: true}) })),
    { kind, from: "2027-01-06", to: "2027-01-06", ...(published.has("2027-01-06") ? {intervals: [{ start: 840, end: epiphanyEnd }]} : {unconfirmed: true}) },
  ]);
  return { hours, exceptions };
}
