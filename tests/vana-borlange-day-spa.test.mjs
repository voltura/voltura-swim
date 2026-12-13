import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { registerHooks } from "node:module";

registerHooks({ resolve(specifier, context, next) {
  try { return next(specifier, context); } catch (error) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/iu.test(specifier)) return next(specifier + ".ts", context);
    throw error;
  }
} });
const { borlangeDaySpa } = await import("../scripts/vana-borlange-day-spa.mjs");
const id = "vana-spa-borlange";
const url = "https://www.elite.se/vana-spa/borlange/vana-spa-borlange/";
const fixture = `<link rel="canonical" href="${url}"><main><h1>Vana Spa i Borlänge</h1>
  <button id="button-78268-top-cta">Boka dagsspa</button><section id="spaSectionFour">
  <div class="accordion-block__text"><h5>Spatider med 18-årsgräns</h5>
  <p>Slottider: 06.30-09.00 och 19.30-22.00</p><h5>Spatider för både barn &amp; vuxna</h5>
  <p>Måndag-söndag: 09.00-19.30<br>Slottider: 09.00-11.30, 12.00-14.30, 14.30-16.30 och 17.00-19.30</p>
  <h5>Öppettider gym</h5><p>Måndag-söndag: 05.00-23.00</p></div></section></main>`;
const group = { label: "Spa", week: Array.from({ length: 7 }, () => [{ start: 390, end: 1320 }]) };
const parse = (html, venue = { id, reservationOnly: true }) => borlangeDaySpa(load(html), venue, { url }, group);

test("Borlänge advertises six bookable spa sessions independently of gym and walk-up hours", () => {
  const parsed = parse(fixture);
  assert(parsed.weeklyBookingSlots && parsed.facilityOnly);
  assert.equal(parsed.week.length, 7);
  const expected = [[390, 540], [540, 690], [720, 870], [870, 990], [1020, 1170], [1170, 1320]];
  for (const day of parsed.week) {
    assert.deepEqual(day.map(slot => [slot.start, slot.end]), expected);
    assert(day.every(slot => slot.restricted && slot.publicBookable));
  }
  assert.equal(parse(fixture, { id: "vana-spa-karlstad" }), undefined);
  const changed = parse(fixture.replace("17.00-19.30", "17.10-19.30"));
  assert.equal(changed.week[0][4].start, 1030);
});

test("Borlänge rejects missing, ambiguous or out-of-scope slot evidence", () => {
  for (const [before, after] of [
    ["Boka dagsspa", "Boka hotell"],
    [`href="${url}"`, 'href="https://www.elite.se/"'],
    ["14.30-16.30", "14.00-16.30"],
    ["17.00-19.30", "17.00-19.45"],
    ["Måndag-söndag:", "Lördag-söndag:"],
    [", 12.00-14.30", ""],
  ]) assert.throws(() => parse(fixture.replace(before, after)), /Borlänge/u);
});
