import assert from "node:assert/strict";
import test from "node:test";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { parsePuuharyhmaPool, puuharyhmaPools } from "../scripts/puuharyhma-seasonal-pool-hours.mjs";

// Minimal Aspro opening-hours page: identity chrome + the exact
// season lines the parser pins (operator pages, checked 2026-12-12).
const page = (title, url, crumbs, lines) => `<!doctype html><html><head>
<title>${title}</title><link rel="canonical" href="${url}"></head>
<body class="wp-singular page-template-page-opening-hours"><main>
<h1>${title.split(" - ")[0]}</h1>
<ul>${crumbs.map(c => `<li>${c}</li>`).join("")}</ul>
<div class="calendar-container"><div class="days" id="calendar-days"></div></div>
${lines.map(line => `<p>${line}</p>`).join("\n")}
</main></body></html>`;

const puuhamaaHtml = page("Opening hours - Puuhamaa",
  "https://www.puuhamaa.fi/en/prices-and-opening-hours/opening-hours/",
  ["Puuhamaa", "Prices and opening hours", "Opening hours"], [
    "See Puuhamaa’s opening hours from the calendar above",
    "Open: 10:00-19:00", "Open: 10:00-17:00", "Closed",
    "Changes to opening hours possible without prior notice. Always check the opening hours before visiting. Attractions and water park closes 15 minutes before the park’s closing time.",
    "Puuhamaa summer season 2027 opening hours",
    "12.-18.6.2027 at 10-17.",
    "19.6.-8.8.2027 and 14.-15.8.2027 at 10-19.",
  ]);
const puuhamaaCal = JSON.stringify([
  { title: "Closed", start: "01/01/2027", end: "11/06/2027", color: "#dd0000" },
  { title: "Opened", start: "12/06/2027", end: "18/06/2027", color: "#f3d03b" },
  { title: "Opened", start: "19/06/2027", end: "08/08/2027", color: "#78aa4f" },
  { title: "Closed", start: "09/08/2027", end: "13/08/2027", color: "#dd0000" },
  { title: "Opened", start: "14/08/2027", end: "15/08/2027", color: "#78aa4f" },
  { title: "Closed", start: "16/08/2027", end: "31/08/2027", color: "#dd0000" },
]);

const visulahtiHtml = page("Opening Hours - Visulahti",
  "https://www.visulahti.fi/en/attractions-en/opening-hours/",
  ["Visulahti", "Attractions", "Opening Hours"], [
    "Open: 11:00-19:00", "Open: 11:00-17:00", "Closed",
    "Adventure and waterpark Dinosauria",
    "Open every day from June 7 to August 7, 2027",
    "In June 11 a.m. -17 p.m.", "In July 11 a.m. -19 p.m.", "In August 11 a.m. -17 p.m.",
    "Open according to the park’s opening hours",
    "Open according to the park’s opening hours",
    "Open on autumn-, winter-, and spring season for groups on pre reservation. Inquiries from here.",
    "The water slides and outdoor pools, kiosks, and grill close 15 minutes before the park closing time.",
    "Customers should leave the water park latest at the time of closing.",
    "Opening hours are subject to change without prior notice.",
  ]);
// Post-season range is titled "Opened" but coloured closed-red on the
// real calendar — it must never count as open.
const visulahtiCal = JSON.stringify([
  { title: "Opened", start: "09/08/2026", end: "06/06/2027", color: "#c6342b" },
  { title: "Opened", start: "07/06/2027", end: "30/06/2027", color: "#f4d211" },
  { title: "Opened", start: "01/07/2027", end: "31/07/2027", color: "#2b723c" },
  { title: "Opened", start: "01/08/2027", end: "07/08/2027", color: "#f4d20e" },
  { title: "Opened", start: "08/08/2027", end: "31/12/2027", color: "#b72816" },
]);

const [puuhamaa, visulahti] = puuharyhmaPools;
const at = (entry, iso) => ({ url: entry.url, checkedAt: iso });
const blocks = out => out.hours.map(h => [h.validFrom, h.validTo, h.week[0][0].start, h.week[0][0].end]);

test("Puuharyhmä parks wired once each with REST extraUrl", () => {
  for (const entry of puuharyhmaPools) {
    assert.equal(finnishPools.filter(e => e.id === entry.id).length, 1);
    assert.match(entry.extraUrl, /\/wp-json\/vis\/v1\/opening-hours\/\?lang=en$/u);
  }
});

test("Puuhamaa 2027 season: future-dated swim blocks, 15-min rule, closed gap", () => {
  const out = puuhamaa.parse(puuhamaaHtml, at(puuhamaa, "2026-12-12T01:30:00.000Z"), puuhamaa.id, puuhamaaCal);
  assert.deepEqual(blocks(out), [
    ["2027-06-12", "2027-06-18", 600, 1005],
    ["2027-06-19", "2027-08-08", 600, 1125],
    ["2027-08-14", "2027-08-15", 600, 1125],
  ]);
  assert.deepEqual(out.exceptions, []);
  assert.ok(out.hours.every(h => h.kind === "swim" && h.facilityOnly && h.week.length === 7));
});

test("Visulahti 2027 season: June/July/August blocks, red post-season not open", () => {
  const out = visulahti.parse(visulahtiHtml, at(visulahti, "2026-12-12T01:30:00.000Z"), visulahti.id, visulahtiCal);
  assert.deepEqual(blocks(out), [
    ["2027-06-07", "2027-06-30", 660, 1005],
    ["2027-07-01", "2027-07-31", 660, 1125],
    ["2027-08-01", "2027-08-07", 660, 1005],
  ]);
});

test("season change, calendar drift and edition end all fail closed", () => {
  const dec = at(puuhamaa, "2026-12-12T01:30:00.000Z");
  // Next season published in text, or a competing closure notice.
  assert.throws(() => puuhamaa.parse(puuhamaaHtml.replaceAll("2027", "2028"), dec, puuhamaa.id, puuhamaaCal));
  assert.throws(() => puuhamaa.parse(
    puuhamaaHtml.replace("</main>", "<p>Closed on 1.7.2027 due to maintenance</p></main>"),
    dec, puuhamaa.id, puuhamaaCal), /competing/u);
  // Calendar extends the season, drops the closed gap, or recolours.
  const cal = JSON.parse(puuhamaaCal);
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, dec, puuhamaa.id,
    JSON.stringify(cal.map(e => e.start === "14/08/2027" ? { ...e, end: "16/08/2027" } : e))));
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, dec, puuhamaa.id,
    JSON.stringify(cal.filter(e => e.start !== "09/08/2027"))), /gap/u);
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, dec, puuhamaa.id,
    JSON.stringify(cal.map(e => e.start === "12/06/2027" ? { ...e, color: "#b07840" } : e))), /neither/u);
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, dec, puuhamaa.id, ""));
  // Edition: before review and after each season end throw; in-season parses.
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, at(puuhamaa, "2026-12-11T08:00:00.000Z"), puuhamaa.id, puuhamaaCal), /edition/u);
  assert.throws(() => puuhamaa.parse(puuhamaaHtml, at(puuhamaa, "2027-08-16T08:00:00.000Z"), puuhamaa.id, puuhamaaCal), /edition/u);
  assert.throws(() => visulahti.parse(visulahtiHtml, at(visulahti, "2027-08-08T08:00:00.000Z"), visulahti.id, visulahtiCal), /edition/u);
  puuhamaa.parse(puuhamaaHtml, at(puuhamaa, "2027-07-15T08:00:00.000Z"), puuhamaa.id, puuhamaaCal);
  assert.throws(() => parsePuuharyhmaPool(puuhamaaHtml, dec, "fi-vesipuisto-serena", puuhamaaCal));
});
