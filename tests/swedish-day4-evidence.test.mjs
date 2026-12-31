import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };

const stamp = "2026-12-31T09:58:00Z";
const safe = async (_label, action) => { try { return await action(); } catch { return undefined; } };
const filter = async (id, url, html, sections = [id]) =>
  collectVerifiedSwedishFilters({ id, sections: sections.map(id => ({ id, amenities: {} })) }, undefined,
    stamp, async candidate => { if (candidate === url) return html; throw Error("Unavailable"); }, safe);

test("Lillhagsbadet recurring baby course is sourced from the actual provider, not a generic pool", async () => {
  const url = "https://slsgavleborg.se/babysim/", id = "lillhagsbadet";
  const html = '<title>Babysim - SLS Gävleborg</title><link rel="canonical" href="' + url + '"><main><h2>Babysim</h2>' +
    '<p>Svenska Livräddningssällskapets babysim är från 3 månader och upp till cirka 2 – 2½ års ålder.</p>' +
    '<p>Babysim anordnas<br>söndagsförmiddagar på Lillhagsbadet i Bomhus, Gävle.</p></main>';
  assert.deepEqual((await filter(id, url, html)).sections[0].amenities.babysim, { available: true, source: { url, checkedAt: stamp } });
  assert.equal((await filter(id, url, html.replace("Lillhagsbadet", "Valbobadet"))).sections[0].amenities.babysim, undefined);
  assert.equal((await filter(id, url, html.replace("<p>Babysim anordnas", "<p hidden>Babysim anordnas"))).sections[0].amenities.babysim, undefined);
});

test("Borgholm water classes are attached to the indoor hall, never its separate summer pools", async () => {
  const url = "https://borgholmsbadhus.se/gym-traning/aktuella-pass/", id = "borgholms-badhus";
  const html = '<title>Aktuella pass - Borgholms Badhus</title><link rel="canonical" href="' + url + '"><main><h2>Se alla våra träningspass!</h2>' +
    '<h4>Vattengympa</h4><p>Måndag: 10:00-10.45 <br>Fredag: 10:00-10.45</p>' +
    '<h4>Vattenfys</h4><p>Måndag: 19:30-20.15 <br>Torsdag: 19:30-20:15</p></main>';
  const run = text => filter(id, url, text, [id, "kapelluddens-utomhuspooler"]);
  const result = await run(html);
  assert.deepEqual(result.sections[0].amenities.classes, { available: true, source: { url, checkedAt: stamp } });
  assert.equal(result.sections[1].amenities.classes, undefined);
  assert.equal((await run(html.replace("Vattenfys", "Gym"))).sections[0].amenities.classes, undefined);
});

test("Haparanda holiday swim hours remain separate from sports-hall hours and expire after January 10", () => {
  const venue = venues.find(v => v.id === "haparanda-simhall");
  const regular = "<main><div>" + ["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"]
    .map(day => "<p>" + day + "</p><p>10:00-20:00</p>").join("") + "</div></main>";
  const holiday = '<link rel="canonical" href="' + new URL(venue.exceptionsUrl).pathname + '"><main><h1>Öppettider för sport och aktiviteter under jul och nyår</h1>' +
    '<h2>Aspen - sporthallar/gym</h2><p>31/12, klockan 09:00-10:45</p><h2 id="h-Simhallen">Simhallen</h2>' +
    '<p>Fritt inträde till badet för barn och ungdomar upp till 19 år mellan klockan 10-14, under hela jullovet!</p>' +
    '<p>29/12, morgonsim klockan 06:00-08:00</p><p>Jullovskul 10:00-14:00, möjlighet till roliga aktiviteter</p><p>Eftermiddag/kvällsbad klockan 16:00-20:00</p>' +
    '<p>30/12, morgonsim klockan 06:00-08:00</p><p>Jullovskul 10:00-14:00, möjlighet till roliga aktiviteter</p><p>Eftermiddag/kvällsbad klockan 16:00-20:00</p>' +
    '<p>31/12 STÄNGT</p><h3>2027</h3><p>1/1 STÄNGT</p><p>2/1, Jullovskul 10:00-15:00, möjlighet till roliga aktiviteter</p>' +
    '<p>3/1, klockan 10:00-15:00</p><p>4/1, klockan 10:00-15:00</p><p>5/1, morgonsim klockan 06:00-08:00</p>' +
    '<p>Jullovskul 10:00-14:00, möjlighet till roliga aktiviteter</p><p>Eftermiddag/kvällsbad klockan 16:00-20:00</p><p>6/1 STÄNGT</p>' +
    '<p>7/1, morgonsim klockan 06:00-08:00</p><p>Jullovskul 10:00-14:00, möjlighet till roliga aktiviteter</p><p>Eftermiddag/kvällsbad klockan 16:00-20:00</p>' +
    '<p>8/1, Jullovskul 10:00-14:00, möjlighet till roliga aktiviteter</p><p>Eftermiddag/kvällsbad klockan 16:00-20:00</p>' +
    '<p>9/1, klockan 10:00-15:00</p><p>10/1, klockan 10:00-15:00</p></main>';
  const parse = (html, day = "2026-12-31") => parseRegistered(venue, regular, regular, day, stamp, html).sections[0];
  const section = parse(holiday);
  const spans = (section, date) => hoursFor(section, section.hours[0], date, "se").map(({ start, end }) => [start, end]);
  assert.deepEqual(spans(section, "2026-12-31"), []);
  assert.deepEqual(spans(section, "2027-01-02"), [[600, 900]]);
  assert.deepEqual(spans(section, "2027-01-05"), [[360, 480], [600, 840], [960, 1200]]);
  assert.deepEqual(spans(section, "2027-01-06"), []);
  assert.deepEqual(spans(section, "2027-01-11"), [[600, 1200]]);
  assert.match(section.notices[0].text, /fri entré kl[.] 10–14 på öppna dagar/u);
  assert.equal(section.statusRequired, true);
  const after = parse(undefined, "2027-01-11");
  assert.equal(after.statusRequired, false);
  assert.equal(after.exceptions.length, 0);
  assert.throws(() => parse(holiday.replace("6/1 STÄNGT", "6/1 STÄNGT FÖR ALLMÄNHETEN")), /Unexpected Haparanda holiday activity/u);
  assert.throws(() => parse(holiday.replace("h-Simhallen", "h-Gymmet")), /Unrecognized Haparanda/u);
});
