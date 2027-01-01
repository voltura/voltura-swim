import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { bolgenPool as pool } from "../scripts/bolgen-drobak-hours.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const source = { url: pool.url(pool.id), checkedAt: "2026-12-12T08:30:00Z" };
const facility = catalogue.facilities.find(f => f.id === pool.id);

test("Bølgen requires the reviewed section, municipality and exact website", () => {
  const route = f => nordicRoute("no", f, new Date(source.checkedAt));
  const [section] = facility.sections;
  assert.equal(route(facility).norwegian, pool);
  assert.equal(route({ ...facility, municipalityCode: "3215" }), undefined);
  assert.equal(route({ ...facility, sections: [{ ...section, id: "other" }] }), undefined);
  assert.equal(route({ ...facility, sections: [{ ...section, website: source.url }] }), undefined);
  assert.equal(route({ ...facility, sections: [section, section] }), undefined);
});

test("Bølgen keeps five distinct reviewed article pages, including membership pricing, after the hours expire at Oslo midnight", async () => {
  const snapshot = { ...catalogue, facilities: [facility], cardThumbnails: undefined };
  for (const [time, active] of [["2027-01-31T22:59:59Z", true], ["2027-01-31T23:00:00Z", false]]) {
    const jobs = [];
    await refreshNordicCatalogue(snapshot, { now: new Date(time), plan: (id, field, adapter, url) => jobs.push({ id, field, url }) });
    const urls = name => jobs.filter(job => job.id === pool.id && job.field === name).map(job => job.url).sort();
    assert.deepEqual(urls("filters"), [
      "https://bolgenbad.no/", "https://bolgenbad.no/bolgen-bad/",
      "https://bolgenbad.no/kurs-i-vann-for-barn-2027-var/", "https://bolgenbad.no/medlemsabonnement/",
      "https://bolgenbad.no/regler_retningslinjer/",
    ]);
    assert.deepEqual(urls("hours"), active ? [source.url] : []);
    assert.deepEqual(urls("hoursSupplement"), active ? [pool.extraUrl] : []);
  }
});

const html = `<title>Åpningstider | Bølgen Bad Drøbak</title><link rel="canonical" href="${source.url}">
<main><h1>Åpningstider</h1>
<h2>Åpningstider Bølgen bad</h2><div class="textwidget"><p>Man, ons og fre: 08.00-21.00<br>
Tirs og tors: 06.15 – 21.00<br>Lør-, søn- og helligdag: 09.00 – 18.00</p></div>
<h2>Åpningstider treningssenter</h2><div class="textwidget"><p>Mandag til torsdag 06.15–22.00</p></div>
<div><p>JULEN 2026:</p>
<p>Lille julaften: <br>Bad: 09.00-15.00. Trening: 09.00-15.00. Kafé: 09.00-15.00</p>
<p>Julaften: Stengt</p><p>1. juledag: Stengt</p>
<p>2. juledag: Bad: 09.00-18.00. Trening: 09.00-18.00. Kafé: 10.00-18.00</p>
<p>Romjul 27.-30. desember: Bad: 09.00-18.00. Trening: 09.00-18.00. Kafé: 10.00-18.00</p>
<p>Nyttårsaften: Bad: 09.00-15.00. Trening: 09.00-15.00. Kafé: 09.00-15.00</p>
<p>1. nyttårsdag: Bad: 12.00-18.00. Trening: 12.00-18.00. Kafé: 12.00-18.00</p></div></main>`;
const rules = `<title>Regler og retningslinjer for våre gjester - Bølgen bad &amp; aktivitetssenter</title>
<link rel="canonical" href="${pool.extraUrl}"><main><h1>Regler og retningslinjer på Bølgen</h1>
<ol><li>Gjestene må opp av vannet 15 minutter før badets stengetid.</li></ol></main>`;

test("Bølgen uses pool windows and a separate exit rule without guessing admission", () => {
  const section = { ...pool.parse(html, source, pool.id, rules), holidays: [] };
  const [swim] = section.hours;
  assert.deepEqual(section.hoursSupplement, { ...source, url: pool.extraUrl });
  assert.equal(publicHoursFor(section, swim, "2026-12-14"), null);
  const intervals = date => hoursFor(section, swim, date);
  for (const [i, start] of [480, 375, 480, 375, 480, 540, 540].entries()) {
    assert.deepEqual(intervals("2026-12-" + (14 + i)), [{ start, end: i >= 5 ? 1065 : 1245 }]);
  }
  for (let day = 23; day <= 31; day++) {
    assert.deepEqual(intervals("2026-12-" + day), day === 24 || day === 25 ? [] :
      [{ start: 540, end: day === 23 || day === 31 ? 885 : 1065 }]);
  }
  assert.deepEqual(intervals("2027-01-01"), [{ start: 720, end: 1065 }]);
  assert.deepEqual(intervals("2027-01-02"), [{ start: 540, end: 1065 }]);
  assert.equal(intervals("2027-02-01"), null);
});

test("Bølgen rejects changed hours, missing evidence, unexpected closures and expired editions", () => {
  for (const page of [
    html.replace("08.00-21.00", "08.00-22.00"),
    html.replace("Åpningstider Bølgen bad", "Åpningstider treningssenter"),
    html.replace("Bad: 09.00-15.00", "Bad: 09.00-16.00"),
    html.replace("27.-30.", "27.-29."),
    html.replace("<main>", "<main><p>Stengt 14. desember</p>"),
    html.replace("<div><p>JULEN", "<div hidden><p>JULEN"),
  ]) assert.throws(() => pool.parse(page, source, pool.id, rules));
  assert.throws(() => pool.parse(html, source, pool.id));
  assert.throws(() => pool.parse(html, source, pool.id, rules.replace("15 minutter", "30 minutter")));
  assert.throws(() => pool.parse(html, source, "no-other", rules));
  assert.throws(() => pool.parse(html, { ...source, checkedAt: "2027-01-31T23:00:00Z" }, pool.id, rules));
});
