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
// Lammi February 2027 (checked 2026-12-12, C r13): the exceptions page
// is a monthly programme Nov 2026-Jun 2027; Lammi rows run Dec-Jan,
// then "Helmikuu 2027" and "Maaliskuu 2027" headings carry no rows at
// all and Apr/May rows are arena/outdoor scope only. Page rule:
// unmentioned venue = normal hours. No FI holiday in February, so the
// standing week holds every February date. Lammi ONLY therefore runs
// to 2027-02-28; Hämeenlinnan uimahalli keeps 2027-01-31 (its own
// February check was a hold, C r10). The page warns the list is updated
// continuously, so for Lammi the whole monthly structure is pinned
// (headings + table sequence, Feb/Mar empty, Apr/May arena rows exact)
// and Lammi's dated rows are pinned exact — a new February Lammi row
// throws instead of being skipped or silently emitted. March is not
// claimed even though its heading is equally empty today.
const lammiTo = "2027-02-28";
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

// Monthly programme structure of the exceptions page, in document
// order: month headings and, per table, a scope token from its heading
// cell. Feb/Mar 2027 must stay table-free and Apr/May arena-only.
function monthlyStructure(extra) {
  const months = ["Marraskuu 2026", "Joulukuu 2026", "Tammikuu 2027", "Helmikuu 2027",
    "Maaliskuu 2027", "Huhtikuu 2027", "Toukokuu 2027", "Kesäkuu 2027"];
  const sequence = [];
  const arenaRows = {};
  let month = null;
  extra("h1, h2, h3, h4, p, table").each((_, node) => {
    const tag = node.tagName?.toLowerCase();
    if (tag === "table") {
      const rows = extra(node).children("tbody").children("tr").toArray();
      const heading = normalize(extra(rows[0]).children("td").first().text());
      const scope = heading.startsWith("Loimua Areena") ? "arena"
        : heading.startsWith("Toimisto") ? "office"
        : heading.startsWith("Kaikki liikuntapaikat") ? "all"
        : heading.replace(/:$/u, "").toLowerCase();
      sequence.push(`${month} | ${scope}`);
      if (scope === "arena") {
        arenaRows[month] = rows.slice(1)
          .map(row => extra(row).children("td").map((__, cell) => normalize(extra(cell).text())).get())
          .filter(cells => cells.some(Boolean));
      }
      return;
    }
    const text = normalize(extra(node).text());
    if (months.includes(text)) { month = text; sequence.push(text); }
  });
  return { sequence, arenaRows };
}

function assertLammiMonthlyProgramme(extra) {
  const { sequence, arenaRows } = monthlyStructure(extra);
  const expected = [
    "Marraskuu 2026", "Marraskuu 2026 | hämeenlinnan uimahalli",
    "Joulukuu 2026", "Joulukuu 2026 | office",
    "Joulukuu 2026 | hämeenlinnan uimahalli", "Joulukuu 2026 | lammin uimahalli",
    "Tammikuu 2027", "Tammikuu 2027 | all", "Tammikuu 2027 | office",
    "Tammikuu 2027 | hämeenlinnan uimahalli", "Tammikuu 2027 | lammin uimahalli",
    "Helmikuu 2027", "Maaliskuu 2027",
    "Huhtikuu 2027", "Huhtikuu 2027 | arena",
    "Toukokuu 2027", "Toukokuu 2027 | arena",
    "Kesäkuu 2027", "Kesäkuu 2027 | arena",
  ];
  if (JSON.stringify(sequence) !== JSON.stringify(expected)) {
    throw new Error(`Lammi monthly exceptions programme changed: ${sequence.join("; ")}`);
  }
  // Apr/May rows are arena scope only, pinned exact so a pool row
  // cannot hide inside them.
  const april = arenaRows["Huhtikuu 2027"] ?? [];
  const may = arenaRows["Toukokuu 2027"] ?? [];
  if (april.length !== 1 || april[0][0] !== "30.4.2027" ||
      !/^Avoinna klo 7\.00\s*[-–]\s*15\.00$/u.test(april[0][1] ?? "") ||
      may.length !== 1 || may[0][0] !== "1.5.2027" || !/^Suljettu$/iu.test(may[0][1] ?? "")) {
    throw new Error("Lammi April/May arena rows changed");
  }
}

export function parseHameenlinnaPool(html, source, id, extraHtml) {
  const descriptor = venues.find(([venueId]) => id === venueId);
  const venueTo = id === "fi-lammin-uimahalli" ? lammiTo : to;
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  if (!descriptor || localDay < from || localDay > venueTo) throw new Error("Hämeenlinna holiday coverage needs review");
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
  if (id === "fi-lammin-uimahalli") assertLammiMonthlyProgramme(extra);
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
      if (iso < from || iso > venueTo) continue;
      if (new Date(iso).toISOString().slice(0, 10) !== iso || dated.has(iso) || cells.length !== 2) {
        throw new Error("Invalid or duplicate Hämeenlinna exception");
      }
      dated.set(iso, intervals(cells[1], /^Avoinna(?: normaalisti)?(?: klo)? (\d{1,2})\.([0-5]\d)\s*[-–]\s*(\d{1,2})\.([0-5]\d)$/u));
    }
  }
  if (!required.every(day => dated.has(day))) throw new Error("Incomplete Hämeenlinna holiday schedule");
  if (id === "fi-lammin-uimahalli") {
    // Lammi's dated rows pinned exact: a February row added to an
    // existing table throws here even before the structure pin sees it.
    const expectedDated = ["2026-12-05", "2026-12-06", "2026-12-23", "2026-12-24",
      "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
    if (JSON.stringify([...dated.keys()].sort()) !== JSON.stringify(expectedDated)) {
      throw new Error(`Lammi exceptions changed: ${[...dated.keys()].sort().join(",")}`);
    }
  }
  const groups = [["Kassan aukiolo", "entry", 60], ["Yleisöuinti", "swim", 30]];
  const subtract = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end - offset }));
  return {
    hours: groups.map(([label, kind, offset]) => ({
      label, kind, validFrom: from, validTo: venueTo, week: week.map(day => subtract(day, offset)), notes: [], source,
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
