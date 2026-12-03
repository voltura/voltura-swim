import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

test("Hedens by classifies municipal booking-only access and retains its booking link", () => {
  const venue = venues.find(v => v.id === "bassangen-pa-hedens-by");
  const page = '<main><p>Varje timma är bokad för olika grupper och föreningar.</p>' +
    '<h3>Terminstider:</h3><p>Hösttermin 2026</p><p>Höstterminen startar vecka 34, måndag 17 augusti.</p>' +
    '<p>Vi stänger för jul- och nyårsuppehåll från och med vecka 51, måndag 14 december.</p>' +
    '<a href="https://minasidor.ockero.se/hedensbybassang">Boka bassängen Länk till annan webbplats.</a></main>';
  const collect = html => parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T08:00:00Z").sections[0];
  const s = collect(page);
  assert.equal(s.reservationOnly, true);
  assert.equal(s.booking[0].url, "https://minasidor.ockero.se/hedensbybassang");
  assert(s.visit.links.some(l => l.title.includes("Terminstider")));
  assert(s.hours[0].week.every(day => day === null));
  assert.equal(collect(page.replace("Varje timma är bokad", "Några tider är bokade")).reservationOnly, undefined);
});
