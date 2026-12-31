import { isDeepStrictEqual as same } from "node:util";
import { winterDocument } from "./nordic-winter-document.mjs";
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
  return jetsWeek(rows, source);
}

function jetsWeek(rows, source) {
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

// The new page displays the pool section of the centre's public weekly
// calendar. Do not mix in the café, fitness or gymnastics centre. The
// reviewed script version describes the morning subscription restriction.
const jetsNew = "https://jic.dk/svoemmehal.html";
const jetsPage = "https://jic.dk/aabningstider.html";
const jetsCalendar = "https://jic.dk/data/opening-hours.json";
const jetsFrom = "2026-12-30", jetsHolidayEnd = "2027-01-03", jetsRegular = "2027-01-04";
const jetsPublic = "Offentlig svømning";
const jetsCutoff = "Der kaldes op af vandet 15 minutter før lukketid.";
const jetsSubscription = "Morgensvømning kan kræve abonnement.";
const jetsTime = source => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" })
  .format(new Date(source.checkedAt));

function jetsDestination(facility, section) {
  return facility.id === jets.id && facility.municipalityCode === "849" && facility.operator === "Jetsmark Idrætscenter" &&
    facility.name === "Jetsmark Svømmehal" && facility.sections.length === 1 && section.id === jets.id &&
    section.name === facility.name && section.address === "Bredgade 140, 9490 Pandrup" &&
    section.environment === "indoor" && [jets.url, jetsNew].includes(section.website) &&
    section.pools.some(p => p.name === "25 m bassin" && p.kind === "lap" && p.length === 25) &&
    !facility.upcoming && !section.closure && !section.nonPublicAccess && !section.memberSwimming && !section.reservationOnly;
}

const jetsFields = (row, fields) => row && same(Object.keys(row).sort(), fields.split(" ").sort());
function jetsIntervals(row, labels) {
  const values = row?.ranges;
  if (!Array.isArray(values) || values.length !== labels.length ||
      row.detail !== (labels.join(" · ") || "Ingen offentlig svømning")) fail("Jetsmark session type");
  const clock = hour => String(hour).padStart(2, "0") + ":00";
  const display = values.map(([a, b]) => clock(a) + " – " + clock(b)).join(" / ") || "Lukket";
  if (row.display !== display) fail("Jetsmark displayed hours");
  return values.map((pair, i) => {
    const [a, b] = pair;
    if (pair.length !== 2 || !Number.isInteger(a) || !Number.isInteger(b) || a < 0 ||
        b > 24 || b <= a || i && values[i - 1][1] > a) fail("Jetsmark range");
    return { start: a * 60, end: b * 60 - 15, ...(labels[i] === morningLabel &&
      { restricted: true, note: jetsSubscription }) };
  });
}

// Read only JSON. The operator's app is never executed by the collector.
export function parseJetsmarkCalendar(calendar, source, id) {
  const data = JSON.parse(calendar);
  const pool = data.facilities?.pool;
  const [holidays] = data.dateSchedules ?? [];
  if (!jetsFields(data, "updated timezone facilities specialPeriods dateSchedules") ||
    !jetsFields(pool, "name shortName note icon days facts noteText page") ||
    !jetsFields(holidays, "facility title showFrom start end entries") ||
    id !== jets.id || source.url !== jetsPage || jetsTime(source) < jetsFrom || jetsTime(source) > end ||
    data.timezone !== "Europe/Copenhagen" || data.updated !== "2026-12-21" || !same(data.specialPeriods, []) ||
    pool?.name !== "Svømmehal" || pool.page !== "svoemmehal.html" || pool.note !== "25-meter bassin" ||
    pool.noteText !== "Åbningstiderne har forskellige typer: Åben svømning, Morgensvømning og Svøm & Leg. Hold musen over eller tryk på typen i ugeplanen for at se, hvad den enkelte åbning betyder. Vi kalder op 15 minutter før luk." ||
    pool.days?.length !== 7 || data.dateSchedules.length !== 1 || holidays.facility !== "pool" ||
    holidays.title !== "Jul og nytår" || holidays.showFrom !== "2026-12-17" ||
    holidays.start !== "2026-12-21" || holidays.end !== jetsHolidayEnd) fail("Jetsmark pool calendar");
  const labels = [[], [openLabel], [morningLabel, playLabel], [], [morningLabel], [playLabel], [playLabel]];
  if (!pool.days.every(row => jetsFields(row, "display ranges detail")) ||
      !holidays.entries.every(row => jetsFields(row, "date display ranges detail"))) fail("Jetsmark session notices");
  const days = pool.days.map((row, i) => jetsIntervals(row, labels[i]));
  const hours = [openLabel, playLabel, morningLabel].map(label => {
    const week = days.map((ranges, i) => ranges.filter((_, n) => labels[i][n] === label));
    const morning = label === morningLabel;
    return { ...group(source, label, week, morning
      ? { facilityOnly: true } : { poolName: "25 m bassin", poolLength: 25, poolKind: "lap" }),
      validFrom: jetsRegular, notes: morning ? [jetsSubscription, jetsCutoff] : [jetsCutoff] };
  });
  const holidayDates = stampDays(jetsFrom, jetsHolidayEnd);
  const entries = holidays.entries.filter(row => row.date >= jetsFrom);
  if (!same(entries.map(row => row.date), holidayDates)) fail("Jetsmark year-end dates");
  const exceptions = entries.map(row => ({
    from: row.date, to: row.date, kind: "swim", label: jetsPublic,
    intervals: jetsIntervals(row, row.ranges?.length ? [jetsPublic] : []),
  }));
  hours.push({ ...group(source, jetsPublic, Array(7).fill(null)), validFrom: jetsFrom,
    validTo: jetsHolidayEnd, notes: [jetsCutoff] });
  return { hours, exceptions, hoursSupplement: { url: jetsCalendar, checkedAt: source.checkedAt } };
}

function jetsKeep(section, next) {
  const prior = section.sources?.hours, extra = section.sources?.hoursSupplement;
  if (section.holidays.length || section.sources.specialHours || !prior) fail("Jetsmark prior calendar");
  if (!section.hours.length && !section.exceptions.length && !prior.checkedAt &&
      [jets.url, jetsNew, jetsPage].includes(prior.url) && !extra) return next;
  if (!(Date.parse(prior.checkedAt) <= Date.parse(next.hoursSupplement.checkedAt))) fail("Jetsmark prior date");
  const previous = prior.url === jets.url && !extra ? jetsWeek(jetsRows, prior) : undefined;
  const current = prior.url === jetsPage && same(extra, { url: jetsCalendar, checkedAt: prior.checkedAt });
  const expected = previous ?? (current && { ...next, hours: next.hours.map(h => ({ ...h, source: prior })) });
  if (!expected || !same(section.hours, expected.hours) || !same(section.exceptions, expected.exceptions))
    fail("Jetsmark prior hours or restrictions");
  return next;
}

const newJetsmark = {
  id: jets.id, url: jetsPage, extraUrl: jetsCalendar,
  matches: jetsDestination,
  extra({ fetchImpl, html, section, facility }) {
    const $ = load(html);
    if (!jetsDestination(facility, section) || $("script").length !== 1 ||
        // The 31 December revision retains the same JSON calendar and
        // subscription-qualified morning labels (reviewed SHA-256 begins 561e5c0d).
        !["assets/app.js?v=ecca6495", "assets/app.js?v=561e5c0d"].includes($("script").attr("src")) ||
        $("body[data-page=hours] #pool").length !== 1 ||
        winterDocument(html).digest !== "50165a668d989e1698962344c1d0fee3e35df4ffe9a49c5df68a9f5046d34d9a")
      fail("Jetsmark current hours page");
    return fetchNordicSource(jetsCalendar, { fetchImpl });
  },
  parse(_html, source, id, calendar) {
    return parseJetsmarkCalendar(calendar, source, id);
  },
  retainRegular: jetsKeep,
};

export function jetsmarkRoute(entry, now) {
  return entry?.id === jets.id && jetsTime({ checkedAt: now }) >= jetsFrom ? newJetsmark : entry;
}
