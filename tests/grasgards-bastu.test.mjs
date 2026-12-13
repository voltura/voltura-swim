import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import { parseRegistered } from "../scripts/registered.mjs";
import { grasgardsBastuUrl, grasgardsGuestUrl } from "../scripts/grasgards-bastu.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { facilityThumbnails, gallery } from "../src/photos.ts";
import { availability } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";
import { registerHooks } from "node:module";
import registry from "../data/registered-venues.json" with { type: "json" };
import admission from "../data/admission-sources.json" with { type: "json" };

registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier)) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { findFacilities, initialFilters } = await import("../src/directory.ts");

const id = "grasgards-bastu";
const venue = registry.find(item => item.id === id);
const today = "2026-12-19";
const stamp = today + "T12:00:00Z";
const later = today + "T12:30:00Z";
const doc = (url, html) => '<html><head><meta property="og:url" content="' + url + '"></head><body>' + html + '</body></html>';
const title = "<section><h1>Välkommen till Ölands äldsta badhus.</h1></section>";
const session = (women = "14:30-17:00", men = "17:00-19:30") =>
  "<h3>Öppettider</h3><p>Damer: lördagar " + women + "</p><p>Herrar: lördagar " + men + "</p>";
const homepage = doc(grasgardsBastuUrl, title + "<section>" + session() + "</section>");
const gate = "<p>Medlemskap är obligatoriskt. Tillfälliga gäster betalar 100 kr för ett bastubad och behöver inte betala medlemsavgift om besöket begränsas till ett bastubad per år (fler besök kräver medlemskap).</p>";
const fees = text => doc(grasgardsGuestUrl, "<section><h1>Medlemskap, badavgifter &amp; städning</h1>" + text + "</section>");
const admissionRows = "<p>Engångsavgift 60 kr</p><p>Tillfällig gäst 100 kr (ett besök per år, vid fler besök krävs medlemskap)</p>";
const proof = fees(gate + admissionRows);
const build = (opening, guest, prior, at = stamp) => parseRegistered(venue, opening, opening, today, at, undefined, prior, guest);

test("Gräsgårds publishes two non-overlapping Saturday sauna sessions only with explicit casual-guest access", () => {
  const facility = build(homepage, proof);
  const section = facility.sections[0];
  assert.deepEqual(section.hours.map(group => [group.label, group.kind, group.week[5]]), [
    ["Bastu – damer", "entry", [{ start: 870, end: 1020 }]],
    ["Bastu – herrar", "entry", [{ start: 1020, end: 1170 }]],
  ]);
  assert(section.hours.every(group => group.week.every((day, i) => i === 5 || day.length === 0)));
  assert.match(section.visit.notes.join(" "), /en gång per år/);
  assert(!section.reservationOnly);
  const when = new Date(today + "T14:00:00Z");
  assert.notEqual(availability(facility, when, true).kind, "open");
  assert.deepEqual(findFacilities([facility], { ...initialFilters(), plan: { date: today, minute: 900, duration: 30 } }, "availability", undefined, when, true), []);
  assert(section.hours.every(h => h.kind === "entry"));
  assert.deepEqual(section.pools, []);
  const outage = build(homepage, undefined, section, later).sections[0];
  assert.deepEqual(outage.hours, section.hours);
  assert.equal(outage.sources.hours.checkedAt, stamp);
  const closed = build(homepage, fees("<p>Medlemskap är obligatoriskt.</p>"), section, later).sections[0];
  assert.deepEqual(closed.hours, []);
  assert.equal(closed.sources.hours.checkedAt, "");
  const changed = doc(grasgardsBastuUrl, title + "<section>" + session("14:00-17:30") + "</section>");
  assert.deepEqual(build(changed, proof).sections[0].hours, []);
  assert.deepEqual(build(changed, undefined, section, later).sections[0].hours, []);
  const duplicate = doc(grasgardsBastuUrl, title + "<section>" + session() + "<p>Damer: lördagar 13:00-16:00</p></section>");
  assert.deepEqual(build(duplicate, proof).sections[0].hours, []);
  assert.throws(() => build(homepage.replace(grasgardsBastuUrl, "https://example.com/"), proof), /Unrecognized/);
});

test("Gräsgårds uses only the casual-guest fare plus an exact credited gallery cover", async () => {
  const f = build(homepage, proof);
  const section = f.sections[0];
  await refreshAdmission([f], admission, new Map(), async url => {
    assert.equal(url, grasgardsGuestUrl);
    assert.equal(load(proof)("head meta[property='og:url']").attr("content"), url);
    return proof;
  }, async (_url, run) => run(), stamp, today);
  assert.deepEqual(section.admission[0].prices, ["Tillfällig gäst 100 kr (ett besök per år, vid fler besök krävs medlemskap)"]);
  applyReviewedPhotos([f]);
  const [photo] = gallery(f);
  assert.equal(photo.publisher, "Gräsgård / Wikimedia Commons");
  assert.equal(photo.license.name, "CC BY-SA 4.0");
  assert.equal(facilityThumbnails([f]).get(id).url, photo.url);
  assert(isCatalogue({ version: 1, generatedAt: stamp, directories: [], facilities: [f] }));
  const previous = new Map([[id, structuredClone(section)]]);
  for (const html of [proof.replace(grasgardsGuestUrl, "https://example.com/"), fees(admissionRows), proof.replace("betalar 100 kr", "betalar 120 kr")]) {
    await refreshAdmission([f], admission, previous, async () => html, async (_key, run) => {
      try { return await run(); } catch { return undefined; }
    }, later, today);
    assert.deepEqual(section.admission[0].prices, []);
    assert.equal(section.admission[0].checkedAt, stamp);
  }
});
