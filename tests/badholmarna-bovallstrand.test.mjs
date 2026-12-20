import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const id = "badholmarna-bovallstrand";
const url = "https://www.badholmarna.se/bastu/";
const today = "2026-12-20";
const stamp = today + "T12:20:00Z";
const site = `<html><head><link rel="canonical" href="${url}"></head><body><main>
<h1>Bastu</h1><p class="phero-lead">Hyr hela bastun för ditt sällskap, max 10 personer. Bokning och tillgänglighet sköts i vårt bokningssystem.</p>
<p class="boka-pris">1 500 kr <span>/ 3 timmar</span></p>
<section id="fredagsbastu"><h2>Fredagsbastu</h2><div class="prose">
<p>Bastun kan nyttjas på fredagar.</p><ul><li>Damer 15:00 till 18:00</li><li>Herrar 18:15 till ca 20:30</li></ul>
<p>Pris per gång 50 kr, terminskort 350 kr och årskort 650 kr. Endast betalning via Swish.</p></div></section>
</main></body></html>`;
const readData = async file => JSON.parse(await readFile(new URL("../data/" + file, import.meta.url), "utf8"));

test("Badholmarna keeps seasonal public hours and separately booked private hire distinct", async () => {
  const sources = await readData("admission-sources.json");
  const fetchOfficial = async input => {
    assert.equal(input, url);
    return site;
  };
  const scoped = (label, run) => label === url || label.startsWith("Badholmarna i Bovallstrand")
    ? run() : undefined;
  const raw = await importRegistered(fetchOfficial, scoped, { facilities: [] }, stamp, today);
  const facility = raw.find(item => item.id === id);
  assert.ok(facility);
  applyReviewedPhotos([facility]);
  await refreshAdmission([facility], { [id]: sources[id] }, new Map(), fetchOfficial, scoped, stamp, today);
  const [section] = facility.sections;
  assert.equal(facility.municipality, "Sotenäs");
  assert.equal(section.amenities.sauna.available, true);
  assert.equal(section.reservationOnly, undefined);
  assert.deepEqual(section.hours, []);
  assert.equal(section.booking[0].url, "https://badholmarna.bokamera.se/book");
  assert.match(section.visit.notes.join("\n"), /damer 15[.]00–18[.]00, herrar 18[.]15–cirka 20[.]30/u);
  assert.match(section.visit.notes.join("\n"), /upp till tio/u);
  assert.match(section.admission[0].prices[0], /^Pris per gång 50 kr/u);
  assert.deepEqual(section.admission[1].prices, ["1 500 kr / 3 timmar"]);
  assert.equal(section.photos[0].cover, true);
  assert.equal(section.photos[0].credit, "Ascilto");
  assert.equal(section.photos[0].license.name, "CC BY-SA 4.0");
});

test("Badholmarna rejects a generic sauna or a page on a different official route", async () => {
  const registry = await readData("registered-venues.json");
  const venue = registry.find(item => item.id === id);
  assert.throws(() => parseRegistered(venue, site.replace(url, "https://www.badholmarna.se/"), site, today, stamp), /Unrecognized facility page/u);
  assert.throws(() => parseRegistered(venue, site.replace("<h1>Bastu", "<h1>Badholmarna"), site, today, stamp), /Unrecognized facility page/u);
});
