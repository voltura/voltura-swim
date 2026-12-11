import test from "node:test";
import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { pageVenueIdentity } from "../scripts/danish-42-identity.mjs";

// Venue identity gate (PR #102, Isaac): refreshed hours, facts and
// prices for a Danish-42 venue apply only when the source proves it is
// this venue. Fixtures are minimal scrubbed fragments, never page dumps.
const now = new Date("2026-12-11T13:00:00.000Z");
const oldStamp = "2026-12-01T00:00:00.000Z";
const reviewedStamp = "2026-12-11T12:00:00.000Z";
// Helle Hallen's complete published timetable (danish-42-pool-hours.mjs
// verifies every interval, so the fixture page must carry all of it).
const phrases = "24., 26. og 31. dec.: Lukket. 27. 28. 29. &amp; 30. dec.: Åbent alle dage fra 14.00-16.00 " +
  "tirsdag kl. 19:00 - 21:00 torsdag kl. 19:00 - 21:00 lørdag kl. 10:00 - 12:00 " +
  "søndag kl. 10:00 - 12:00 søndag kl. 14:00 - 16:00";
const page = body => async () => new Response(`<html><body>${body}</body></html>`,
  { status: 200, headers: { "content-type": "text/html" } });

// Official Helle source captured 11 Dec 2026. Runtime-irrelevant scripts/comments were removed; the edition fingerprint is unchanged.
const reviewedHelle = gunzipSync(await readFile(new URL("./fixtures/dk-helle-audit-edition.html.gz", import.meta.url))).toString("utf8");

async function catalogue() {
  return JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
}

// Candidate = last-good Helle Hallen with old stamps; reviewed seed =
// newer hours stamp, a flipped fact, a new price and a new visit note.
async function scenario(mutateReviewed) {
  const seed = await catalogue();
  const facility = structuredClone(seed.facilities.find(f => f.id === "dk-helle-hallen"));
  const section = facility.sections[0];
  section.sources.hours.checkedAt = oldStamp;
  section.sources.visit.checkedAt = oldStamp;
  section.amenities.sauna = { available: true, source: { url: section.website, checkedAt: oldStamp } };
  section.admission = [{ ...section.admission[0], checkedAt: oldStamp, prices: ["Voksen: 55 kr"] }];
  const reviewedFacility = structuredClone(facility);
  const reviewed = reviewedFacility.sections[0];
  reviewed.sources.hours.checkedAt = reviewedStamp;
  reviewed.sources.visit.checkedAt = reviewedStamp;
  reviewed.amenities.sauna = { available: false, source: { url: section.website, checkedAt: reviewedStamp } };
  reviewed.admission = [{ ...section.admission[0], checkedAt: reviewedStamp, prices: ["Voksen: 999 kr"] }];
  reviewed.visit = { ...reviewed.visit, notes: [...reviewed.visit.notes, "Identity gate test note"] };
  mutateReviewed?.(reviewedFacility, reviewed);
  return {
    snapshot: { ...seed, facilities: [facility] },
    reviewedSeed: { ...seed, facilities: [reviewedFacility] },
    before: structuredClone(section),
  };
}

test("danish 42 identity: mismatch applies nothing - hours, facts, prices and last-good timestamp intact", async () => {
  // Seed data filed under Helle's id but naming another venue, and a
  // live page that mentions "Helle" without proving it is Helle Hallen
  // (no full name, no programme word, no address). The adapter's own
  // first-word check would pass this page; the gate must not.
  const { snapshot, reviewedSeed, before } = await scenario((facility, section) => {
    facility.name = "Varde Svømmehal";
    section.name = "Varde Svømmehal";
    section.address = "Andenvej 1, 6800 Varde";
  });
  const reports = [];
  const result = await refreshNordicCatalogue(snapshot, {
    now, reviewedSeed, fetchImpl: page(`<p>Helle kommune svømning</p><p>${phrases}</p>`),
    report: message => reports.push(message),
  });
  const after = result.facilities[0].sections[0];
  assert.deepEqual(after.hours, before.hours);
  assert.equal(after.sources.hours.checkedAt, oldStamp);
  assert.deepEqual(after.admission, before.admission);
  assert.deepEqual(after.amenities.sauna, before.amenities.sauna);
  assert.deepEqual(after.visit.notes, before.visit.notes);
  assert.ok(reports.some(message => message.includes("identity")), reports.join("\n"));
});

test("danish 42 identity: match applies hours, facts and prices normally", async () => {
  const { snapshot, reviewedSeed } = await scenario();
  const result = await refreshNordicCatalogue(snapshot, {
    now, reviewedSeed,
    fetchImpl: async () => new Response(reviewedHelle, {headers: {"content-type": "text/html"}}),
    report: () => {},
  });
  const after = result.facilities[0].sections[0];
  assert.equal(after.sources.hours.checkedAt, now.toISOString()); // live refresh applied
  assert.deepEqual(after.admission[0].prices, ["Voksen: 999 kr"]);
  assert.equal(after.amenities.sauna.available, false);
  assert.ok(after.visit.notes.includes("Identity gate test note"));
});

test("danish 42 identity: verified closure preserved across seed merge and live refresh", async () => {
  const { snapshot, reviewedSeed } = await scenario((facility, section) => {
    // Reviewed seed tries to open the verified-closed Christmas dates.
    section.exceptions = [{ from: "2026-12-24", to: "2026-12-26", kind: "swim",
      intervals: [{ start: 600, end: 720 }] }];
  });
  snapshot.facilities[0].sections[0].exceptions = [
    { from: "2026-12-24", to: "2026-12-26", kind: "swim", intervals: [] },
  ];
  const result = await refreshNordicCatalogue(snapshot, {
    now, reviewedSeed,
    fetchImpl: page(`<h1>Helle Hallen</h1><p>${phrases}</p>`),
    report: () => {},
  });
  const after = result.facilities[0].sections[0];
  assert.ok(after.exceptions.some(entry =>
    entry.from === "2026-12-24" && entry.to === "2026-12-26" && entry.intervals?.length === 0),
    JSON.stringify(after.exceptions));
  assert.ok(!after.exceptions.some(entry => entry.intervals?.length > 0 &&
    entry.from <= "2026-12-26" && entry.to >= "2026-12-24"),
    "no refreshed exception may open the verified closure");
});

test("danish 42 identity: page evidence tiers", async () => {
  const seed = await catalogue();
  const helle = seed.facilities.find(f => f.id === "dk-helle-hallen");
  const thy = seed.facilities.find(f => f.id === "dk-thyhallens-svoemmecenter");
  const toender = seed.facilities.find(f => f.id === "dk-toender-svoemmehal");
  assert.ok(pageVenueIdentity("<title>Helle Hallen - åbningstider</title>", helle));
  assert.ok(pageVenueIdentity("<p>Helle</p><p>Vrenderupvej 40C</p>", helle));
  assert.ok(pageVenueIdentity("<p>Helle</p><p>6818 Årre</p>", helle));
  // Operator brand + own address (Thyhallens Svømmecenter / Thyhallen).
  assert.ok(pageVenueIdentity("<p>Thyhallen</p><p>Lerpyttervej 50, 7700 Thisted</p>", thy));
  // ASCII-folded printing of the full name.
  assert.ok(pageVenueIdentity("<h1>Toender Svoemmehal</h1>", toender));
  // Wrong venue, parent page without the venue, and the bare town /
  // first word alone prove nothing.
  assert.equal(pageVenueIdentity("<h1>Varde Svømmehal</h1><p>Lerpøtvej 55, 6800 Varde</p>", helle), undefined);
  assert.equal(pageVenueIdentity("<h1>Svømmehaller i kommunen</h1><p>Åbningstider</p>", helle), undefined);
  assert.equal(pageVenueIdentity("<p>Helle kommune</p>", helle), undefined);
  assert.equal(pageVenueIdentity("", helle), undefined);
});

test("danish 42 identity: gate is restricted to the 42 cohort", async () => {
  const seed = await catalogue();
  const facility = structuredClone(seed.facilities.find(f => f.id === "dk-naeshoejskolens-svoemmehal"));
  const reviewedFacility = structuredClone(facility);
  facility.sections[0].admission = [{ ...facility.sections[0].admission[0],
    checkedAt: oldStamp, prices: ["Voksen: 1 kr"] }];
  reviewedFacility.name = "Et Andet Navn";
  reviewedFacility.sections[0].name = "Et Andet Navn";
  reviewedFacility.sections[0].address = "Andenvej 1, 8000 Aarhus C";
  reviewedFacility.sections[0].admission = [{ ...facility.sections[0].admission[0],
    checkedAt: reviewedStamp, prices: ["Voksen: 999 kr"] }];
  const offline = async () => { throw new Error("offline"); };
  const result = await refreshNordicCatalogue({ ...seed, facilities: [facility] }, {
    now, reviewedSeed: { ...seed, facilities: [reviewedFacility] },
    fetchImpl: offline, report: () => {},
  });
  // This audit does not start publishing reviewed admission outside the cohort.
  assert.deepEqual(result.facilities[0].sections[0].admission[0].prices, ["Voksen: 1 kr"]);
});
