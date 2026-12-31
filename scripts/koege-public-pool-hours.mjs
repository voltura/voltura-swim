import { load } from "cheerio";

const base = "https://svoemmeland.dk";
const koeg = { id: "dk-koege-svoemmeland", url: base + "/aabningstider", extra: base + "/julen2026" };
const herf = { id: "dk-herfoelge-svoemmehal", url: base + "/herfoelge-svoemmehal.16879.aspx", extra: "https://www.ksk.dk/page/offentligt-aaben" };
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const format = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const tidy = text => text.replace(/\s+/gu, " ").trim();
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fail = part => { throw new Error(`Køge swim evidence changed: ${part}`); };
const dayMs = 86400000;
const dates = (first, last) => {
  const count = (Date.parse(last) - Date.parse(first)) / dayMs + 1;
  if (!Number.isInteger(count) || count < 1 || count > 110) fail("date range");
  return Array.from({ length: count }, (_, n) => new Date(Date.parse(first) + dayMs * n).toISOString().slice(0, 10));
};
const iso = value => {
  const found = /^(\d{2})\.(\d{2})\.(\d{4})$/u.exec(value);
  if (!found) fail("calendar date");
  const date = `${found[3]}-${found[2]}-${found[1]}`;
  if (!Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) fail("calendar date");
  return date;
};
function sourceDay(source, venue, id) {
  if (source?.url !== venue.url || !Number.isFinite(Date.parse(source.checkedAt)) || id !== venue.id) fail("source identity");
  const date = format.format(new Date(source.checkedAt));
  if (date < "2026-12-11" || date > (venue === herf ? "2027-06-24" : "2027-01-17")) fail("edition");
  return date;
}
function page(html, url, title) {
  const $ = load(html);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  if (url && ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url)) fail("canonical");
  if (title && tidy($("title").text()) !== title) fail("operator title");
  return $;
}
function one(nodes, tag) {
  if (nodes.length !== 1) fail(tag);
  return nodes;
}
const matches = ($, nodes, expected) => nodes.filter((_, n) => tidy($(n).text()) === expected);
const policy = "Opkald af bassiner sker på den angivne lukketid og billetsalg slutter 45 min. før den angivne lukketid.";
function verifyPolicy($, container) {
  const allowed = [policy + "Online billetsalg i ferietiden eller weekends her>>>Info om gratis parkering her>>>",
    policy + "Info om gratis parkering her>>>"];
  return one(container.find("p").filter((_, node) => allowed.includes(tidy($(node).text()))), "ticket and water-out rule");
}

const timed = /\b(?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag|uge\s+\d+|kl\.\s*\d|\d{1,2}[./-]\d{1,2}|\d{1,2}\.\s*(?:december|januar)|i dag|i morgen)\b/iu;
const operative = /lukket|lukker|lukning|åben|åbent|åbne|åbner|åbningstid|svømmetid|billetsalg|aflys|genåbn|ændr/iu;
const urgent = /midlertidig\w*\s+(?:lukket|lukning)|(?:hallen|svømmeland|svømmehallen|bassinet|bassinerne)\s+(?:(?:er|holder|forbliver)\s+)?(?:ferie)?lukket|ændrede?\s+(?:åbnings|svømme)tider|(?:svømning|offentlig badning)\s+(?:er\s+)?aflyst|(?:ingen|ikke)\s+offentlig\s+(?:svømning|badning|adgang)/iu;
const nodes = "article, aside, section, div, p, li, dd, dt, td, caption, h1, h2, h3, h4, h5, h6";
function noNotice($, container, scoped, allow = []) {
  for (const element of container.add(container.find(nodes)).toArray()) {
    const node = $(element);
    if (scoped.some(parent => parent === element || node.parents().toArray().includes(parent))) continue;
    const snippets = node.contents().filter((_, n) => n.type === "text" ||
      (n.type === "tag" && !$(n).is(nodes) && !$(n).find(nodes).length));
    const text = tidy(snippets.text());
    if (!text || allow.includes(text)) continue;
    const heading = node.prev("h2, h3, h4, h5, h6, .BlueHeading");
    const predecessor = heading.length ? tidy(heading.text()) : "";
    if (urgent.test(text) || ((timed.test(text) || timed.test(predecessor)) && operative.test(text))) fail("competing operational notice");
  }
}

function timeSlot(value) {
  if (/^Lukket$/iu.test(value)) return [];
  const found = /^(\d{2})[.:](\d{2})\s*[-–]\s*(\d{2})[.:](\d{2})$/u.exec(value);
  if (!found) fail("published time");
  const [sh, sm, eh, em] = found.slice(1).map(Number);
  const start = sh * 60 + sm, end = eh * 60 + em;
  if (sh > 23 || eh > 23 || sm > 59 || em > 59 || start >= end) fail("published interval");
  return [{ start, end }];
}
const named = (source, kind, label, from, until, week, notes) => ({
  source, kind, label, validFrom: from, validTo: until, week, notes, ...(kind === "swim" && { facilityOnly: true }),
});
const exception = (group, date, intervals) => ({ kind: group.kind, label: group.label, from: date, to: date, intervals });
const holidayDates = dates("2026-12-19", "2027-01-03");

function koegeHoliday(html) {
  const $ = page(html, koeg.extra);
  const root = one($("#main"), "holiday main");
  one(matches($, root.find(".BlueHeading"), "Åbningstider før og efter Jul og Nytår"), "holiday identity");
  const table = one(root.find("table"), "holiday timetable");
  const ticketRule = verifyPolicy($, root);
  const rows = table.find("tr").toArray();
  if (rows.length !== holidayDates.length) fail("holiday row count");
  const result = new Map(holidayDates.map((date, index) => {
    const cells = $(rows[index]).children("td").map((_, td) => tidy($(td).text())).get();
    const day = days[(new Date(date).getUTCDay() + 6) % 7];
    const label = Number(date.slice(-2)) + (date.startsWith("2026") ? ". december" : ". januar");
    const special = { "2026-12-24": "Juleaftensdag", "2026-12-25": "Juledag", "2026-12-26": "2. Juledag",
      "2026-12-31": "Nytårsaftensdag", "2027-01-01": "Nytårsdag" };
    if (cells[0] !== (special[date] ?? day) || cells[1] !== label || (cells.length !== 3 && !(index === 0 && cells.length === 4 && !cells[3]))) fail("holiday date row");
    return [date, timeSlot(cells[2])];
  }));
  noNotice($, root, [table.get(0), ticketRule.get(0)]);
  return result;
}

export function parseKoege(html, source, id, christmas) {
  const today = sourceDay(source, koeg, id);
  const $ = page(html, koeg.url);
  const root = one($("#main"), "calendar main");
  one(matches($, root.find(".BlueHeading"), "Generel åbningstid"), "calendar identity");
  const swimSlider = one(matches($, root.find("h3"), "Svømmeland").parent(".eee-opening-hours-slider"), "swim slider");
  const gymSlider = one(matches($, root.find("h3"), "Motionscenter").parent(".eee-opening-hours-slider"), "gym slider");
  const ticketRule = verifyPolicy($, root);
  if (ticketRule.closest(".eee-grid").get(0) !== swimSlider.closest(".eee-grid").get(0)) fail("ticket/water-out scope");
  noNotice($, root, [ticketRule.get(0), gymSlider.get(0), ...swimSlider.find(".eee-opening-hours-slider__current-week, .eee-opening-hours-slider__content").toArray()]);
  const rows = new Map(), frames = swimSlider.find(".eee-opening-hours-slider__frame").toArray();
  if (frames.length < 2 || frames.length > 14) fail("calendar frame count");
  let previous, ordinaryWeek;
  for (const frame of frames) {
    const f = $(frame);
    const limits = tidy(one(f.children(".eee-opening-hours-slider__current-week"), "dated frame").text()).split(" - ").map(iso);
    if (limits.length !== 2 || new Date(limits[0]).getUTCDay() !== 1) fail("calendar week");
    const aligned = dates(...limits);
    const cells = f.children(".eee-opening-hours-slider__content");
    if (aligned.length !== 7 || cells.length !== 7 || (previous && Date.parse(aligned[0]) - Date.parse(previous) !== dayMs)) fail("non-contiguous calendar");
    const week = aligned.map((date, i) => {
      const row = cells.eq(i);
      if (row.children().length !== 2 || tidy(one(row.children(".left"), "weekday").text()) !== days[i]) fail("weekday identity");
      return rows.set(date, timeSlot(tidy(one(row.children(".bold"), "time").text()))).get(date);
    });
    if (!ordinaryWeek && aligned[0] > "2027-01-03") ordinaryWeek = week;
    previous = aligned.at(-1);
  }
  if (!rows.has(today) || !ordinaryWeek) fail("current or post-holiday week");
  const holiday = koegeHoliday(christmas);
  for (const [date, slot] of holiday) if (rows.has(date) && !equal(rows.get(date), slot)) fail("calendar/holiday disagreement " + date);
  const first = rows.keys().next().value;
  const swim = named(source, "swim", "Offentlig svømning", first, previous, ordinaryWeek,
    ["Svømmehallens åbningstid. Se bassinplanen hos svømmehallen for særskilt brug af baner og bassiner.",
      "Billetsalg: 45 minutter før opkald fra bassinerne. Seneste adgang med en forudkøbt billet er ikke bekræftet."]);
  // The ticket-office cutoff is not a universal door cutoff. Keep this
  // group's arrival windows explicitly unknown so timed planning does not
  // treat a published water-end as an independently verified last entry.
  const entry = named(source, "entry", "Indgang", first, previous, Array(7).fill(null), []);
  // All days here were printed in the rolling calendar. Never extrapolate the
  // regular baseline past its last dated week.
  return { hours: [swim, entry], exceptions: [...rows].flatMap(([date, slot]) => [
    exception(swim, date, slot), ...(slot.length ? [] : [exception(entry, date, [])]),
  ]),
    hoursSupplement: { url: koeg.extra, checkedAt: source.checkedAt } };
}

const herfPublic = "Køge Kommune og Køge Svømmeklub tilbyder offentlig badning i Herfølge Svømmehal mandage kl. 13.45-15.15 og torsdage 13.45-15.15 med opkald kl. 15.15 og omklædning indtil 15.30 begge dage (Scheelsvej 2, 4681 Herfølge).";
function herfoelgeClub(html) {
  const $ = page(html, null, "Køge Svømmeklub");
  const root = one($(".container.minFullHeight"), "club programme");
  const heading = one(matches($, root.find("p"), "Offentlig svømning i Herfølge Svømmehal"), "club public heading");
  const regular = heading.nextAll().slice(0, 3);
  if (regular.filter("p").length !== 3 || !equal(regular.map((_, n) => tidy($(n).text())).get(),
    ["Mandage kl. 13.45-15.15 og", "Torsdage kl. 13.45-15.15", "(omklædning skal være forladt kl. 15.30)"])) fail("club public hours");
  const table = one(heading.closest("td").find("table.Table"), "club closure table");
  const rows = table.find("tr").toArray().map(n => $(n).children("td").map((_, cell) => tidy($(cell).text())).get());
  const old = [["Lukkedage 2026 ifølge skolernes ferieplan, alle dage inkl."],
    ["Vinterferie", "Uge 8 (16. februar – 22. februar)"], ["Påskeferie", "30. marts – 6. april"], ["Kr. Himmelfart", "14. maj"],
    ["2. Pinsedag", "25. maj"], ["Grundlovsdag", "5. Juni"], ["Sommerferie", "29 juni- 9. august"],
    ["Efterårsferie", "Uge 42 (12. oktober – 18. oktober)"], ["Juleferie", "d. 21. december 2026 til 4. januar 2027"]];
  const current = [["Lukkedage 2027 ifølge skolernes ferieplan, alle dage inkl."],
    ["Juleferie", "d. 21. december 2026 til d.10. januar 2027"],
    ["Vinterferie", "Uge 8 (22. februar – 28. februar)"], ["Påskeferie", "21. marts – 29. marts"],
    ["Kr. Himmelfart", "6. maj"], ["2. Pinsedag", "17. maj"],
    ["Sommerferie", "25 juni - Vides ikke endnu grundet renovering"],
    ["Efterårsferie", "Uge 42 (18. oktober – 24. oktober)"], ["Juleferie", "d. 21. december 2026 til 4. januar 2027"]];
  const isCurrent = equal(rows, current);
  if (!isCurrent && !equal(rows, old)) fail("club Christmas closure");
  noNotice($, root, [heading.get(0), ...regular.toArray(), table.get(0)]);
  return isCurrent;
}

export function parseHerfoelge(html, source, id, club) {
  const localDay = sourceDay(source, herf, id);
  const $ = page(html, herf.url);
  const root = one($("#main"), "Herfølge main");
  const heading = one(matches($, root.find(".BlueHeading"), "Herfølge Svømmehal"), "Herfølge identity");
  const block = one(heading.next(".Seeems-Text"), "public description");
  const statement = one(matches($, block.children("div"), herfPublic), "public swim and pool exit");
  one(block.find("a[href]").filter((_, link) => $(link).attr("href") === herf.extra), "linked municipal club");
  noNotice($, root, [statement.get(0)]);
  const current = herfoelgeClub(club);
  if (!current && localDay > "2027-01-17") fail("edition");
  const week = days.map((_, i) => i === 0 || i === 3 ? [{ start: 825, end: 915 }] : []);
  const swim = named(source, "swim", "Offentlig svømning", "2026-12-11", current ? "2027-06-24" : "2027-01-17", week,
    ["Opkald fra bassinet kl. 15.15; omklædningen skal forlades kl. 15.30. Seneste billetsalg er ikke oplyst."]);
  // The club lists two conflicting ends for this Christmas break (Jan 4
  // and Jan 10). Both establish closure through Jan 4, but neither proves
  // Jan 7 is available. The next renovation begins June 25 with no end date.
  const closed = [...dates("2026-12-21", "2027-01-04"), ...(current ? [
    ...dates("2027-02-22", "2027-02-28"), ...dates("2027-03-21", "2027-03-29"),
    "2027-05-06", "2027-05-17",
  ] : [])];
  const exceptions = closed.map(date => exception(swim, date, []));
  if (current) exceptions.push({ kind: swim.kind, label: swim.label, from: "2027-01-07", to: "2027-01-07", unconfirmed: true });
  return { hours: [swim], exceptions,
    hoursSupplement: { url: herf.extra, checkedAt: source.checkedAt } };
}
export const koegePools = [[koeg, parseKoege], [herf, parseHerfoelge]].map(([venue, parse]) => ({
  id: venue.id, url: venue.url, parse, extra: ({ sharedPage }) => sharedPage(venue.extra),
}));
