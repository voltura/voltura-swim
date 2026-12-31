import { load } from "cheerio";

export const loekkenId = "dk-loekken-idraetscenter";
export const loekkenUrl = "https://lic.dk/svoemmehal";
const reviewedFrom = "2026-12-10";
const reviewBy = "2027-01-31";
const timetableHeading = "ÅBNINGSTIDER I SVØMMEHALLEN";
const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const slots = ["16:00 - 18:00", "10:00 - 12:00", "16:00 - 18:00", "10:00 - 12:00",
  "13:00 - 15:00", "13:00 - 15:00", "13:00 - 15:00"];
const norms = value => value.replace(/\s+/gu, " ").trim();
const minutes = value => {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
};

const label = "Offentlig svømning";
const holidayRows = [
  "Julen 2026:",
  "Svømmehallen har lukket fra og med d. 22. december til og med d. 26. december",
  "Svømmehallen har åben følgende datoer:",
  "Søndag d. 27. december: 13:00 - 15:00",
  "Mandag d. 28. december: 13:00 - 15:00",
  "Tirsdag d. 29. december: 13:00 - 15:00",
  "Onsdag d. 30. december: 13:00 - 15:00",
  "Svømmehallen har lukket nytårsaften og 1. januar.",
  "Normale åbningstider:",
];
const unknown = () => ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]
  .map(date => ({ from: date, to: date, kind: "swim", label, unconfirmed: true }));
const festive = () => Array.from({ length: 11 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 11, 22 + i)).toISOString().slice(0, 10);
  return { from: date, to: date, kind: "swim", label, intervals: i >= 5 && i <= 8 ? [{ start: 780, end: 900 }] : [] };
});
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);

export function retainLoekkenHours(section, programme) {
  // Holiday notices may disappear after January 1. Preserve exact historical
  // rows; never silently replace an independent existing programme.
  if (!section.exceptions.length || equal(section.exceptions, unknown())) return programme;
  if (!equal(section.exceptions, festive())) throw new Error("Independent Løkken holiday programme needs review");
  if (equal(programme.exceptions, festive())) return programme;
  if (!equal(programme.exceptions, unknown())) throw new Error("Løkken holiday programme changed");
  return { ...programme, exceptions: section.exceptions };
}

export function parseLoekkenPool(html, source, id) {
  const checkDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (id !== loekkenId || source.url !== loekkenUrl || checkDate < reviewedFrom || checkDate > reviewBy) {
    throw new Error("Løkken timetable needs review for the next edition");
  }
  const $ = load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(node).attr("style") ?? "")).remove();
  const blocks = $("main .body").filter((_, node) => $(node).children("p").toArray()
    .some(p => norms($(p).text()) === timetableHeading));
  const rows = blocks.children().toArray().map(node => norms($(node).text()));
  const marker = rows.indexOf(timetableHeading);
  const hasHoliday = rows[marker + 1] === "Julen 2026:";
  const normalMarker = hasHoliday ? rows.indexOf("Normale åbningstider:") : marker;
  if (hasHoliday && ($('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== loekkenUrl ||
      !equal(rows.slice(marker + 1, normalMarker + 1).filter(Boolean), holidayRows)) ||
      !hasHoliday && checkDate >= "2026-12-22" && checkDate <= "2027-01-01") {
    throw new Error("Løkken dated New Year programme needs review");
  }
  const reviewedRows = dayNames.map((day, i) => day + ": " + slots[i]);
  if (blocks.length !== 1 || rows.filter(row => row === timetableHeading).length !== 1 ||
      reviewedRows.some((row, i) => rows[normalMarker + i + 1] !== row) ||
      rows[normalMarker + 8] !== "Sauna er varm på følgende tidspunkter:" ||
      rows.filter(row => row.startsWith("Entré for alle:")).length !== 1 ||
      rows.filter(row => row === "Morgensvømning for medlemmer:").length !== 1 ||
      rows[rows.indexOf("Morgensvømning for medlemmer:") + 1] !== "Mandag, onsdag og fredag kl. 06:30-08:00") {
    throw new Error("Løkken public and members-only timetable needs review");
  }
  // The operator's ordinary hours remain separate from the dated holiday
  // block. No separate ticket or water-out limit is published.
  return {
    hours: [{ label, kind: "swim", week: slots.map(s => {
      const [start, end] = s.split(" - ").map(minutes);
      return [{ start, end }];
    }), validFrom: reviewedFrom, validTo: reviewBy, notes: [], source }],
    exceptions: hasHoliday ? festive() : unknown(),
  };
}
