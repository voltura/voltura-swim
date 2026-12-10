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

export function parseLoekkenPool(html, source, id) {
  const checkDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (id !== loekkenId || source.url !== loekkenUrl || checkDate < reviewedFrom || checkDate > reviewBy) {
    throw new Error("Løkken timetable needs review for the next edition");
  }
  const $ = load(html);
  const blocks = $("main .body").filter((_, node) => $(node).children("p").toArray()
    .some(p => norms($(p).text()) === timetableHeading));
  const rows = blocks.children().toArray().map(node => norms($(node).text()));
  const marker = rows.indexOf(timetableHeading);
  const reviewedRows = dayNames.map((day, i) => day + ": " + slots[i]);
  if (blocks.length !== 1 || rows.filter(row => row === timetableHeading).length !== 1 ||
      reviewedRows.some((row, i) => rows[marker + i + 1] !== row) ||
      rows[marker + 8] !== "Sauna er varm på følgende tidspunkter:" ||
      rows.filter(row => row.startsWith("Entré for alle:")).length !== 1 ||
      rows.filter(row => row === "Morgensvømning for medlemmer:").length !== 1 ||
      rows[rows.indexOf("Morgensvømning for medlemmer:") + 1] !== "Mandag, onsdag og fredag kl. 06:30-08:00") {
    throw new Error("Løkken public and members-only timetable needs review");
  }
  // The operator does not publish Christmas/New Year dates or a separate
  // ticket or water-out limit. These are ordinary public swim hall hours.
  const label = "Offentlig svømning";
  return {
    hours: [{ label, kind: "swim", week: slots.map(s => {
      const [start, end] = s.split(" - ").map(minutes);
      return [{ start, end }];
    }), validFrom: reviewedFrom, validTo: reviewBy, notes: [], source }],
    exceptions: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]
      .map(date => ({ from: date, to: date, kind: "swim", label, unconfirmed: true })),
  };
}
