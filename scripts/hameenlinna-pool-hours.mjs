import { load } from "cheerio";

const base = "https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/liikunta/hameenlinnan-liikuntahallit-oy/";
export const hameenlinnaExceptionsUrl = base + "liikuntatilojen-varaukset/liikuntahallien-poikkeusaukiolot/";
const venues = [
  ["fi-hameenlinnan-uimahalli", "hameenlinnan-uimahalli", "Hämeenlinnan uimahalli"],
  ["fi-lammin-uimahalli", "lammin-uimahalli", "Lammin uimahalli"],
];
const days = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai(?:n)?", "sunnuntai"];
const from = "2026-12-05";
const to = "2027-01-31";
const required = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
const cutoff = "Uinti- ja kuntoiluaika on kaksi tuntia. Lippujen myynti lopetetaan tuntia ennen sulkemisaikaa. Uintiaika loppuu puoli tuntia ennen sulkemista.";
const normalize = value => value.replace(/\s+/gu, " ").trim();

function intervals(value, rule) {
  if (/^suljettu$/iu.test(value)) return [];
  const match = rule.exec(value);
  if (!match) throw new Error("Unrecognized Hämeenlinna swim hours");
  const [, sh, sm, eh, em] = match;
  const start = Number(sh) * 60 + Number(sm);
  const end = Number(eh) * 60 + Number(em);
  if (Number(sh) > 23 || Number(eh) > 23 || end - start <= 60) throw new Error("Invalid Hämeenlinna swim interval");
  return [{ start, end }];
}

export function parseHameenlinnaPool(html, source, id, extraHtml) {
  const descriptor = venues.find(([venueId]) => id === venueId);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  if (!descriptor || localDay < from || localDay > to) throw new Error("Hämeenlinna holiday coverage needs review");
  const title = descriptor[2];
  const $ = load(html);
  const labelled = (selector, label) => $(selector).filter((_, node) => normalize($(node).text()) === label);
  const heading = labelled("h3", "Aukioloajat");
  if (labelled("h1", title).length !== 1 || heading.length !== 1 ||
      normalize(heading.next("p").next("p").text()) !== cutoff) {
    throw new Error("Hämeenlinna venue, timetable or cutoff requires review");
  }
  const lines = heading.next("p").clone().find("br").replaceWith("\n").end().text()
    .split("\n").map(normalize).filter(Boolean);
  if (lines.length !== days.length) throw new Error("Incomplete Hämeenlinna ordinary week");
  const clock = /^klo (\d{1,2})\.([0-5]\d)\s*[-–]\s*(\d{1,2})\.([0-5]\d)$/u;
  const week = lines.map((row, i) => {
    const match = new RegExp("^" + days[i] + " (.+)$", "u").exec(row);
    if (!match) throw new Error("Unexpected weekday in Hämeenlinna timetable");
    return intervals(match[1], clock);
  });
  if (!week.some(day => day.length)) throw new Error("No ordinary public sessions at Hämeenlinna venue");

  const extra = load(extraHtml ?? "");
  if (normalize(extra("h1").text()) !== "Liikuntahallien poikkeusaukiolot") {
    throw new Error("Unexpected Hämeenlinna exceptions source");
  }
  const dated = new Map();
  for (const table of extra("table").toArray()) {
    // Each venue is a separately headed table, even where an office table repeats its dates.
    const rows = extra(table).children("tbody").children("tr").toArray();
    if (normalize(extra(rows[0]).children("td").first().text()).toLowerCase() !== (title + ":").toLowerCase()) continue;
    for (const row of rows.slice(1)) {
      const cells = extra(row).children("td").map((_, cell) => normalize(extra(cell).text())).get();
      const date = /^(\d{1,2})\.(\d{1,2})\.\s*(20\d\d)$/u.exec(cells[0] ?? "");
      if (!date) throw new Error("Unrecognized date in Hämeenlinna venue table");
      const iso = [date[3], date[2].padStart(2, "0"), date[1].padStart(2, "0")].join("-");
      if (iso < from || iso > to) continue;
      if (new Date(iso).toISOString().slice(0, 10) !== iso || dated.has(iso) || cells.length !== 2) {
        throw new Error("Invalid or duplicate Hämeenlinna exception");
      }
      dated.set(iso, intervals(cells[1], /^Avoinna(?: normaalisti)?(?: klo)? (\d{1,2})\.([0-5]\d)\s*[-–]\s*(\d{1,2})\.([0-5]\d)$/u));
    }
  }
  if (!required.every(day => dated.has(day))) throw new Error("Incomplete Hämeenlinna holiday schedule");
  const groups = [["Kassan aukiolo", "entry", 60], ["Yleisöuinti", "swim", 30]];
  const subtract = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end - offset }));
  return {
    hours: groups.map(([label, kind, offset]) => ({
      label, kind, validFrom: from, validTo: to, week: week.map(day => subtract(day, offset)), notes: [], source,
    })),
    exceptions: groups.flatMap(([, kind, offset]) => [...dated].sort(([a], [b]) => a.localeCompare(b))
      .map(([day, slots]) => ({ from: day, to: day, kind, intervals: subtract(slots, offset) }))),
  };
}

export const hameenlinnaPools = venues.map(([id, slug]) => ({
  id,
  url: base + "liikuntapaikat/uimahallit/" + slug + "/",
  extraUrl: hameenlinnaExceptionsUrl,
  parse: parseHameenlinnaPool,
}));
