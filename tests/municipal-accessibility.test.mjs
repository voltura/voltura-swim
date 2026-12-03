import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { applyAccessibilityGuide, sitevisionAccessibility } from "../scripts/municipal-accessibility.mjs";

test("municipal access pages distinguish actual adaptations, mixed entrance access and a withdrawn lift", () => {
  const source = "https://example.se/pontusbadet";
  const page = body => load("<title>Pontusbadet - Luleå kommun</title><main>" + body + "</main>");
  const heading = "<h3>Tillgänglighet på Pontusbadet</h3>";
  const barrier = "<p>Ramp finns vid entré Bastugatan. Ramp saknas vid entré Skomakargatan.</p>";
  const lift = "<p>Lift vid bassäng.</p>";
  const active = sitevisionAccessibility(page(heading + barrier + lift), "Pontusbadet");
  assert.match(active.description, /Ramp saknas vid entré Skomakargatan.*Lift vid bassäng\./u);
  const old = { amenities: {} };
  applyAccessibilityGuide(old, undefined, source, "2026-12-03T11:00:00Z", active);
  const other = sitevisionAccessibility(page(heading + lift), "Gammelstads badhus");
  assert.equal(other, undefined);
  const failed = { amenities: {} };
  applyAccessibilityGuide(failed, old, source, "2026-12-03T12:00:00Z", other);
  assert.deepEqual(failed, old);
  const withdrawn = sitevisionAccessibility(page(heading + barrier + "<p>Lift vid bassäng saknas.</p><h3>Annat bad</h3>" + lift), "Pontusbadet");
  applyAccessibilityGuide(failed, old, source, "2026-12-03T13:00:00Z", withdrawn);
  assert.deepEqual(failed.amenities, {});
  assert.deepEqual(failed.visit, { notes: [], links: [] });
});
