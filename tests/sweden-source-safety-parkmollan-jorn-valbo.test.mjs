import test from "node:test";
import assert from "node:assert/strict";
import venues from "../data/registered-venues.json" with { type: "json" };
import accessibility from "../data/accessibility-sources.json" with { type: "json" };
import reviewedPhotos from "../data/reviewed-photos.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { gallery, facilityThumbnails } from "../src/photos.ts";

const byId = id => venues.find(venue => venue.id === id);
const today = "2026-12-14";
const stamp = today + "T00:26:00Z";
const later = today + "T01:26:00Z";
const tolerate = async (_label, fn) => { try { return await fn(); } catch { return undefined; } };
const no = async () => { throw Error("offline"); };

test("Parkmöllan withdraws the contradictory Barkgatan lift claim, including on outage", async () => {
  const v = byId("trampoolin-parkmollan");
  const source = accessibility[v.id];
  const html = '<main><h1>Simskola i Malmö, Friskis &amp; Svettis Parkmöllan</h1><p>Hyr hela bassängen</p>'
    + '<ul class="fusion-checklist-1"><li><p>Friisgatan 45, Malmö (ingång för dig med barnvagn hiss en våning ner)</p></li>'
    + '<li><p>Barkgatan 24, Malmö, en våning ner via trappa.</p></li></ul>'
    + '<ul class="fusion-checklist-3"><li>Barkgatan 24, Malmö, en våning ner med hiss.</li></ul></main>';
  const fetcher = async url => url === v.url ? html : no();
  const prior = parseRegistered(v, html, html, today, stamp);
  const old = prior.sections[0];
  const previousClaim = "Tillgänglighet – Bassängen nås med hiss en våning ner från Barkgatan 24.";
  old.amenities.accessible = { available: true, source: { url: v.url, checkedAt: stamp } };
  old.visit.notes.push(previousClaim, "A distinct retained visitor detail");
  const run = async (before, get) => {
    const merged = (await importRegistered(get, tolerate, { facilities: [before] }, later, today)).find(f => f.id === v.id);
    await refreshReviewedAccessibility([merged], accessibility, new Map([[v.id,before.sections[0]]]), get, tolerate, later);
    return merged;
  };
  const lost = (await run(prior, no)).sections[0];
  assert.equal(lost.amenities.accessible?.available ?? null, null);
  assert.ok(!lost.visit.notes.includes(previousClaim));
  assert.ok(lost.visit.notes.includes("A distinct retained visitor detail"));
  assert.deepEqual(lost.booking, old.booking);
  assert.deepEqual(lost.hours, old.hours);
  const current = await run(prior, fetcher);
  assert.deepEqual(current.sections[0].amenities.accessible, { available: null, source: { url: v.url, checkedAt: later } });
  assert.ok(current.sections[0].visit.notes.includes("Tillgänglighet – " + source.summary));
  assert.deepEqual((await run(current, no)).sections[0].amenities.accessible, current.sections[0].amenities.accessible);
  const otherProof = structuredClone(prior);
  otherProof.sections[0].amenities.accessible.source.url = "https://example.test/alternative-verified-guide";
  assert.deepEqual((await run(otherProof, no)).sections[0].amenities.accessible, otherProof.sections[0].amenities.accessible);
});

test("Jörn does not roll an undated weekly grid into a new annual edition", () => {
  const v = byId("jorns-badhus");
  const html = "<main><p>Jörns bad &amp; sport</p><p>Måndag: Allmäntbad kl. 15–19</p><p>Tisdag: Allmäntbad kl. 15–19</p><p>Fredag: Allmäntbad kl. 15–19</p></main>";
  const facts = "<main><p>16 meter lång simbassäng</p></main>";
  const previous = parseRegistered(v, html, facts, today, stamp).sections[0];
  assert.equal(previous.hours[0].validTo, "2026-12-31");
  assert.deepEqual(previous.hours[0].week[0], [{ start: 900, end: 1140 }]);
  assert.equal(previous.sources.hours.url, "https://jorn.se/idrott/");
  const renewed = parseRegistered(v, html, facts, "2027-01-04", "2027-01-04T00:26:00Z", undefined, previous).sections[0];
  assert.deepEqual(renewed.hours, []);
  assert.equal(renewed.sources.hours.checkedAt, "");
  assert.equal(renewed.closure, undefined);
});

test("Valbo keeps its existing outdoor cover when adding a credited archive image", () => {
  const original = { url: "https://example.test/valbo.jpg", source: "https://example.test/valbo", caption: "Valbobadets utomhuspool", cover: true };
  const facility = { id: "valbobadet", sections: [{ id: "valbobadet-utomhus", photos: [original] }, { id: "valbobadet-inomhus", photos: [] }] };
  const cover = facilityThumbnails([facility]);
  assert.equal(applyReviewedPhotos([facility]), 1);
  assert.deepEqual(facilityThumbnails([facility]), cover);
  const additions = reviewedPhotos["valbobadet-utomhus"];
  assert.equal(additions.length, 1);
  assert.deepEqual(gallery(facility), [original, additions[0]]);
  assert.equal(additions[0].cover, false);
  assert.equal(additions[0].license.name, "CC BY 2.5");
  assert.equal(facility.sections[1].photos.length, 0);
});
