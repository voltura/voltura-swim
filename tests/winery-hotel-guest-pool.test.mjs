import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

const venues = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = venues.find(v => v.id === "the-winery-hotel-rooftop-pool");
const primary = venue.url, faq = venue.hoursCalendarUrl;
const today = "2026-12-11";
const current = "2026-12-11T00:09:00Z";
const last = "2026-12-10T23:09:00Z";
const poolRule = "Poolen ingår i alla hotellpaket. Som hotellgäst får du alltså alltid tillgång till poolen. Externa besökare kan vid lugnare dagar välkomnas upp på takterrassen för ett glas vin i baren men tillåts tyvärr inte bada i poolen.";
const packageRule = " Vår erbjuder även dagspaket där poolen är öppen även för externa besökare under utvalda dagar.";
const page = (url, heading, body) => `<head><link rel="canonical" href="${url}"></head><body><h1>${heading}</h1>${body}</body>`;
const poolPage = text => page(primary, "ROOFTOP POOL", `<p>07.00–21.00</p><h3>Är poolen öppen för alla?</h3><p>${text}</p>`);
const faqPage = page(faq, "Vanliga frågor inför besöket",
  "<h2>Kan vi bada i poolen utan att bo på hotellet?</h2><p>Nej. Poolen är enbart till för gäster som bor på hotellet.</p>");
const parse = (main, support) => parseRegistered(venue, main, main, today, current, undefined, undefined, support);

test("Winery retires old public timetable and Daycation booking, without closing hotel guest pool or promising package inventory", () => {
  const ordinary = parse(poolPage(poolRule), faqPage).sections[0];
  const packages = parse(poolPage(poolRule + packageRule), faqPage).sections[0];
  for (const section of [ordinary, packages]) {
    assert.equal(section.reservationOnly, true);
    assert.deepEqual(section.hours, []);
    assert.deepEqual(section.booking, []);
    assert.equal(section.closure, undefined);
    assert.equal(section.sources.hours.checkedAt, "");
    assert.equal(section.sources.booking.checkedAt, current);
    assert.ok(section.visit.links.some(({ url }) => url === faq));
    assert.ok(section.visit.notes.some(note => /barbesök ger inte tillgång till poolen/u.test(note)));
  }
  assert.equal(ordinary.visit.notes.length, 1);
  assert.match(packages.visit.notes[1], /Tillgängliga datum och badtider för dagspaket är inte bekräftade/u);
  assert.throws(() => parse(poolPage(poolRule + " Direktinsläpp säljs nu till alla."), faqPage), /Unconfirmed Winery/u);
  assert.throws(() => parse(poolPage(poolRule), faqPage.replace(faq, primary)), /Unconfirmed Winery/u);
});

test("Winery importer preserves last-good state without restamp until both negative policy sources verify", async () => {
  const prior = parse(poolPage(poolRule), faqPage);
  const old = prior.sections[0];
  const source = { url: "https://www.thewineryhotel.se/erbjudanden/winery-daycation", checkedAt: last };
  old.hours = [{ label: "Legacy swim", kind: "swim", week: Array(7).fill([{ start: 540, end: 1020 }]), notes: [], source }];
  old.sources.hours = source;
  old.booking = [{ title: "Legacy Daycation", url: source.url }];
  old.sources.booking = source;
  const collect = (main, support) => importRegistered(async url => {
    if (url === primary && main !== undefined) return main;
    if (url === faq && support !== undefined) return support;
    throw new Error("HTTP 503");
  }, async (_name, run) => { try { return await run(); } catch { return undefined; } },
  { facilities: [prior] }, current, today);
  const section = result => result.find(f => f.id === venue.id).sections[0];

  for (const [main, support] of [[undefined, faqPage], ["", faqPage], [poolPage(poolRule), undefined],
    [poolPage(poolRule), faqPage.replace("Nej.", "Ja.")]]) {
    const retained = section(await collect(main, support));
    assert.deepEqual(retained.hours, old.hours);
    assert.deepEqual(retained.sources.hours, source);
    assert.deepEqual(retained.booking, old.booking);
    assert.deepEqual(retained.sources.booking, source);
  }
  const corrected = section(await collect(poolPage(poolRule + packageRule), faqPage));
  assert.deepEqual(corrected.hours, []);
  assert.deepEqual(corrected.booking, []);
  assert.equal(corrected.closure, undefined);
  assert.equal(corrected.sources.booking.checkedAt, current);
});
