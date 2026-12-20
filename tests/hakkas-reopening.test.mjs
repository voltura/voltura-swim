import assert from "node:assert/strict";
import { test } from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const venue = venues.find(v => v.id === "hakkas-simhall");
const date = "2026-12-20";
const stamp = date + "T12:00:00Z";
const newer = date + "T13:00:00Z";
const rel = url => new URL(url).pathname;
const listing = '<link rel="canonical" href="' + rel(venue.url) + '"><main><h1>Simhallar och badhus</h1>'
  + '<div class="sv-text-portlet"><h2 id="h-Hakkassimhall">Hakkas simhall</h2></div>'
  + '<div class="sv-text-portlet"><p>Här finns en 16-meters bassäng.</p></div>'
  + '<div class="sv-text-portlet"><h3>Öppettider</h3><p>Måndag och onsdag: 16.00-20.00<br>Fredag: 15.00-19.00</p></div>'
  + '<div class="sv-text-portlet"><h2>Sjöparksbadet</h2><p>Söndag: 07.00-21.00</p></div></main>';
const bulletin = '<link rel="canonical" href="' + rel(venue.hoursCalendarUrl) + '">'
  + '<meta name="rek:pubdate" content="2026-12-18T08:10:24Z"><main><h1>Hakkas badhus öppnar igen</h1>'
  + '<p>De tekniska problemen i Hakkas simhall är nu åtgärdade och hela simhallen öppnar igen.</p>'
  + '<p>Öppningen gäller från och med idag, den 18 december.</p>'
  + '<a href="' + rel(venue.url) + '">Simhallar och badhus i Gällivare kommun</a></main>';
const parse = (opening, news, prior) => parseRegistered(venue, opening, undefined, date, stamp,
  undefined, prior, news);
const stale = listing.replace(/<h3>Öppettider<\/h3><p>[^<]+<br>[^<]+<\/p>/u, "<p>Stängt tillsvidare.</p>");

test("Hakkas requires the exact reopening and parses its own three-day week", () => {
  const [section] = parse(listing, bulletin).sections;
  const [pool] = section.hours;
  assert.equal(section.closure, undefined);
  assert.deepEqual(hoursFor(section, pool, "2026-12-20"), []);
  assert.deepEqual(hoursFor(section, pool, "2026-12-21"), [{ start: 960, end: 1200 }]);
  assert.deepEqual(hoursFor(section, pool, "2026-12-23"), [{ start: 960, end: 1200 }]);
  assert.deepEqual(hoursFor(section, pool, "2027-01-08"), [{ start: 900, end: 1140 }]);
  assert.equal(hoursFor(section, pool, "2026-12-25"), null);
  assert.equal(section.hours.some(group => group.kind === "entry"), false);
  assert.throws(() => parse(listing, bulletin.replace("2026-12-18T", "2026-10-22T")), /Missing verified Hakkas/u);
  assert.throws(() => parse(stale, bulletin, section), /not newer/u);
  const newClosure = '<meta name="rek:moddate" content="2026-12-20T08:10:24Z">' + stale;
  assert.equal(parse(newClosure, undefined, section).sections[0].closure.text, "Stängt tillsvidare.");
  assert.equal(parse(listing, undefined, section).sections[0].closure, undefined);
});

test("Hakkas keeps the previous timetable and check time on a partial or unavailable source", async () => {
  const knownOpen = parse(listing, bulletin);
  const trySource = async (label, read) => {
    if (label !== venue.url && label !== venue.hoursCalendarUrl && !label.startsWith(venue.name)) return;
    try { return await read(); } catch { return undefined; }
  };
  for (const body of [undefined, stale, listing.replace("<br>Fredag: 15.00-19.00", "")]) {
    const results = await importRegistered(async url => {
      if (url === venue.url && body) return body;
      if (url === venue.hoursCalendarUrl) return bulletin;
      throw new Error("Offline");
    }, trySource, { facilities: [knownOpen] }, newer, date);
    const [section] = results.find(item => item.id === venue.id).sections;
    assert.deepEqual(section.hours, knownOpen.sections[0].hours);
    assert.deepEqual(section.exceptions, knownOpen.sections[0].exceptions);
    assert.equal(section.sources.hours.checkedAt, stamp);
    assert.equal(section.closure, undefined);
  }
});
