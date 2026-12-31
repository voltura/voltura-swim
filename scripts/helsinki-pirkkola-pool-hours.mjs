import { visibleServiceMap, normalizeServiceMap as normalize } from "./helsinki-service-map-dates.mjs";

export const pirkkolaId = "fi-pirkkolan-uimahalli";
export const pirkkolaUrl = "https://palvelukartta.hel.fi/fi/unit/40774";
const from = "2026-08-31";
const to = "2027-05-30";
const header = "Talvikauden sisäänpääsyajat: 31.8.2026 - 30.5.2027";
const weekLines = ["– ma, ke-pe 7.00-20.00", "– ti 7.00-17.30", "– la-su 9.00-16.30"];
const unverifiedSpecialDates = [
  "2026-12-06", "2026-12-12", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31",
  "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06", "2027-03-26", "2027-03-27", "2027-03-28", "2027-03-29",
  "2027-04-30", "2027-05-01", "2027-05-06", "2027-05-16",
];

export function parsePirkkolaPool(html, source) {
  const $ = visibleServiceMap(html);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  const title = $("h3").filter((_, node) => normalize($(node).text()) === "Pirkkolan liikuntapuisto / Uimahalli");
  const paragraphs = $("p").toArray().map(node => $(node).text());
  const candidates = paragraphs.filter(value => normalize(value).startsWith("Talvikauden sisäänpääsyajat:"));
  if (source.url !== pirkkolaUrl || localDay < from || localDay > to || title.length !== 1 || candidates.length !== 1 ||
      !paragraphs.some(value => normalize(value) === "Uinti- ja harjoitteluaikaa on 30 minuuttia sisäänpääsyn loppumisesta.")) {
    throw new Error("Pirkkola timetable or swim cutoff requires review");
  }
  const lines = candidates[0].split("\n").map(normalize).filter(Boolean);
  if (lines[0] !== header || weekLines.some((line, i) => line !== lines[i + 1])) {
    throw new Error("Pirkkola weekday timetable or season changed");
  }
  const dated = new Map(unverifiedSpecialDates.map(day => [day, null]));
  const explicit = new Set();
  for (const line of lines.slice(4)) {
    const match = /^(?:Aikajakso|Uimakilpailut|Itsenäisyyspäivä|Jouluaaton aatto|Jouluaatto|Joulupäivä|Tapaninpäivä \(toinen joulupäivä\)|Uudenvuodenaatto|Uudenvuodenpäivä|Loppiainen|Pitkäperjantai|Pääsiäispäivä|Toinen pääsiäispäivä|Vappu|Helatorstai|Helluntai): (\d{1,2})\.(\d{1,2})\.(20\d\d) (suljettu|- (\d{1,2})\.([0-5]\d)-(\d{1,2})\.([0-5]\d))$/u.exec(line);
    if (!match) throw new Error("Pirkkola date exception requires review");
    const [, d, m, year, status, sh, sm, eh, em] = match;
    const day = [year, m.padStart(2, "0"), d.padStart(2, "0")].join("-");
    if (day < from || day > to || explicit.has(day) || new Date(day).toISOString().slice(0, 10) !== day) {
      throw new Error("Invalid or duplicate Pirkkola date");
    }
    const start = +sh * 60 + +sm;
    const end = +eh * 60 + +em;
    if (status !== "suljettu" && !(start < end && end <= 1410)) throw new Error("Invalid Pirkkola admission interval");
    explicit.add(day);
    dated.set(day, status === "suljettu" ? [] : [{ start, end }]);
  }

  const starts = [420, 420, 420, 420, 420, 540, 540];
  const ends = [1200, 1050, 1200, 1200, 1200, 990, 990];
  const definitions = [["Kassan aukiolo", "entry", 0], ["Yleisöuinti", "swim", 30]];
  const hours = definitions.map(([label, kind, offset]) => ({
    label, kind, source, validFrom: from, validTo: to, notes: [],
    week: starts.map((start, i) => [{ start, end: ends[i] + offset }]),
  }));
  const exceptions = definitions.flatMap(([, kind, offset]) => [...dated].sort(([a], [b]) => a.localeCompare(b))
    .map(([day, slots]) => ({ from: day, to: day, kind, ...(slots === null ? { unconfirmed: true } :
      { intervals: slots.map(({ start, end }) => ({ start, end: end + offset })) }) })));
  return { hours, exceptions };
}
