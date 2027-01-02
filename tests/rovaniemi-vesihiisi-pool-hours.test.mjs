import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { vesihiisiId, vesihiisiUrl, vesihiisiEventUrl, parseVesihiisiPool } from "../scripts/rovaniemi-vesihiisi-pool-hours.mjs";

const hoursPage = `<h1>Uimahalli Vesihiisi</h1><ul><li>Ti 22.12. klo 6.30-10.00 &amp; klo 16.00-19.30</li></ul>
<div><h2>Käyntitiedot</h2><h3>Aukioloajat</h3>
<div><strong>Jouluaaton aatto (23.12.2026)</strong></div>Ke: 08:00 - 15:00<br><br>
<div><strong>Muina aikoina altaat avoinna:</strong></div>Ma - Pe: 06:30 - 19:30<br>La - Su: 11:00 - 16:30<br><br>
<div><strong>uudenvuoden aatto (31.12.2026)</strong></div>08:00 - 15:00<br><br>
<div><strong>(27.12.2026)</strong></div>Su: 10:00 - 16:30<br><br>
<div><strong>loppiainen (6.1.2027)</strong></div>10:00 - 16:30<br><br>
<div><strong>tapaninpäivä (26.12.2026)</strong></div>10:00 - 16:30<br><br>
<div><strong>uudenvuodenpäivä (suljettu) (1.1.2027)</strong></div><br>
<div><strong>jouluaatto (suljettu) (24.12.2026)</strong></div><br>
<div><strong>joulupäivä (suljettu) (25.12.2026)</strong></div></div>`;
const eventPage = `<h1>Joulun 2026 kynttiläuinnit uimahalli Vesihiidessä</h1><div class="iw_text"><ul>
<li>PE 18.12. klo 18.00-19.30 (ei musiikkia)</li><li>MA 22.12. klo 6.30-10.00 &amp; klo 16.00-19.30</li></ul>
<p>Kynttiläuinti-iltoina allastilat suljetaan klo 17.30-18.00 tapahtuman valmistelua varten.</p></div>`;
const seed = async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...catalogue, facilities: catalogue.facilities.filter(venue => venue.id === vesihiisiId) };
};
const now = new Date("2026-12-11T08:00:00Z");
const collect = (catalogue, { at = now, regular = hoursPage, event = eventPage, eventStatus = 200 } = {}) => refreshNordicCatalogue(catalogue, {
  now: at, report: () => {}, fetchImpl: async url => {
    if (url === vesihiisiUrl) return new Response(regular);
    assert.equal(url, vesihiisiEventUrl);
    return new Response(event, { status: eventStatus });
  },
});

test("Vesihiisi publishes pool windows rather than changing-room time or guessed last entry", async () => {
  const result = await collect(await seed());
  const venue = result.facilities[0];
  const section = venue.sections[0];
  assert.deepEqual(section.hours.map(hour => hour.kind), ["swim"]);
  const plan = (date, minute, duration = 1) => plannedSwimWindows(section, section.hours[0], now, { date, minute, duration });
  const status = (date, minute) => availability(venue, now, true, venue.sections, { date, minute }).kind;
  const entries = Object.fromEntries(section.exceptions.map(item => [item.from, item.intervals ?? "unconfirmed"]));
  assert.deepEqual(entries, {
    "2026-12-18": [{ start: 390, end: 1050 }, { start: 1080, end: 1170 }],
    "2026-12-22": "unconfirmed", "2026-12-23": [{ start: 480, end: 900 }], "2026-12-24": [],
    "2026-12-25": [], "2026-12-26": [{ start: 600, end: 990 }], "2026-12-27": [{ start: 600, end: 990 }],
    "2026-12-31": [{ start: 480, end: 900 }], "2027-01-01": [], "2027-01-06": [{ start: 600, end: 990 }],
  });
  assert.equal(plan("2026-12-14", 390)[0].lastEntry, undefined);
  assert.equal(plan("2026-12-19", 650).length, 0);
  assert.equal(status("2026-12-18", 1065), "opens");
  assert.equal(plan("2026-12-18", 1065).length, 0);
  assert.equal(plan("2026-12-18", 1080).length, 1);
  assert.equal(status("2026-12-22", 1065), "unconfirmed");
  assert.equal(plan("2026-12-23", 870, 30).length, 1);
  assert.equal(plan("2026-12-23", 870, 31).length, 0);
  assert.equal(plan("2026-12-24", 480).length, 0);
  assert.equal(status("2027-01-07", 720), "unconfirmed");
});

test("Vesihiisi keeps the entire last checked record on incomplete, changed, or expired sources", async () => {
  const good = await collect(await seed());
  const later = new Date("2026-12-12T08:00:00Z");
  for (const change of [
    { at: later, regular: hoursPage.replace(" (24.12.2026)", " (24.12.2025)") },
    { at: later, event: eventPage.replace("17.30-18.00", "16.30-17.00") },
    { at: later, eventStatus: 404 },
    { at: new Date("2027-01-06T22:00:00Z") },
  ]) assert.deepEqual((await collect(good, change)).facilities[0], good.facilities[0]);
});

test("Vesihiisi keeps New Year and Epiphany hours alongside the ordinary week after the candle article expires", async () => {
  const page = `<meta property="og:url" content="${vesihiisiUrl}">` + hoursPage.split("\n")
    .filter(line => !/Jouluaaton|2[4-7]\.12/u.test(line)).join("\n") + "</div>";
  const at = new Date("2026-12-30T12:00:00Z");
  const calls = [];
  const good = await refreshNordicCatalogue(await seed(), {now:at, report(){}, fetchImpl:async url => {
    calls.push(url);
    return new Response(page);
  }});
  assert.ok(calls.includes(vesihiisiUrl));
  assert.ok(!calls.includes(vesihiisiEventUrl));
  const section = good.facilities[0].sections[0];
  const windows = date => hoursFor(section, section.hours[0], date, "fi");
  assert.deepEqual(windows("2026-12-31"), [{start:480,end:900}]);
  assert.deepEqual(windows("2027-01-01"), []);
  assert.deepEqual(windows("2027-01-06"), [{start:600,end:990}]);
  assert.deepEqual(windows("2027-01-07"), [{start:390,end:1170}]);
  assert.deepEqual(windows("2027-01-10"), [{start:660,end:990}]);
  const ordinary = page.split("\n").filter(line => !/31\.12|\.1\.2027/u.test(line)).join("\n");
  const conflict = await collect(good, {at:new Date("2026-12-31T12:00:00Z"), regular:ordinary});
  assert.deepEqual(conflict.facilities[0].sections[0].sources.hours, section.sources.hours);
  const later = await collect(good, {at:new Date("2027-01-07T08:00:00Z"), regular:ordinary, eventStatus:404});
  const updated = later.facilities[0].sections[0];
  assert.deepEqual(updated.exceptions, []);
  assert.deepEqual(updated.hours[0].week, section.hours[0].week);
  assert.equal(updated.hours[0].validFrom, "2027-01-07");
});

test("Finnish browser fallback only handles the reviewed URLs and failure modes", async () => {
  const { finnishBrowserFallback, petrelius } = await import("../scripts/fi-browser-source.mjs");
  const read = url => url;
  const certificate = { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } };
  for (const url of [vesihiisiUrl, vesihiisiEventUrl]) {
    assert.equal(finnishBrowserFallback(url, certificate, read), url);
    assert.equal(finnishBrowserFallback(url, { status: 403 }, read), url);
    assert.equal(finnishBrowserFallback(url, { status: 404 }, read), undefined);
    assert.equal(finnishBrowserFallback(url + "?other", certificate, read), undefined);
    assert.equal(finnishBrowserFallback(url.replace("https:", "http:"), certificate, read), undefined);
  }
  assert.equal(finnishBrowserFallback(petrelius, { name: "TimeoutError" }, read), petrelius);
  assert.equal(finnishBrowserFallback(petrelius, certificate, read), undefined);
  assert.equal(finnishBrowserFallback(petrelius + "/other", { name: "TimeoutError" }, read), undefined);
});

test("Vesihiisi ignores only the observed next-year placeholders, not actual January changes",()=>{
  const page=`<meta property="og:url" content="${vesihiisiUrl}"><h1>Uimahalli Vesihiisi</h1><div><h3>Aukioloajat</h3>
  <div><strong>Muina aikoina altaat avoinna:</strong></div>Ma - Pe: 06:30 - 19:30<br>La - Su: 11:00 - 16:30<br>
  <div><strong>loppiainen (6.1.2027)</strong></div>10:00 - 16:30<br>
  <div><strong>uudenvuoden aatto (31.12.2027)</strong></div>08:00 - 15:00<br>
  <div><strong>uudenvuodenpäivä (suljettu) (1.1.2028)</strong></div></div>`;
  const source={url:vesihiisiUrl,checkedAt:"2027-01-02T05:32:27Z"};
  const result=parseVesihiisiPool(page,source,vesihiisiId);
  assert.deepEqual(result.exceptions,[{from:"2027-01-06",to:"2027-01-06",kind:"swim",intervals:[{start:600,end:990}]}]);
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.throws(()=>parseVesihiisiPool(page.replace("31.12.2027","4.1.2027"),source,vesihiisiId),/edition/u);
  assert.throws(()=>parseVesihiisiPool(page.replace("08:00 - 15:00","08:00 - 16:00"),source,vesihiisiId),/future holiday/u);
  assert.throws(()=>parseVesihiisiPool(page.replace("loppiainen (6.1.2027)","loppiainen (6.1.2028)"),source,vesihiisiId),/edition/u);
});
