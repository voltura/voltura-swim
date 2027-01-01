import test from "node:test";
import assert from "node:assert/strict";
import { saunaDocument, saunaHours, saunaTimetableKey } from "../scripts/fi-sauna-hours.mjs";
import { saunaReviews } from "../scripts/fi-reviewed-sauna-hours.mjs";

const review = saunaReviews.find(row => row.id === "fi-rauha-sauna-lounge-pori");
const now = "2026-12-31T23:34:12.907Z";
const current = { url: review.url, checkedAt: now };
const predecessor = { url: review.before, checkedAt: "2026-12-31T19:46:03.692Z" };
const doc = '<title>Dedicated sauna hours</title><article>Reviewed current timetable</article>';
const route = saunaHours({ ...review, proof: saunaDocument(doc).digest });

test("Rauha dedicated hours migrate the exact former admission-page programme only", () => {
  const replacement = route.parse(doc, current, review.id);
  const old = {
    id: review.id, name: review.name, website: review.website, environment: review.environment,
    hours: replacement.hours.map(hour => ({ ...hour, source: predecessor })),
    exceptions: replacement.exceptions, sources: { hours: predecessor },
    admission: [{ title: "Independent sauna rate", url: review.website, prices: ["14 €"], terms: [] }],
    amenities: { cafe: { available: true, source: predecessor } },
  };
  const facility = { id: review.id, municipalityCode: review.code, sections: [old] };
  assert.equal(saunaTimetableKey(old), review.prior);
  assert.equal(route.matches(facility, old), true);
  assert.equal(route.ownsPrevious(old, replacement, new Date(now)), true);
  const applied = { ...old, ...replacement, sources: { hours: current } };
  assert.equal(route.matches(facility, applied), true);
  assert.equal(route.ownsPrevious(applied, replacement, new Date(now)), true);
  assert.deepEqual(applied.admission, old.admission);
  assert.deepEqual(applied.amenities, old.amenities);
  assert.deepEqual(replacement.hours[0].week[1], [{ start: 420, end: 600 }, { start: 900, end: 1320 }]);
  assert.deepEqual(replacement.exceptions.find(e => e.from === "2027-01-01").intervals,
    [{ start: 0, end: 30 }, { start: 720, end: 1380 }]);
  assert.ok(replacement.hours[1].week.every(day => day === null));
  assert.equal(route.matches(facility, { ...old, website: review.url }), false);
  assert.equal(route.matches(facility, { ...old, sources: { hours: { url: "https://example.invalid/" } } }), false);
  const independent = structuredClone(old);
  independent.exceptions[1].intervals[1].end = 1300;
  assert.equal(route.ownsPrevious(independent, replacement, new Date(now)), false);
  assert.throws(() => route.parse(doc, predecessor, review.id));
  assert.throws(() => route.parse(doc + "<p>Sauna suljettu</p>", current, review.id));
});
