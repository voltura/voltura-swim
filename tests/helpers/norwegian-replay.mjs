import assert from "node:assert/strict";
import reviews from "../../data/nordic-launch-reviews.json" with { type: "json" };
import { marketInventoryDigest } from "../../scripts/market-catalogue.mjs";

// A replay may target the immutable 216-venue release that supplied these
// fixtures or the current national review. Check identities and assignments.
const december31Seventh = "990b242bbbe7adcee6ad0e7574b28a7f75f438415686d99e58a737567c6044a4";
const december31Sixth = "66a27f98bebce6276f118609846349597cbec9e3743a8e650a470fe447635722";
const december31Fifth = "ca3f1b43bd05117123536a2848c6d63f0a7c96e724fc4df529a9dd8a4264f50f";
const december31Fourth = "4666dc4490fd0d16c3515654be722403a6f5161bf329adb1f0bb2f24703eeddd";
const december31Third = "1fcbbce3a2d124777e3d12c4fdbeba76f74eeb580fae7085d84bf6d607ec31ec";
const december31Second = "43b1d94581ec071cedf0da14ddfd60a7f3a278b0b8353f3114afca68f4b04fa7";
const december31First = "1f249b3933a9d7181f4897af443f9d1d6e565a5c37429d890fff1d4fea4f3140";
const december12 = "d796c3548d246dc77521f02b1bf813cecd4a9be57dc6d1be57ccb0f2fa5a9a2c";
const december8 = "30a8ecbbc3a1171fc2bafd4b21791aa8150215e10090ae3fa214ae22bff8e5ef";

export function assertNorwegianReplay(catalogue) {
  assert.equal(catalogue.market, "no");
  assert.ok([december8, december12, december31First, december31Second, december31Third, december31Fourth, december31Fifth, december31Sixth, december31Seventh, reviews.no.inventorySha256].includes(marketInventoryDigest(catalogue)),
    "Unexpected Norwegian replay inventory");
}
