import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { gransoSpa, gransoPass, parseGransoDaySpa } from "../scripts/swedish-granso-day-spa.mjs";
import { hoursFor } from "../src/availability.ts";
import venues from "../data/registered-venues.json" with { type: "json" };
import { refreshNamedPoolTemperatures } from "../scripts/registered-pool-details.mjs";

const main = '<link rel="canonical" href="' + gransoSpa + '"><h1>Spa på Gränsö Slott vid havet</h1>'
  + '<div class="content"><h3>Priser Dagspa</h3><p>Dagspa avser 3 timmar</p>'
  + '<p>Bokningsbara tider:<br>Söndagar – fredagar varje heltimme mellan 09-18 i mån av plats.'
  + '<br>Lördagar varje heltimme mellan 09-12 samt 18 i mån av plats.</p></div>';
const document = (type, name, extra) =>
  '<script type="application/ld+json">' + JSON.stringify({ "@type": type, name, ...extra }) + '</script>';
const booked = '<link rel="canonical" href="' + gransoPass + '"><h1>Dagspa på Gränsö</h1>'
  + '<ul><li class="menu-activity">Upplevelser utan övernattning</li></ul>'
  + document("LodgingBusiness", "Gränsö Slott Hotell, Spa och Restaurang", { url: gransoPass })
  + document("Product", "Dagspa på Gränsö", { description: "Välkommen att njuta av vårt stora spa under 3 timmar." });
const venue = { id: "granso-slott-spa", reservationOnly: true, hoursCalendarUrl: gransoPass };
const source = { url: gransoSpa, checkedAt: "2026-12-12T20:01:16.985Z" };
const replay = (page = main, pass = booked, day = "2026-12-12") =>
  parseGransoDaySpa(load(page), venue, source, day, load(pass));

test("Gränsö keeps hourly three-hour passes and the Saturday afternoon gap", () => {
  const parsed = replay(), [group] = parsed.hours;
  const slots = ranges => ranges.map(start => ({ start, end: start + 180, restricted: true, publicBookable: true }));
  assert.deepEqual(group.week[0], slots([540,600,660,720,780,840,900,960,1020,1080]));
  assert.deepEqual(group.week[5], slots([540,600,660,720,1080]));
  assert.deepEqual(group.week[6], group.week[0]);
  assert.equal(hoursFor({ ...parsed, holidays: [] }, group, "2026-12-24"), null);
  assert.equal(hoursFor({ ...parsed, holidays: [] }, group, "2026-12-31"), null);
  assert.deepEqual(hoursFor({ ...parsed, holidays: [] }, group, "2026-12-29"), group.week[1]);
  assert.deepEqual(replay(main, booked, "2027-01-02").exceptions, []);
});

test("Gränsö rejects hotel-only, invalid and hidden slot evidence", () => {
  assert.throws(() => replay(main, booked.replace("utan övernattning", "för hotellgäster")), /Unverified/u);
  assert.throws(() => replay(main.replace("09-12 samt 18", "09-12 samt 25")), /Invalid/u);
  assert.throws(() => replay(main.replace("<h3>", "<h3 hidden>")), /Hidden/u);
  assert.throws(() => replay(main.replace("samt 18", "eller 18")), /Unverified/u);
});

test("Gränsö water temperature attaches to the outdoor springs, not its other pools", () => {
  const config = venues.find(item => item.id === venue.id);
  const section = { pools: structuredClone(config.pools) };
  const html = `<head><link rel="canonical" href="${gransoSpa}"></head><main><p>
    Utanför med havsvy en massagepool samt våra heta isländska källor, 37 grader varma året runt och byggda i vacker skiffer.
    </p></main>`;
  refreshNamedPoolTemperatures(section, undefined, config.poolTemperatures, html, source);
  assert.deepEqual(section.pools.filter(pool => pool.temperature).map(pool => [pool.name, pool.temperature]),
    [["Isländska källor utomhus", [37, 37]]]);
  const next = { pools: structuredClone(config.pools) };
  refreshNamedPoolTemperatures(next, section, config.poolTemperatures, undefined, { ...source, checkedAt: "2026-12-17T10:00:00Z" });
  assert.deepEqual(next.pools, section.pools);
});
