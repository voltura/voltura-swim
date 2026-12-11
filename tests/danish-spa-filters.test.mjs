import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { applyDanishSpaFilters, danishSpaFilterSource } from "../scripts/danish-spa-filters.mjs";

const dk = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const now = "2026-12-11T18:39:00Z";
const find = id => structuredClone(dk.facilities.find(facility => facility.id === id));
const page = (venue, copy) => `<head><link rel="canonical" href="${venue.url}"></head><h1>${venue.title}</h1>${copy}`;

test("AIRE bookings require the Copenhagen FAQ rather than a booking recommendation", () => {
  const facility = find("dk-aire"), section = facility.sections[0];
  const venue = danishSpaFilterSource("dk", facility, section);
  const faq = answer => `<script type="application/ld+json">${JSON.stringify({ "@graph": [
    { "@type": "WebPage", url: venue.url },
    { "@type": "FAQPage", mainEntity: [{
      name: "Do I have to make a reservation?", acceptedAnswer: { "@type": "Answer", text: answer },
    }] },
  ] })}</script>`;
  assert.throws(() => applyDanishSpaFilters(venue, section, page(venue, faq("We recommend booking in advance.")), now), /advance-booking FAQ/u);
  assert.equal(section.sources.booking, undefined);
  applyDanishSpaFilters(venue, section, page(venue, faq("Yes, to come to AIRE you need to book in advance.")), now);
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.sources.booking, { url: venue.url, checkedAt: now });
});

test("Manon’s day-pass pool gets a measured temperature without setting a booking requirement", () => {
  const facility = find("dk-manon"), section = facility.sections[0];
  const venue = danishSpaFilterSource("dk", facility, section);
  const html = page(venue, `<p>With a Spa Day Pass, you get access to the iconic JungleFish Pool, sauna and lounge areas.</p>
    <p>Unwind in our spa - then head down to the JungleFish Pool, heated to 30°C.</p>`);
  applyDanishSpaFilters(venue, section, html, now);
  assert.deepEqual(section.pools.map(pool => pool.temperature), [[30, 30]]);
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.reservationOnly, undefined);
});
