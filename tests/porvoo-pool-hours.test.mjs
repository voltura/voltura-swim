import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { porvooPool } from "../scripts/porvoo-pool-hours.mjs";

const official = '<main><h1>Uimahalli</h1><h2>Joulu- ja tammikuun poikkeavat aukioloajat</h2><div><ul>' +
  '<li>Ke 23.12. auki klo 6.15-21</li><li>To 24.12. suljettu</li><li>Pe 25.12. suljettu</li><li>La 26.12. auki klo 10.30-18</li><li>To 31.12. auki klo 6.15-16</li><li>Pe 1.1.2027. suljettu</li><li>Ma 4.1.2027 suljettu</li><li>Ke 6.1.2027 auki klo 10.30-18</li></ul>' +
  '<p>Kassa suljetaan tuntia ennen hallin sulkemista.</p></div><h2>Kynttiläuinti 22.12.2026 klo 6.15-9</h2><ul><li>25m allas</li></ul>' +
  '<h3>Normaalit aukioloajat:</h3><ul><li>ma–pe klo 6.15–21</li><li>la–su klo 10.30–18</li></ul><p>Vierailuaika uimahallissa on 2 tuntia. Uintiaika päättyy 20 minuuttia ennen hallin sulkemista. Kassa suljetaan tuntia ennen hallin sulkemista.</p></main>';
const dated = '<main><h1>Uimahallin poikkeavat aukioloajat</h1><h2>2026</h2><h3>Joulukuu</h3>' +
  '<ul><li>ke 23.12. auki klo 6.15-21</li><li>to 24.12. suljettu</li><li>pe 25.12. suljettu</li><li>la 26.12. klo 10.30-18</li><li>to 31.12. klo 6.15-16</li></ul>' +
  '<h2>2027</h2><h3>Tammikuu</h3><ul><li>pe 1.1. suljettu</li><li>ma 4.1. suljettu (henkilökunnan koulutus)</li><li>ke 6.1. auki klo 10.30-18 (Loppiainen)</li></ul>' +
  '<h3>Joulukuu</h3><ul><li>pe 31.12 auki klo 6.15-15</li></ul></main>';
const now = new Date("2026-12-10T12:00:00Z");
const getSeed = async () => {
  const full = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...full, facilities: full.facilities.filter(venue => venue.id === porvooPool.id) };
};
const collect = (seed, at = now, page = official, extra = dated, code = 200) =>
  refreshNordicCatalogue(seed, { now: at, report: () => {}, fetchImpl: async url => {
    assert.ok([porvooPool.url, porvooPool.extraUrl].includes(url));
    return url === porvooPool.url ? new Response(page) : new Response(extra, { status: code });
  } });

test("Porvoo exposes exact pool time and cashier guidance without confirming a universal arrival cutoff", async () => {
  const { facilities: [venue] } = await collect(await getSeed());
  const section = venue.sections[0];
  const [swim, entry] = section.hours;
  assert.equal(swim.poolLength, undefined);
  assert.deepEqual(hoursFor(section, swim, "2026-12-14"), [{ start: 375, end: 1240 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-26"), [{ start: 630, end: 1060 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-31"), [{ start: 375, end: 940 }]);
  assert.deepEqual(hoursFor(section, swim, "2027-01-06"), [{ start: 630, end: 1060 }]);
  assert.match(entry.notes.join(" "), /31\. päivänä kassa sulkeutuu klo 15\.00/u);
  assert.equal(hoursFor(section, entry, "2026-12-31"), null);
  assert.deepEqual(plannedSwimWindows(section, swim, now, { date: "2026-12-31", minute: 905, duration: 10 }), []);
  for (const date of ["2026-12-24", "2026-12-25", "2027-01-01", "2027-01-04"]) {
    assert.equal(availability(venue, now, true, [section], { date, minute: 780 }).kind, "closed");
  }
  assert.equal(availability(venue, now, true, [section], { date: "2027-02-01", minute: 780 }).kind, "unconfirmed");
});

test("Porvoo preserves last good hours on changed proof, missing secondary page, and edition expiry", async () => {
  const prior = await collect(await getSeed());
  const published = structuredClone(prior);
  applyReviewedPhotos(published.facilities);
  const later = new Date("2026-12-11T12:00:00Z");
  for (const [at, page, extra, status] of [
    [later, official.replace("20 minuuttia", "15 minuuttia"), dated, 200],
    [later, official, dated.replace("to 31.12. klo 6.15-16", "to 31.12. klo 6.15-15"), 200],
    [later, official, dated.replace("<h2>2027</h2>", "<h2>2028</h2>"), 200],
    [later, official, dated, 404],
    [new Date("2027-01-31T22:00:00Z"), official, dated, 200],
  ]) assert.deepEqual((await collect(prior, at, page, extra, status)).facilities[0], published.facilities[0]);
});
