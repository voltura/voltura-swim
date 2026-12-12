import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { parseRegistered } from "../scripts/registered.mjs";
import { parseStorhognaSwim } from "../scripts/storhogna-public-passes.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

const stamp = "2026-12-12T16:05:28.992Z";
const today = "2026-12-12";
const nova = venues.find(v => v.id === "nova-park-water-lounge");
const anchor = '<a href="https://book.novapark.se/extras/5d25c8e2-cd31-46dd-8a86-defd2fdb4030?channelid=92a692a7-8acf-47b9-bead-38ba31cd3fb3">Boka After Work SPA</a>';
const page = (link, html) => '<link rel="canonical" href="' + link + '"><main>' + html + '</main>';
const opening = page(nova.hoursUrl, '<h1>Koppla avpå en After work</h1>' + anchor +
  '<div class="teknik-fakta"><div class="wp-block-column"><h3>Tillgång Spa</h3><p>Vardagar 16:30–21:00</p></div></div>' +
  '<div><h3>Tillgång hotell</h3><p>Helger 08:00–22:00</p></div>');
const supplemental = page(nova.hoursCalendarUrl, '<div class="teknik-fakta"><div class="wp-block-media-text__content"><p class="upper">After Work Spa</p>' + anchor + '</div></div>');
const novaAt = (main, second) => parseRegistered(nova, main, undefined, today, stamp, undefined, undefined, second).sections[0];

test("Nova Park certifies prebooked weekdays only, not borrowed hotel or weekend hours", () => {
  const section = novaAt(opening, supplemental);
  assert.equal(section.reservationOnly, true);
  assert.equal(section.sources.hours.url, nova.hoursUrl);
  const [booked] = section.hours;
  for (const day of booked.week.slice(0, 5)) {
    assert.deepEqual(day, [{ start: 990, end: 1260, restricted: true, publicBookable: true }]);
  }
  assert.deepEqual(booked.week.slice(5), [null, null]);
  assert.throws(() => novaAt(opening, supplemental.replace("Boka After Work SPA", "Boka konferens")), /Missing independent/u);
  assert.throws(() => novaAt(opening.replace("Vardagar", "Lördag"), supplemental), /Missing published/u);
  assert.throws(() => novaAt(opening.replace(nova.hoursUrl, nova.url), supplemental), /Unrecognized facility/u);
});

const sh = venues.find(v => v.id === "storhogna-pool");
const b = "https://book.storhogna.se/se/standalone-extras";
const stor = page(sh.url, '<h1>Spa &amp; Pool</h1><section class="post-slider__first"><a href="' + b +
  '">Förbokning för externa gäster</a></section><div class="media-and-text__content-container">' +
  '<div class="media-and-text__text"><h2>Ordinarie öppettider</h2><p>Pool &amp; Bastu</p>' +
  '<p>Alla dagar 10.00-20.00 (externa gäster)</p><p>Alla dagar 07.00-21.00 (boende gäster)</p>' +
  '<p>Tyst &amp; Lugnt vatten mellan 07.00-09.00 och 18.00-21.00</p>' +
  '<p>Priser &amp; badtider (ej boende gäster)</p><p>Tid Pris vuxen Pris barn 4-12 år</p>' +
  '<p>10.00-12.00 229 kr 179 kr<br>12.00-14.00 229 kr 179 kr<br>14.00-16.00 279 kr 229 kr<br>16.00-18.00 279 kr 229 kr<br>18.00-20.00 279 kr –</p>' +
  '</div><div class="media-and-text__buttons"><a href="' + b + '">Boka bad &amp; bastu (ej boende gäster)</a></div></div>');
const parseStor = html => parseStorhognaSwim(load(html), sh, { url: sh.url, checkedAt: stamp });

test("Storhogna certifies exactly five non-hotel passes and keeps the separate evening restriction", () => {
  const [group] = parseStor(stor).hours;
  for (const day of group.week) {
    assert.equal(day.length, 5);
    assert.equal(day[0].start, 600);
    assert.equal(day.at(-1).end, 1200);
    assert(day.every(slot => slot.publicBookable && slot.restricted));
    assert.match(day.at(-1).note, /åldersgräns/u);
  }
  assert.throws(() => parseStor(stor.replace("Förbokning för externa gäster", "Boka hotell")), /booking policy/u);
  assert.throws(() => parseStor(stor.replace("14.00-16.00 279 kr", "15.00-16.00 279 kr")), /Conflicting/u);
  assert.throws(() => parseStor(stor.replace("18.00-20.00 279 kr –", "18.00-20.00 279 kr 229 kr")), /Conflicting/u);
});
