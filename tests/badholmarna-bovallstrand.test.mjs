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

test("Badholmarna retains each tariff from its same-URL sibling on outage or incomplete source", async () => {
  const sources = await readData("admission-sources.json");
  const rule = { [id]: sources[id] };
  const makeFacility = () => ({ id, name: "Badholmarna i Bovallstrand", sections: [{ id }] });
  const errors = [];
  const attempt = async (label, run) => {
    try { return await run(); } catch (error) { errors.push([label, error.message]); return undefined; }
  };
  const first = makeFacility();
  await refreshAdmission([first], rule, new Map(), async () => site, attempt, stamp, today);
  const old = first.sections[0];
  const prior = new Map([[id, old]]);
  const nextStamp = today + "T13:20:00Z";
  const failed = makeFacility();
  await refreshAdmission([failed], rule, prior, async () => { throw new Error("HTTP 503"); }, attempt, nextStamp, today);
  assert.deepEqual(failed.sections[0].admission, old.admission);
  const partial = makeFacility();
  await refreshAdmission([partial], rule, prior,
    async () => site.replace(/<p class="boka-pris">.*?<\/p>/u, ""), attempt, nextStamp, today);
  assert.equal(partial.sections[0].admission[0].checkedAt, nextStamp);
  assert.deepEqual(partial.sections[0].admission[1], old.admission[1]);
  const withoutPrivateHistory = makeFacility();
  await refreshAdmission([withoutPrivateHistory], rule, new Map([[id, { ...old, admission: [old.admission[0]] }]]),
    async () => { throw new Error("HTTP 503"); }, attempt, nextStamp, today);
  assert.deepEqual(withoutPrivateHistory.sections[0].admission, [old.admission[0]]);
  assert.equal(errors.length, 5);
});
