import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import { reviewedCatalogueEnglish } from "../src/catalogue-phrases.ts";

const venue = venues.find(item => item.id === "arvika-simhall");
const pdf = (week, version, id = "18.file") => `/download/${id}/${Date.parse(version)}/Badschema%20v.${week}.pdf`;
const link = (week, url) => `<a href="${url}">Öppettider vecka ${week}<span class="env-assistive-text"> pdf, öppnas i nytt fönster.</span></a>`;
const regular = `<div class="sv-text-portlet-content">
  <h2>Ordinarie öppettider</h2>
  <p>Måndag, onsdag, fredag: kl 8.00-19.00<br>Tisdag och torsdag: kl. 6.15-19.00<br>Lördag: kl 11.00-15.00<br>Söndag: kl 12.00-16.00</p>
  <p>Simhallen har stängt julafton, juldagen, nyårsafton, nyårsdagen samt vecka 25 -27.</p>
  <p>Simhallen har öppet kl 11.00-15.00 annandag jul, trettondag jul, annandag påsk och alla helgonsdag.</p>
  <p>De dagar det är morgonsim kommer 25-metersbanorna och kombibassängen öppna tidigare. Receptionen är obemannad. Det behövs ett månads-, halvårs-, eller helårskort. Receptionen är bemannad från kl 8.00.</p>
</div>`;
const combo = links => `<div class="sv-text-portlet-content">
  <h2>Öppettider</h2>
  <p>De tider som anges är kombibassängen öppen för allmänheten. Tiderna varierar från vecka till vecka.</p>
  <ul>${links.map(item => "<li>" + item + "</li>").join("")}</ul>
</div>`;
const parse = (today, ...blocks) => parseRegistered(venue, "<main>" + regular + blocks.join("") + "</main>",
  undefined, today, today + "T12:00:00Z").sections[0];

test("Arvika links only current, scoped kombibassängen PDFs and retains its existing swim hours", () => {
  const week49 = pdf(49, "2026-11-27T07:43:08.485Z", "18.46261841a217c528b91d8a");
  const week50 = pdf(50, "2026-12-01T11:32:35.081Z", "18.7f0f4b0b1a217fa3abcfb47");
  const schedules = combo([link(49, week49), link(50, week50),
    link(50, pdf(50, "2026-11-30", "18.previous-version")),
    link(49, pdf(49, "2025-11-28")),
    link(50, "https://example.com" + pdf(50, "2026-12-03")),
    link(50, pdf(51, "2026-12-03"))]);
  const unrelated = '<div class="sv-text-portlet-content">' + link(51, pdf(51, "2026-12-03")) + "</div>";
  const section = parse("2026-12-03", unrelated, schedules, schedules);
  const fallback = new URL(venue.schedule, venue.url).href;
  assert.deepEqual(section.schedules.map(({ url, from, to }) => [url, from, to]), [
    [new URL(week49, venue.url).href, "2026-11-30", "2026-12-06"],
    [new URL(week50, venue.url).href, "2026-12-07", "2026-12-13"],
    [fallback, undefined, undefined],
  ]);
  assert.equal(reviewedCatalogueEnglish(section.schedules[0].title), "Combination pool · week 49 (PDF)");
  assert.equal(section.hours.length, 1);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-03"), [
    { start: 375, end: 480, restricted: true, note: "Morgonsim med giltigt periodkort" },
    { start: 480, end: 1140 },
  ]);
  assert.deepEqual(parse("2026-12-07", schedules).schedules.map(({ url }) => url), [new URL(week50, venue.url).href, fallback]);
  assert.deepEqual(parse("2026-12-14", schedules).schedules.map(({ url }) => url), [fallback]);
});

test("Arvika resolves PDF editions across the ISO week-year boundary", () => {
  const schedules = combo([link(1, pdf(1, "2026-12-30")), link(53, pdf(53, "2026-12-28")),
    link(1, pdf(1, "2025-12-24")), link(53, pdf(53, "2025-12-30"))]);
  assert.deepEqual(parse("2027-01-03", schedules).schedules.map(({ from, to }) => [from, to]), [
    ["2026-12-28", "2027-01-03"], ["2027-01-04", "2027-01-10"], [undefined, undefined],
  ]);
  assert.deepEqual(parse("2027-01-04", schedules).schedules.map(({ from }) => from), ["2027-01-04", undefined]);
});
