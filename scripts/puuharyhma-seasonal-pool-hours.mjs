// Puuharyhmä (Aspro) seasonal water parks: Puuhamaa (Janakkala) and
// Visulahti/Dinosauria (Mikkeli). Both operator sites run the same
// WordPress "page-opening-hours" template (identical opening-hours.min.js,
// byte-for-byte, checked 2026-12-12): the page text states the season
// blocks and the 15-minute water-park closing rule, and the calendar is
// fed by GET /wp-json/vis/v1/opening-hours/?lang=en (extraUrl, the
// Tropiclandia pattern). Neither source alone is enough: the REST ranges
// carry no clock times and their title/color are unreliable (Puuhamaa's
// 2026 calendar has "Opened" ranges coloured closed-red; Visulahti's
// yellows/greens drift per period), while the text alone cannot prove
// the calendar agrees. The parser pins BOTH: exact season lines +
// legend on the page, and the exact 2027 "Opened" ranges in the REST
// calendar. Any season/year/date/hours change throws for re-review and
// last-good is retained; nothing is extrapolated to the next season.
//
// Edition: reviewed 2026-12-12, valid through each park's 2027 season
// end. The returned swim programmes are future-dated (validFrom in
// June 2027): before the season they are known timetable, not "open
// now" — availability only counts a programme inside its validity
// window, and the Finnish prepare branch accepts future-dated hours
// (no covers-today check). After the season end the parser throws, so
// 2027 hours can never silently roll into 2028. Swim ends 15 minutes
// before park closing (operator rule, pinned below). No last-entry
// time is published, so no entry programme is emitted — never invent
// a ticket-sales cutoff. Admission is the park day ticket/wristband
// only (no swim-only ticket); that stays in the seed notes/admission.
import { load } from "cheerio";
import { dateIn, hoursEntry, mainLines, normalized } from "./finnish-pool-hours-shared.mjs";

const reviewedFrom = "2026-12-12";

const parks = {
  "fi-puuhamaan-vesipuisto": {
    url: "https://www.puuhamaa.fi/en/prices-and-opening-hours/opening-hours/",
    extraUrl: "https://www.puuhamaa.fi/wp-json/vis/v1/opening-hours/?lang=en",
    title: "Opening hours - Puuhamaa",
    label: "Vesipuisto",
    chrome: ["Opening hours", "Puuhamaa", "Prices and opening hours"],
    through: "2027-08-15",
    // Exact main-content lines that carry the season. Each must occur
    // exactly once; any other line mentioning a year or open/closed
    // state is a competing notice and throws.
    lines: [
      "See Puuhamaa’s opening hours from the calendar above",
      "Open: 10:00-19:00",
      "Open: 10:00-17:00",
      "Closed",
      "Changes to opening hours possible without prior notice. Always check the opening hours before visiting. Attractions and water park closes 15 minutes before the park’s closing time.",
      "Puuhamaa summer season 2027 opening hours",
      "12.-18.6.2027 at 10-17.",
      "19.6.-8.8.2027 and 14.-15.8.2027 at 10-19.",
    ],
    // [validFrom, validTo, swimStart, swimEnd] — park 10-17 / 10-19
    // minus the pinned 15-minute water-park rule. 9.-13.8.2027 is the
    // published closed gap between the two 10-19 blocks.
    blocks: [
      ["2027-06-12", "2027-06-18", 600, 1005],
      ["2027-06-19", "2027-08-08", 600, 1125],
      ["2027-08-14", "2027-08-15", 600, 1125],
    ],
    notes: [
      "Kesäkausi 2027: 12.–18.6. klo 10–17, 19.6.–8.8. ja 14.–15.8. klo 10–19; 9.–13.8. suljettu. Vesipuisto suljetaan 15 minuuttia ennen puiston sulkemista.",
      "Sisäänpääsy vain puiston päivälipulla; erillistä uintilippua ei ole. Viimeistä sisäänpääsyaikaa ei ole julkaistu.",
    ],
  },
  "fi-visulahden-vesipuisto": {
    url: "https://www.visulahti.fi/en/attractions-en/opening-hours/",
    extraUrl: "https://www.visulahti.fi/wp-json/vis/v1/opening-hours/?lang=en",
    title: "Opening Hours - Visulahti",
    label: "Dinosauria-vesipuisto",
    chrome: ["Opening Hours", "Visulahti", "Attractions",
      // HyperDino/Wax Museum follow park hours (twice on the page);
      // they are not the water park and carry no dates/times.
      "Open according to the park’s opening hours"],
    through: "2027-08-07",
    lines: [
      "Open: 11:00-19:00",
      "Open: 11:00-17:00",
      "Closed",
      "Adventure and waterpark Dinosauria",
      "Open every day from June 7 to August 7, 2027",
      "In June 11 a.m. -17 p.m.",
      "In July 11 a.m. -19 p.m.",
      "In August 11 a.m. -17 p.m.",
      "Open on autumn-, winter-, and spring season for groups on pre reservation. Inquiries from here.",
      "The water slides and outdoor pools, kiosks, and grill close 15 minutes before the park closing time.",
      "Customers should leave the water park latest at the time of closing.",
      "Opening hours are subject to change without prior notice.",
    ],
    // Park 11-17 in June/August, 11-19 in July, daily 7.6.-7.8.2027;
    // swim ends 15 minutes before park closing (pinned rule above).
    blocks: [
      ["2027-06-07", "2027-06-30", 660, 1005],
      ["2027-07-01", "2027-07-31", 660, 1125],
      ["2027-08-01", "2027-08-07", 660, 1005],
    ],
    notes: [
      "Kesäkausi 2027: 7.6.–7.8. päivittäin, kesäkuussa klo 11–17, heinäkuussa klo 11–19, elokuussa klo 11–17. Altaat ja liukumäet suljetaan 15 minuuttia ennen puiston sulkemista.",
      "Sisäänpääsy vain puiston rannekkeella; erillistä uintilippua ei ole. Viimeistä sisäänpääsyaikaa ei ole julkaistu.",
    ],
  },
};

const fail = (id, what) => { throw new Error(`Puuharyhmä seasonal timetable changed (${id}): ${what}`); };

// Calendar color family: the title alone is unreliable (Visulahti's
// post-season 8.8.-31.12.2027 range is titled "Opened" but coloured
// closed-red #b72816; Puuhamaa has 2026 "Opened" ranges in closed-red
// too). Open days are yellow/green (R-G <= 35 in both calendars),
// closed days are red (R-G >= 100). Anything in between, or a
// non-hex color, is unknown and throws rather than guessing.
function colorFamily(color, id) {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(color ?? "");
  if (!match) fail(id, `calendar color ${color}`);
  const [r, g] = [parseInt(match[1], 16), parseInt(match[2], 16)];
  if (r - g >= 60) return "closed";
  if (r - g <= 40) return "open";
  fail(id, `calendar color ${color} is neither open-yellow/green nor closed-red`);
}

// REST calendar dates are DD/MM/YYYY. Returns ISO or throws.
function restDate(value, id) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/u.exec(value ?? "");
  if (!match) fail(id, `calendar date ${value}`);
  const [, d, m, y] = match;
  const iso = `${y}-${m}-${d}`;
  const round = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(round.getTime()) || round.toISOString().slice(0, 10) !== iso) {
    fail(id, `calendar date ${value}`);
  }
  return iso;
}

const shiftDay = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000)
  .toISOString().slice(0, 10);
const nextDay = iso => shiftDay(iso, 1);
const prevDay = iso => shiftDay(iso, -1);

export function puuharyhmaPoolUrl(id) { return parks[id]?.url; }
export function puuharyhmaExtraUrl(id) { return parks[id]?.extraUrl; }

export function parsePuuharyhmaPool(html, source, id, extraJson) {
  const park = parks[id];
  if (!park) fail(id, "not a Puuharyhmä seasonal park");
  const today = dateIn(source);
  if (today < reviewedFrom || today > park.through) {
    fail(id, `edition ${reviewedFrom}..${park.through}, checked ${today} — re-review the next season`);
  }
  if (source?.url !== park.url) fail(id, "source URL");

  // Page identity: Aspro opening-hours template, canonical, title, one h1.
  const $ = load(html ?? "");
  $("[hidden],[aria-hidden=true i],template,script,style").remove();
  const canonical = $('link[rel="canonical"]');
  if (canonical.length !== 1 || canonical.attr("href") !== park.url) fail(id, "canonical");
  if (normalized($("title").text()) !== park.title) fail(id, "title");
  if ($("h1").length !== 1 || !/opening hours/iu.test(normalized($("h1").text()))) fail(id, "h1");
  if (!($("body").attr("class") ?? "").includes("page-template-page-opening-hours")) fail(id, "template");
  if ($(".calendar-container #calendar-days").length !== 1) fail(id, "calendar container");

  // Season lines: each pinned line exactly once, and no other
  // main-content line may mention a year or an open/closed state
  // (a new notice, a changed season, or a closure announcement all
  // fail closed instead of silently coexisting with pinned hours).
  const lines = mainLines(html);
  for (const wanted of park.lines) {
    if (lines.filter(line => line === wanted).length !== 1) fail(id, `line: ${wanted}`);
  }
  const pinned = new Set(park.lines);
  for (const line of lines) {
    if (pinned.has(line)) continue;
    if (/\b20\d{2}\b|\bopen\b|\bclosed\b|\bopening hours\b/iu.test(line)) {
      // Breadcrumbs repeat the page name; they carry no dates/times.
      if (park.chrome.includes(line)) continue;
      fail(id, `competing line: ${line}`);
    }
  }

  // REST calendar: shape-check every entry, then require the 2027
  // "Opened" ranges to be exactly the pinned blocks (same dates;
  // clock times come from the pinned page text, never from color).
  let calendar;
  try { calendar = JSON.parse(extraJson ?? ""); } catch { fail(id, "calendar JSON"); }
  if (!Array.isArray(calendar) || !calendar.length) fail(id, "calendar shape");
  const opened2027 = [];
  const closedRanges = [];
  for (const entry of calendar) {
    if (!entry || typeof entry !== "object") fail(id, "calendar entry");
    if (!["Opened", "Closed", "Suljettu"].includes(entry.title)) fail(id, `calendar title ${entry.title}`);
    const start = restDate(entry.start, id);
    const end = restDate(entry.end, id);
    if (start > end) fail(id, `calendar range ${entry.start}..${entry.end}`);
    const family = colorFamily(entry.color, id);
    // A range the operator calls closed must look closed; an "Opened"
    // range in closed-red is the known post-season encoding, counted
    // as closed below, never as open.
    if (entry.title !== "Opened" && family !== "closed") fail(id, `calendar closed range coloured ${entry.color}`);
    if (family === "open" && start.startsWith("2027-")) opened2027.push([start, end]);
    if (family === "closed") closedRanges.push([start, end]);
  }
  const expected = park.blocks.map(([from, to]) => [from, to]);
  if (JSON.stringify(opened2027) !== JSON.stringify(expected)) {
    fail(id, `2027 opened ranges ${JSON.stringify(opened2027)}`);
  }
  // No closed range may overlap a pinned open block, and every gap
  // day between blocks (Puuhamaa 9.-13.8.2027) must be closed-coloured
  // in the calendar — the gap is published closed, not unknown.
  for (const [from, to] of expected) {
    if (closedRanges.some(([s, e]) => s <= to && from <= e)) fail(id, `closed range overlaps ${from}..${to}`);
  }
  for (let i = 1; i < expected.length; i++) {
    const gapFrom = nextDay(expected[i - 1][1]);
    const gapTo = prevDay(expected[i][0]);
    if (gapFrom <= gapTo && !closedRanges.some(([s, e]) => s <= gapFrom && gapTo <= e)) {
      fail(id, `gap ${gapFrom}..${gapTo} not closed in calendar`);
    }
  }

  return {
    hours: park.blocks.map(([from, to, start, end]) => ({
      ...hoursEntry(park.label, "swim",
        Array.from({ length: 7 }, () => [{ start, end }]), from, to, source),
      facilityOnly: true,
      notes: park.notes,
    })),
    exceptions: [],
  };
}

// Registry entries (spread into finnishPools); both parks are seeded.
export const puuharyhmaPools = Object.keys(parks).map(id => ({
  id, url: parks[id].url, extraUrl: parks[id].extraUrl, parse: parsePuuharyhmaPool,
}));
