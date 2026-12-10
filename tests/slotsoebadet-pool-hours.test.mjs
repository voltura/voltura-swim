import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { slotsoebadetId, slotsoebadetUrl } from "../scripts/slotsoebadet-pool-hours.mjs";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";

const html = `<div class="subpage_hero_main"><h1>Åbningstider</h1><div>Slotssøbadets åbningstider</div>
<div class="subpage_hero_maincontent"><h1>Julens åbningstider</h1>
<p>21. december: 05.30-21.00</p><p>22. december: 05.30-22.00</p><p>23. december: 05.30-21.00</p>
<p>24. december: 09.00-15.00</p><p>25. december: LUKKET</p><p>26. december: 09.00-18.00</p>
<p>27. december: 09.00-18.00</p><p>28. december: 05.30-21.00</p><p>29. december: 05.30-22.00</p>
<p>30. december: 05.30-21.00</p><p>31. december: 09.00-15.00</p><p>01. januar: LUKKET</p>
<p>02. januar: 09.00-18.00</p><p>03. januar: 09.00-18.00</p><p>04. januar: 05.30-21.00</p>
<table><tr><td>Mandag</td><td>05.30 – 21.00</td></tr><tr><td>Tirsdag</td><td>05.30 – 22.00</td></tr>
<tr><td>Motionsaften* halv pris på voksenentré – undtaget skolefridage del et klip på et voksenklippekort ingen badedyr/vipper til rådighed</td><td>20.00 – 22.00</td></tr>
<tr><td>Onsdag</td><td>05.30 – 21.00</td></tr><tr><td>Torsdag</td><td>05.30 – 22.00</td></tr>
<tr><td>Stilleaften* kun for voksne 15+ – undtaget skolefridage</td><td>19.00 – 22.00</td></tr>
<tr><td>Fredag</td><td>05.30 – 16.00</td></tr><tr><td>Skolefri fredage Stillemorgen* kun for voksne 15+</td><td>05.30 – 18.00 05.30-08.00</td></tr>
<tr><td>Weekend og helligdage</td><td>09.00 – 18.00</td></tr></table><p></p><p>Opkald af vandet 30 minutter før luk alle dage.</p></div></div>
<div class="event_slide_item_wrapper"><h3>Julesaunagus</h3><p class="event_slide_date">24. december 2026</p><a href="https://akturum.dk/event/julesaunagus/">UDSOLGT</a></div>
<div class="event_slide_item_wrapper"><h3>Julesaunagus</h3><p class="event_slide_date">26. december 2026</p><a href="https://akturum.dk/event/julesaunagus-2/">Læs mere</a></div>
<div class="event_slide_item_wrapper"><h3>Nytårsgus</h3><p class="event_slide_date">31. december 2026</p><a href="https://akturum.dk/event/nytaarsgus/">Læs mere</a></div>`;
const now = new Date("2026-12-10T22:41:00Z");
const readSeed = async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(venue => venue.id === slotsoebadetId);
  delete seed.cardThumbnails;
  return seed;
};
const collect = async (seed, page = html, at = now, status = 200) => refreshNordicCatalogue(seed, {
  now: at, report() {}, fetchImpl: async url => {
    assert.equal(url, slotsoebadetUrl);
    return new Response(page, { status });
  },
});

test("Slotssøbadet ordinary restrictions and dated public holiday hours preserve water-out and never imply sauna access", async () => {
  const { facilities: [venue] } = await collect(await readSeed());
  const section = venue.sections[0];
  assert.deepEqual(section.hours.map(hour => hour.kind), ["swim"]);
  assert.equal(section.exceptions.length, 15);
  const plan = (date, minute, duration = 1) => plannedSwimWindows(section, section.hours[0], now, { date, minute, duration });
  for (const date of ["2026-12-24", "2026-12-31"]) {
    assert.equal(plan(date, 540).length, 1);
    assert.equal(plan(date, 860, 10).length, 1);
    assert.equal(plan(date, 860, 10)[0].lastEntry, undefined);
    assert.equal(plan(date, 870).length, 0);
  }
  assert.equal(plan("2026-12-26", 1050).length, 0);
  for (const date of ["2026-12-25", "2027-01-01"]) assert.deepEqual(hoursFor(section, section.hours[0], date), []);
  assert.equal(plan("2026-12-15", 1220).length, 1);
  assert.equal(plan("2026-12-17", 1140).length, 0);
  assert.equal(plan("2026-12-18", 479).length, 0);
  assert.equal(plan("2026-12-18", 480).length, 1);
  assert.equal(availability(venue, now, true, [section], { date: "2027-01-05", minute: 540 }).kind, "unconfirmed");
  assert.ok(section.visit.notes.some(note => note.includes("tilkøbsbillet")));
});

test("Slotssøbadet source failure, changed cutoff, changed adult scope and unanchored edition preserve the whole section", async () => {
  const prior = await collect(await readSeed());
  const later = new Date("2026-12-11T11:00:00Z");
  for (const [page, at, status] of [[html, later, 503], [html.replace("30 minutter", "20 minutter"), later, 200],
    [html.replace("voksne 15+", "voksne 18+"), later, 200], [html.replace("31. december 2026", "31. december 2025"), later, 200],
    [html, new Date("2027-01-04T23:00:00Z"), 200]]) {
    assert.deepEqual((await collect(prior, page, at, status)).facilities[0], prior.facilities[0]);
  }
});
