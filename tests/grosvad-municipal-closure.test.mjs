import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availability } from "../src/availability.ts";
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { grosvadClosureUrl as municipalUrl, grosvadId as id } from "../scripts/grosvad-municipal-closure.mjs";

registerHooks({ resolve(s, c, next) {
  return next(c.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(s) ? s + ".ts" : s, c);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const venue = registry.find(v => v.id === id);
const heading = "Actic Grosvad Finspångs simhall, gym och bowlinghall stängs tills vidare";
const proof = "Efter platsbesök av byggnadskonstruktör på Actic Grosvad Finspång har beslut fattats om att stänga simhallen, gymmet och bowlinghallen i väntan på vidare utredning.";
const municipal = `<head><link rel="canonical" href="${municipalUrl}"></head><main><h1>${heading}</h1>
<p>Publicerad: 4 december 2026, kl. 18:19.</p><p>${proof} Idrottshallen Aluceum påverkas inte.</p></main>`;
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const ordinary = `<main><h2>Actic Grosvad</h2>${["Bad", "Äventyrsbad", "Gym"].map(label =>
  `<ul class="list-opening-hours"><li><span>${label}</span></li>${days.map(day => `<li>${day} 08:00–16:00</li>`).join("")}</ul>`).join("")}</main>`;
const facts = "<main><h1>Actic Grosvad</h1></main>";
const today = "2026-12-11";
const first = today + "T10:00:00Z";
const next = today + "T11:00:00Z";
const unpack = facilities => facilities.find(facility => facility.id === id);
const at = (facility, stamp) => availability(facility, new Date(stamp), true, facility.sections, { date: today, minute: 720 });
const collect = (pages, stamp, prior, date = today) => importRegistered(async url => {
  if (!pages.has(url)) throw new Error("HTTP 503");
  const content = pages.get(url);
  if (content instanceof Error) throw content;
  return content;
}, async (_name, run) => { try { return await run(); } catch { return undefined; } },
prior && { facilities: [prior] }, stamp, date);
const operatorPages = [[venue.hoursUrl, ordinary], [venue.factsUrl, facts]];

test("Grosvad shows the confirmed minimum closure duration without expiring the closure", async () => {
  const support = venue.visitPages[0];
  const note = support.rules[0].text;
  const update = "<main><p>Utredningen pågår under december månad 2026 samt första kvartalet 2027. Under den perioden kommer lokalerna vara stängda. Vi återkommer med mer information under utredningens gång.</p></main>";
  const pages = new Map([...operatorPages, [municipalUrl, municipal], [support.url, update]]);
  const initial = unpack(await collect(pages, first));
  assert.ok(initial.sections[0].visit.notes.includes(note));
  assert.ok(initial.sections[0].visit.links.some(link => link.url === support.url));
  assert.equal(initial.sections[0].closure.to, undefined);
  const failed = new Map(pages);
  failed.delete(support.url);
  const retained = unpack(await collect(failed, next, initial));
  assert.ok(retained.sections[0].visit.notes.includes(note));
  const april = unpack(await collect(pages, "2027-04-01T10:00:00Z", initial, "2027-04-01"));
  assert.ok(!april.sections[0].visit.notes.includes(note));
  assert.equal(april.sections[0].closure.to, undefined);
  assert.deepEqual(april.sections[0].hours, []);
});

test("Arena Grosvad municipal closure precedes old Actic swim and gym hours, with no reopening date", async () => {
  const section = parseRegistered(venue, ordinary, facts, today, first, undefined, undefined, municipal).sections[0];
  assert.deepEqual(section.closure, {
    from: "2026-12-04", url: municipalUrl, text: "Badet och gymmet är stängda tills vidare.",
    unavailableAmenities: venue.closureUnavailableAmenities,
  });
  assert.equal(section.sources.hours.checkedAt, first);
  assert.deepEqual(section.hours, []);
  assert.deepEqual(section.exceptions, []);
  // Closure evidence still succeeds if the obsolete Actic source is unavailable.
  const verified = unpack(await collect(new Map([[municipalUrl, municipal]]), first));
  assert.deepEqual(verified.sections[0].closure, section.closure);
  assert.equal(at(verified, first).kind, "closed");
  assert.deepEqual(findFacilities([verified], { ...initialFilters(), plan: { date: today, minute: 720, duration: 30 } },
    "name", undefined, new Date(first), true), []);
});

test("Arena Grosvad municipal loss or ambiguous 200 preserves last-good but never reopens via Actic", async () => {
  const closed = parseRegistered(venue, ordinary, facts, today, first, undefined, undefined, municipal);
  const old = closed.sections[0];
  const variants = [new DOMException("cancelled", "AbortError"), "", municipal.replace(proof, "Öppettider uppdateras."),
    municipal.replace("</main>", "<p>Simhallen öppnar igen enligt nytt besked.</p></main>"), municipal.replace(municipalUrl, venue.url)];
  for (const result of await Promise.all(variants.map(value =>
    collect(new Map([...operatorPages, [municipalUrl, value]]), next, closed)))) {
    const facility = unpack(result);
    assert.deepEqual(facility.sections[0].closure, old.closure);
    assert.equal(facility.sections[0].sources.hours.checkedAt, first);
    assert.notEqual(at(facility, next).kind, "open");
  }
  const fallbackWhenNoClosure = structuredClone(closed);
  const unguarded = fallbackWhenNoClosure.sections[0];
  delete unguarded.closure;
  unguarded.sources.hours = { url: venue.hoursUrl, checkedAt: first };
  unguarded.hours = [{ kind: "swim", label: "Legacy Actic public hours", notes: [],
    week: Array(7).fill([{ start: 480, end: 960 }]), source: unguarded.sources.hours }];
  assert.equal(at(fallbackWhenNoClosure, next).kind, "open");
  const unconfirmed = unpack(await collect(new Map(operatorPages), next, fallbackWhenNoClosure));
  assert.equal(unconfirmed.sections[0].closure, undefined);
  assert.equal(unconfirmed.sections[0].sources.hours.checkedAt, "");
  assert.equal(at(unconfirmed, next).kind, "unconfirmed");
});
