import test from "node:test";
import assert from "node:assert/strict";
import { visitorAmenities } from "../scripts/visitor-amenities.mjs";

test("facility café service and relax-area prose require an explicit offer", () => {
  const café = "Om du blir hungrig finns det möjlighet att köpa mat och dryck från vårt café.";
  assert.equal(visitorAmenities([café]).cafe?.available, true);
  assert.equal(visitorAmenities(["Kafeterian är öppen 10.00-18.00 alla dagar då badet håller öppet."]).cafe?.available, true);
  assert.equal(visitorAmenities(["Välkommen till vår fina relaxavdelning."]).relaxArea?.available, true);
  assert.deepEqual(visitorAmenities(["Kafeterian vid fotbollsplanen", "Vår fina relaxavdelning är tillfälligt stängd."]), {});
});
