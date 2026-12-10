import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const aaby = { id: "dk-dgi-huset-aabybro", url: "https://dgihusetaabybro.dk/dgi-badet/" };
const aabyChristmas = "https://dgihusetaabybro.dk/aabningstider/";
const fj = { id: "dk-fjerritslev-svoemmehal", url: "https://icjb.dk/svommehal/" };
const jets = { id: "dk-jetsmark-svoemmehal", url: "https://jic.dk/aabningstid/" };
const start = "2026-12-10", end = "2027-01-31";
const normalize = s => s.replace(/\s+/gu, " ").trim();
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fail = what => { throw new Error(`Jammerbugt ${what} changed or could not be verified; re-review`); };
const dayNames = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
function canonical(html, url) {
  const $ = load(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url) fail("venue identity");
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  return $;
}
function venuePage(html, source, venue, id) {
  if (id !== venue.id || source?.url !== venue.url || !Number.isFinite(Date.parse(source.checkedAt))) fail("source");
  const checked = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (checked < start || checked > end) fail("edition");
  return canonical(html, venue.url);
}
function named($, selector, title) {
  const heading = $(selector).filter((_, node) => normalize($(node).text()) === title);
  if (heading.length !== 1) fail(title);
  return heading;
}
const minute = s => {
  const [h, m = 0] = s.split(/[.:]/u).map(Number);
  return h * 60 + m;
};
const spans = s => [...s.matchAll(/(\d{1,2}(?:[.:]\d{2})?)\s*[–-]\s*(\d{1,2}(?:[.:]\d{2})?)/gu)]
  .map(([, from, to]) => ({ start: minute(from), end: minute(to) }));
const group = (source, label, week, shape = { facilityOnly: true }) => ({
  kind: "swim", source, label, week, validFrom: start, validTo: end, notes: [], ...shape,
});
const stampDays = (from, to) => Array.from({ length: Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1 },
  (_, i) => new Date(Date.parse(from) + 86400000 * i).toISOString().slice(0, 10));
// No source-specific holiday table. Do not claim ordinary visits or closure
// around this year boundary. This is a conservative gap, not an operator date.
const holidayUnknown = () => stampDays("2026-12-21", "2027-01-03").map(date => ({
  from: date, to: date, kind: "swim", unconfirmed: true,
}));

const aabyRows = ["kl. 06 – 08 kl. 09 – 10 kl. 18 – 21", "Lukket", "kl. 06 – 08 kl. 09 – 10 kl. 18 – 21",
  "kl. 15.30 – 17.00", "kl. 06 – 08 kl. 09 – 10", "kl. 08 – 09 kl. 11 – 15", "kl. 09 – 13"];
const dedicatedRows = ["kl. 06 – 08", "kl. 09 – 10", "kl. 18 – 21", "Tirsdag:", "Lukket", "Onsdag:",
  "kl. 06 – 08", "kl. 09 – 10", "kl. 18 – 21", "Torsdag:", "kl. 15.30 – 17:00", "Fredag:",
  "kl. 06 – 08 kl. 09 -10", "Lørdag:", "kl. 08 – 09", "kl. 11 – 15", "Søndag:", "kl. 09 – 13"];
const festive = [
  ["Man d. 21 dec – ons d. 23 dec:", "kl. 06 – 08 kl. 09 – 13", "2026-12-21", "2026-12-23"],
  ["Tors d. 24 dec – lør d. 26 dec:", "Lukket", "2026-12-24", "2026-12-26"],
  ["Søn d. 27 dec:", "kl. 09 – 13", "2026-12-27", "2026-12-27"],
  ["Man d. 28 dec:", "kl. 11 – 15", "2026-12-28", "2026-12-28"],
  ["Tir d. 29 dec – ons d. 30 dec:", "kl. 09 – 13", "2026-12-29", "2026-12-30"],
  ["Tors d. 31. dec – fre d. 1. jan:", "Lukket", "2026-12-31", "2027-01-01"],
  ["Lør d. 2. jan:", "kl. 11 – 15", "2027-01-02", "2027-01-02"],
  ["Søn d. 3. jan:", "kl. 09 – 13", "2027-01-03", "2027-01-03"],
];
const paragraphs = ($, title) => title.parent().parent().parent().find("p").toArray()
  .map(el => normalize($(el).text())).filter(Boolean);
const poolIn = ($, heading) => {
  const panel = named($, "main h4", heading).next("div");
  return named($, panel.find("h4"), "DGI Badet");
};
export function parseAabybro(html, source, id, christmas) {
  const $ = venuePage(html, source, aaby, id);
  const title = named($, "main h4", "Åbningstider");
  if (!equal(paragraphs($, title), ["Mandag:", ...dedicatedRows]) ||
      !$("main p").toArray().some(el => normalize($(el).text()).includes("giver adgang til vores svømmehal i offentligt åbent."))) fail("Aabybro dedicated public swim");
  const page = canonical(christmas, aabyChristmas);
  if (!equal(paragraphs(page, poolIn(page, "Normale Åbningstider")), aabyRows.flatMap((line, i) => [dayNames[i] + ":", line])) ||
      !equal(paragraphs(page, poolIn(page, "Åbningstider Julen 2026")), festive.flatMap(row => row.slice(0, 2)))) fail("Aabybro normal and Christmas pool rows");
  // House, gym, and the linked 2025 PDF are not used; the exact year-pinned
  // swim block is separate. A confirmed facility visit does not prove a basin.
  return { hours: [group(source, "Offentlig svømning", aabyRows.map(spans))],
    exceptions: festive.flatMap(([, hours, from, to]) => stampDays(from, to).map(date => ({
      from: date, to: date, kind: "swim", intervals: spans(hours),
    }))),
    hoursSupplement: { url: aabyChristmas, checkedAt: source.checkedAt },
  };
}

const fjRows = ["Tirsdag kl. 18.00 - 21.00", "Onsdag kl. 18.00 - 21.00", "Lørdag kl. 10.00 - 12.00"];
export function parseFjerritslev(html, source, id) {
  const $ = venuePage(html, source, fj, id);
  named($, "h1", "Svømmehallen");
  const hours = named($, "h2", "Åbningstider:").next(".bde-text");
  const ticket = named($, "h2", "Billetpriser:").next(".bde-text");
  const lines = node => (node.html() ?? "").split(/<br\s*\/?>/iu).map(normalize).filter(Boolean);
  if (!equal(lines(hours), fjRows) || !equal(lines(ticket), ["Børn 20 kr.", "Voksne 30 kr."]) ||
      !$("body").text().includes("9690 Fjerritslev")) fail("Fjerritslev swim and day-ticket scope");
  return { hours: [group(source, "Offentlig svømning", [[], spans(fjRows[0]), spans(fjRows[1]), [], [], spans(fjRows[2]), []])],
    exceptions: holidayUnknown() };
}

const openLabel = "Åben svømning", morningLabel = "Morgensvømning", playLabel = "Svøm & Leg";
const jetsRows = [
  ["Mandag", "15.30 - 20.00", openLabel],
  ["Tirsdag", "17.00 - 20.00", openLabel],
  ["Onsdag", "06.00 - 08.00", morningLabel],
  ["", "17.00 - 21.00", playLabel],
  ["Torsdag", "17.00 - 20.00", openLabel],
  ["Fredag", "06.00 - 09.00", morningLabel],
  ["Lørdag", "12.00 - 15.00", playLabel],
  ["Søndag", "09.00 - 12.00", playLabel],
];
const jetsScope = [
  `🏊 ${openLabel}`, "Ved Åben svømning deler vi svømmehallen med svømmeklubben. 25 meter bassinet og varmtvandsbassinet er som udgangspunkt åbne. 4-5 baner er reserveret til svømmeklubben, og vipperne er lukket. Enkelte dage er varmtvandsbassinet også reserveret til svømmeklubben.",
  `🌅 ${morningLabel}`, "Morgensvømning er kun for gæster med et aktivt abonnement til Jetsmark Idrætscenter.",
  `🤿 ${playLabel}`, "Hele svømmehallen er åben – inklusive vipper.",
];
const jetsTooltips = {
  [openLabel]: /\b25 meter bassinet og varmtvandsbassinet er som udgangspunkt åbne\..*4-5 baner er reserveret til svømmeklubben, og vipperne er lukket\..*varmtvandsbassinet være reserveret til svømmeklubben\.$/u,
  [morningLabel]: /Morgensvømning er kun for gæster med et aktivt abonnement til Jetsmark Idrætscenter\.$/u,
  [playLabel]: /Hele svømmehallen er åben\..*25 meter bassinet, varmtvandsbassinet og vipperne kan benyttes\.$/u,
};
export function parseJetsmark(html, source, id) {
  const $ = venuePage(html, source, jets, id);
  const heading = named($, "h2", "Åbningstider i svømmehallen");
  const table = heading.parent().next(".jic-table");
  const rows = table.find("tbody tr").toArray().map(tr => $(tr).children("td").toArray().map(td => normalize($(td).text())));
  const info = named($, "h3", "Hvad betyder åbningstiderne?").parent();
  if (!equal(table.find("thead th").toArray().map(th => normalize($(th).text())), ["Dag", "Tid", "Åbent som"]) ||
      !equal(rows, jetsRows) || !equal(info.find("h4,p").toArray().map(el => normalize($(el).text())), jetsScope) ||
      !table.find("tbody tr").toArray().every((tr, i) => {
        const button = $(tr).find("td:last-child button[data-tooltip]");
        return button.length === 1 && jetsTooltips[jetsRows[i][2]].test(normalize(button.attr("data-tooltip")));
      })) fail("Jetsmark public, shared, or member-only scope");
  const hours = [];
  for (const [label, notes, shape] of [
    [openLabel, ["25 m er normalt åbent og deles med klubben. Varmtvandsbassinet kan være reserveret. Vipperne er lukket."],
      { poolName: "25 m bassin", poolLength: 25, poolKind: "lap" }],
    [playLabel, ["25 m-bassinet, varmtvandsbassinet og vipperne kan benyttes."],
      { poolName: "25 m bassin", poolLength: 25, poolKind: "lap" }],
    [morningLabel, ["Kun gæster med aktivt abonnement."], { facilityOnly: true }],
  ]) {
    const week = Array.from({ length: 7 }, () => []);
    let day = -1;
    for (const [dayName, window, schedule] of rows) {
      if (dayName) day = dayNames.indexOf(dayName);
      if (schedule === label) week[day].push(...spans(window).map(interval => label === morningLabel
        ? { ...interval, restricted: true, note: notes[0] } : interval));
    }
    hours.push(group(source, label, week, { ...shape, notes }));
  }
  return { hours, exceptions: holidayUnknown() };
}

export const jammerbugtPools = [
  { ...aaby, parse: parseAabybro, extra: ({ fetchImpl }) => fetchNordicSource(aabyChristmas, { fetchImpl }) },
  { ...fj, parse: parseFjerritslev },
  { ...jets, parse: parseJetsmark },
];
