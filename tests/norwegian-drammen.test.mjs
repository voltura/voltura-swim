import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { drammenPools, fetchDrammenProgramme, parseDrammenProgramme } from "../scripts/norwegian-drammen-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, publicHoursFor } from "../src/availability.ts";

const dr = "no-drammensbadet", ek = "no-eknes-svommehall";
const clock = "2026-12-10T22:00:00Z";
const row = (day, span) => '<tr><td>' + day + '</td><td>' + span + '</td></tr>';
const ordinary = [["mandag","6:30 - 20:00"],["tirsdag","12:00 - 20:00"],["onsdag","6:30 - 20:00"],
  ["torsdag","12:00 - 20:00"],["fredag","6:30 - 20:00"],["lørdag - søndag","9:00 - 16:00"]];
const drHtml = '<h3>Badehallen</h3><div><table class="mabel-bhi-businesshours"><tbody>' +
  ordinary.map(args => row(...args)).join("") + '</tbody></table></div>' +
  "<p>Innslipp stenger 30 minutter før badehallen stenger.</p>";
const ekHtml = "<h1>Eknes Svømmehall</h1><article><p>Ordinære åpningstider:</p><ul>" +
  ["Mandag kl. 19.00–21.00 (voksne)", "Tirsdag kl. 15.00–20.00 (alle)", "Onsdag kl. 18.30–21.00 (voksne)",
    "Torsdag kl. 14.30-20.00 (alle)", "Fredag kl. 06.30–20.00 (alle)", "Lørdag kl. 08.00–14.00 (alle)",
    "I perioden 1. oktober til 31. mars:<br>Søndag kl. 10.30–14.00 (alle)"].map(t => "<li>" + t + "</li>").join("") +
  "</ul><p>Innslipp stenger 30 minutter før bassenget stenger.</p></article>";
const prepared = (id, html) => parseDrammenProgramme(id, html, { url: drammenPools.get(id).url, checkedAt: clock });
const view = data => ({ ...data, holidays: [] });

test("Drammen current week is bounded; separate poster exceptions govern Christmas and last admission", () => {
  const x = view(prepared(dr, drHtml));
  const [swim, entry] = x.hours;
  assert.equal(swim.validTo, "2026-12-13");
  assert.deepEqual(hoursFor(x, swim, "2026-12-10"), [{ start: 720, end: 1200 }]);
  assert.equal(hoursFor(x, swim, "2026-12-15"), null);
  assert.deepEqual(hoursFor(x, swim, "2026-12-22"), [{ start: 600, end: 1200 }]);
  assert.deepEqual(hoursFor(x, swim, "2026-12-24"), []);
  assert.deepEqual(hoursFor(x, swim, "2026-12-31"), [{ start: 540, end: 840 }]);
  assert.deepEqual(hoursFor(x, entry, "2026-12-31"), [{ start: 540, end: 810 }]);
  assert.deepEqual(publicHoursFor(x, swim, "2026-12-31").map(w => w.end), [810]);
  assert.equal(hoursFor(x, swim, "2027-01-04"), null);
  assert.equal(swim.poolLength, undefined);
  assert.equal(swim.lanes, undefined);
});

test("Eknes retains adult-only Monday/Wednesday and does not infer a holiday age rule", () => {
  const x = view(prepared(ek, ekHtml));
  assert.equal(x.hours[0].week[0][0].restricted, true);
  assert.equal(x.hours[0].week[2][0].restricted, true);
  assert.equal(hoursFor(x, x.hours[0], "2026-12-21"), null);
  assert.deepEqual(hoursFor(x, x.hours[0], "2026-12-23"), []);
  assert.deepEqual(hoursFor(x, x.hours[0], "2027-01-03"), [{ start: 630, end: 840 }]);
  assert.deepEqual(hoursFor(x, x.hours[1], "2027-01-03"), [{ start: 630, end: 810 }]);
});

test("source failure, changed cutoff, changed poster and expired edition are rejected", async () => {
  assert.throws(() => prepared(dr, drHtml.replace("30 minutter","60 minutter")), /admission rule/u);
  assert.throws(() => prepared(ek, ekHtml.replace("(voksne)","(alle)")), /access group/u);
  const c = drammenPools.get(ek);
  await assert.rejects(() => fetchDrammenProgramme(ek, clock, async url => new Response(url === c.url ?
    ekHtml + '<img srcset="' + c.poster + ' 1097w">' : Buffer.from("RIFF0000WEBP altered bytes"))),
  /poster changed/u);
  await assert.rejects(() => fetchDrammenProgramme(ek, "2027-01-04T00:00:00Z", () => assert.fail("Fetched expired edition")),
    /No reviewed/u);
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
  catalogue.facilities = catalogue.facilities.filter(f => drammenPools.has(f.id));
  for (const f of catalogue.facilities) {
    const { hours, exceptions } = prepared(f.id, f.id === dr ? drHtml : ekHtml);
    Object.assign(f.sections[0], { hours, exceptions });
  }
  const updated = await refreshNordicCatalogue(catalogue, { now: new Date(clock), report: () => {},
    fetchImpl: async () => new Response(null, { status: 404 }) });
  assert.deepEqual(updated, catalogue);
});
