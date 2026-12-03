import assert from "node:assert/strict";
import test from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";

test("a summer-only statement closes only the reviewed outdoor pool in winter", () => {
  const url = "https://example.se/simhall";
  const evidence = "Utomhusbadet är endast öppet på sommaren.";
  const venue = { id: "summer-pool", name: "Utebad", url, format: "factsOnly", environment: "outdoor", outdoorSummerOnly: evidence };
  const html = "<main><p>" + evidence + "</p></main>";
  const read = (today, page = html, settings = venue) => parseRegistered(settings, page, page, today, today + "T10:00:00Z").sections[0];
  assert.deepEqual(read("2026-12-03").closure, { from: "2026-12-03", to: "2026-12-10", text: "Stängt för säsongen", url });
  assert.equal(read("2026-03-29").closure.to, "2026-03-31");
  assert.equal(read("2026-06-03").closure, undefined);
  assert.equal(read("2026-12-03", "<main><p>Välkommen på bad.</p></main>").closure, undefined);
  assert.equal(read("2026-12-03", html, { ...venue, environment: "indoor" }).closure, undefined);
});
