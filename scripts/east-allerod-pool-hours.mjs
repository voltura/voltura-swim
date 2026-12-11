import { load } from "cheerio";

const eastId = "dk-east-kilbride-badet";
const eastUrl = "https://www.eastkilbride.dk/pris-og-aabent/%C3%A5bningstider/";
const allerodUrl = "https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller";
const schoolUrl = "https://alleroed.dk/borger/familier-boern-og-unge/dagtilbud-skole-og-uddannelse/skole-og-sfo/skoleferie-og-fravaer";
const from = "2026-12-10", to = "2027-01-31";
const normal = value => value.replace(/\s+/gu, " ").trim();
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const fail = label => { throw new Error(`${label} changed or could not be verified; re-review`); };
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
function checkSource(source, url) {
  if (source?.url !== url || !Number.isFinite(Date.parse(source.checkedAt))) fail("Greater Copenhagen source");
  const checked = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  if (checked < from || checked > to) fail("Greater Copenhagen timetable edition");
}
function page(html) {
  const $ = load(html);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  return $;
}
function find($, selector, text) {
  const found = $(selector).filter((_, e) => normal($(e).text()) === text);
  if (found.length !== 1) fail(text);
  return found;
}
const range = (start, end) => [{ start, end }];
const group = (source, label, kind, week, notes = []) => ({
  source, label, kind, week, validFrom: from, validTo: to, notes, ...(kind === "swim" && { facilityOnly: true }),
});
const dates = (begin, end) => Array.from({ length: Math.round((Date.parse(end) - Date.parse(begin)) / 86400000) + 1 },
  (_, i) => new Date(Date.parse(begin) + 86400000 * i).toISOString().slice(0, 10));
const dated = (h, date, intervals) => ({ kind: h.kind, label: h.label, from: date, to: date,
  ...(intervals === null ? { unconfirmed: true } : { intervals }) });
const eastPolicy = "Billetsalg og indgang lukker en time før lukketid, og vi kalder dig op fra bassinerne 30 minutter før lukketid. Mandag kalder vi dig dog først op 7.45.";
const eastHolidayClosed = "Juleferie 2026: Lukket den 24., 25., 26.,31. december og 1. januar 2027";
const eastHolidayOpen = "Åben 21.-23. december + 27.-30. december + 2.-3. januar 06:30-15:30";
const eastTimes = ["06:30 - 08:00", "06:30 - 18:00", "06:30 - 20:30", "06:30 - 20:30", "06:30 - 16:00", "09:00 - 16:00", "08:00 - 16:00"];
const minute = text => {
  const [h, m] = text.split(":").map(Number);
  return h * 60 + m;
};
export function parseEastKilbride(html, source, id) {
  checkSource(source, eastUrl);
  const $ = page(html);
  if (id !== eastId || $("title").length !== 1 || normal($("title").text()) !== "Åbningstider - East Kilbride Badet" ||
      $('meta[property="og:title"]').attr("content") !== "Åbningstider - East Kilbride Badet") fail("East Kilbride identity");
  find($, "main h1", "Åbningstider");
  const policy = find($, "main p", eastPolicy);
  const timetable = policy.next("div");
  const regular = find($, timetable.find(".spot.row > div > strong"), "Almindelige åbningstider - gælder ikke i ferier").closest(".spot.row");
  const changes = find($, timetable.find(".spot.row > div > strong"), "Planlagte ændringer af åbningstid").closest(".spot.row");
  if (changes.length !== 1 || regular.length !== 1 || !same(regular.children("div").toArray().map(e => normal($(e).text())).slice(2),
      days.map((d, i) => d + " " + eastTimes[i]))) fail("East Kilbride ordinary swimming block");
  const holiday = find($, changes.find("p"), eastHolidayClosed);
  if (!holiday.next("p").length || normal(holiday.next("p").text()) !== eastHolidayOpen) fail("East Kilbride dated Christmas swimming block");
  const posted = eastTimes.map(pair => pair.split(" - ").map(minute));
  const swim = group(source, "Offentlig svømning", "swim", posted.map(([start, stop], day) => range(start, day === 0 ? 465 : stop - 30)), [
    "På den almindelige mandag skal man op af vandet kl. 07.45; på øvrige dage 30 minutter før hallen lukker.",
    "Hallens juletider den 21. og 28. december er kl. 06.30–15.30. Tjek med hallen om mandagens særlige badetidsregel gælder i ferien.",
  ]);
  const entry = group(source, "Indgang og billetsalg", "entry", posted.map(([start, stop]) => range(start, stop - 60)));
  const closed = new Set(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
  const unknown = new Set(["2026-12-21", "2026-12-28"]);
  return { hours: [swim, entry], exceptions: dates("2026-12-21", "2027-01-03").flatMap(date => [
    dated(swim, date, closed.has(date) ? [] : unknown.has(date) ? null : range(390, 900)),
    dated(entry, date, closed.has(date) ? [] : unknown.has(date) ? null : range(390, 870)),
  ]) };
}
const allerodPools = {
  "dk-blovstroed-svoemmehal": { name: "Blovstrød", street: "Byagervej 12", rows: ["Onsdag kl. 19.00 - 22.00 i Blovstrød", "Søndag kl. 15.00 - 18.00 i Blovstrød"],
    times: { 2: [1140, 1320], 6: [900, 1080] } },
  "dk-engholm-svoemmehal": { name: "Engholm", street: "Rådhusvej 5", rows: ["Fredag kl. 18.00 - 21.00 i Engholm", "Lørdag kl. 15.00 - 18.00 i Engholm"],
    times: { 4: [1080, 1260], 5: [900, 1080] } },
};
function canonical(html, url) {
  const $ = page(html);
  if ($("link[rel=canonical]").length !== 1 || $("link[rel=canonical]").attr("href") !== url) fail("Allerød municipal identity");
  return $;
}
function allerodChristmas(html) {
  const $ = canonical(html, schoolUrl);
  find($, "h1", "Skoleferie og fravær");
  const edition = find($, "h3", "Ferieplan 2026-27");
  const table = $("table").filter((_, e) => normal($(e).find("caption").text()) === "Ferier og fridage i folkeskolerne 2026-27");
  const row = table.find("tr").toArray().map(e => $(e).children("th,td").toArray().map(c => normal($(c).text())))
    .filter(cells => cells[0] === "Juleferie");
  const container = edition.closest(".section");
  if (container.length !== 1 || table.length !== 1 || container.get(0) !== table.closest(".section").get(0) ||
      !table.next("p").length || normal(table.next("p").text()) !== "Alle dage inklusive" ||
      !same(row, [["Juleferie", "21.12.2026", "01.01.2027"]])) fail("Allerød 2026–27 municipal school Christmas dates");
  return dates("2026-12-21", "2027-01-01");
}
export function parseAllerod(html, source, id, school) {
  checkSource(source, allerodUrl);
  const config = allerodPools[id];
  if (!config) fail("Allerød pool ID");
  const $ = canonical(html, allerodUrl);
  find($, "h1", "Svømmehaller i Allerød Kommune");
  const block = find($, "h2.heading", config.name + " Svømmehal").next("div");
  const title = find($, block.find("h3"), "Åbningstider");
  const summary = find($, "h2.heading", "Offentlige åbningstider").next("div");
  const corroboration = find($, summary.find("h3"), config.name + " svømmehal");
  const rows = title => title.next("ul").find("li").toArray().map(e => normal($(e).text()));
  const paragraphs = block.find("p").toArray().map(e => normal($(e).text()));
  if (!same(rows(title), config.rows) || !same(rows(corroboration), config.rows) ||
      !paragraphs.some(text => text.includes(config.street) && text.includes("tilbyder offentlig svømning to gange om ugen.")) ||
      !paragraphs.some(text => text.startsWith("Svømmehallen er lukket på helligdage, i skoleferier og ved foreningsarrangementer."))) fail(config.name + " public timetable and school-break closure");
  const hours = group(source, "Offentlig svømning", "swim", Array.from({ length: 7 }, (_, i) =>
    config.times[i] ? range(...config.times[i]) : []), ["Tjek kommunens oplysninger før besøget: åbningstiderne kan ændre sig ved foreningsarrangementer."]);
  return { hours: [hours], exceptions: [
    ...allerodChristmas(school).map(date => dated(hours, date, [])),
    ...["2026-12-19", "2026-12-20", "2027-01-02", "2027-01-03"].map(date => dated(hours, date, null)),
  ], hoursSupplement: { url: schoolUrl, checkedAt: source.checkedAt } };
}
export const eastAllerodPools = [
  { id: eastId, url: eastUrl, parse: parseEastKilbride },
  ...Object.keys(allerodPools).map(id => ({
    id, url: allerodUrl, parse: parseAllerod, shareEvidence: true, extra: ({ sharedPage }) => sharedPage(schoolUrl),
  })),
];
