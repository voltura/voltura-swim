import assert from "node:assert/strict";
import reviews from "../../data/nordic-launch-reviews.json" with { type: "json" };
import { marketInventoryDigest } from "../../scripts/market-catalogue.mjs";

// A replay may target the immutable 216-venue release that supplied these
// fixtures or the current national review. Check identities and assignments.
const december8 = "30a8ecbbc3a1171fc2bafd4b21791aa8150215e10090ae3fa214ae22bff8e5ef";

export function assertNorwegianReplay(catalogue) {
  assert.equal(catalogue.market, "no");
  assert.ok([december8, reviews.no.inventorySha256].includes(marketInventoryDigest(catalogue)),
    "Unexpected Norwegian replay inventory");
}
