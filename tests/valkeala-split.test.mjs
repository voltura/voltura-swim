import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";

test("Valkeala adds only the exact lakeside sauna and preserves the current hall", () => {
  const snapshot = structuredClone(seed);
  const venue = snapshot.facilities.find(f => f.id === "fi-valkealatalon-uimahalli");
  const sauna = venue.sections.pop();
  venue.sections[0].visit.notes.push("newer review");
  const hall = structuredClone(venue.sections[0]);
  const changed = structuredClone(seed);
  changed.facilities.find(f => f.id === venue.id).sections[1].address = "Other venue";
  assert.equal(addReviewedVenues(snapshot, changed), false);
  assert.deepEqual(venue.sections, [hall]);
  assert.equal(addReviewedVenues(snapshot, seed), true);
  assert.deepEqual(venue.sections, [hall, sauna]);
  assert.equal(addReviewedVenues(snapshot, seed), false);
});
