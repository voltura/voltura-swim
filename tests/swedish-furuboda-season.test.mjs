import test from "node:test";
import assert from "node:assert/strict";
import { parseRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const venue = venues.find(item => item.id === "furuboda-simhall");
const page = `<head><link rel="canonical" href="${venue.url}"></head><main><h1>Simhall</h1>
<h4>Öppettider – allmänbad</h4>
<div><strong>Våra rehab-bad och allmänbad har stängt för säsongen.</strong></div>
<div><strong>Rehab-badet måndagar öppnar åter igen 11/1-2027</strong></div>
<div><strong>Rehab-badet onsdagar öppnar åter igen 13/1-2027</strong></div>
<div><strong>Allmänbadet på torsdagar och fredagar öppnar åter igen 14/1-2027</strong></div>
<h4>Entrépriser</h4><p>Vuxen: 80 kr</p></main>`;

const parse = (html, date) => parseRegistered(venue, html, html, date, date + "T12:00:00Z").sections[0];

test("Furuboda separates the dated public closure from earlier rehab reopening", () => {
  const section = parse(page, "2026-12-16");
  assert.deepEqual(section.hours, []);
  assert.deepEqual(section.closure, {
    from: "2026-12-16", to: "2027-01-13",
    text: "Allmänbadet är stängt för säsongen. Öppnar igen 2027-01-14.",
    url: venue.url,
  });
  assert.deepEqual(section.sources.hours, { url: venue.url, checkedAt: "2026-12-16T12:00:00Z" });
});

test("Furuboda neither invents January hours nor accepts an ambiguous or sibling notice", () => {
  assert.throws(() => parse(page, "2027-01-14"), /Missing current Furuboda/u);
  assert.throws(() => parse(page.replace("/simhall/", "/gym/"), "2026-12-16"), /Missing current Furuboda/u);
  assert.throws(() => parse(page.replace("14/1-2027", "11/1-2027"), "2026-12-16"), /Missing current Furuboda/u);
  const notice = "<div>Allmänbadet på torsdagar och fredagar öppnar åter igen 21/1-2027</div>";
  assert.throws(() => parse(page.replace("<h4>Entrépriser", notice + "<h4>Entrépriser"), "2026-12-16"),
    /Missing current Furuboda/u);
});
