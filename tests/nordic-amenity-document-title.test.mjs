import test from "node:test";
import assert from "node:assert/strict";
import { applyAmenityPage } from "../scripts/nordic-amenity-pages.mjs";

test("inline icon labels cannot change the document identity or confirm a filter", () => {
  const page = { sectionId: "is-bath", url: "https://example.org/bath", title: "Laug",
    proof: { sauna: "Gufubað", cafe: "Kaffihús", gym: "Líkamsrækt" } };
  const section = { id: page.sectionId, amenities: {} };
  const apply = html => applyAmenityPage(page, section, html, "2026-12-12T11:00:00Z");
  const content = "<main><svg><title>Kaffihús</title><desc>Líkamsrækt</desc></svg><p>Gufubað</p></main>";
  assert.throws(() => apply("<title>La</title><title>ug</title>" + content));
  assert.throws(() => apply("<svg><title>Laug</title></svg>" + content));
  assert.throws(() => apply("<title>Other</title>" + content));
  apply("<title>Laug</title>" + content);
  assert.equal(section.amenities.sauna.available, true);
  assert.deepEqual(Object.keys(section.amenities), ["sauna"]);
});
