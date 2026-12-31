import assert from "node:assert/strict";
import reviews from "../../data/nordic-launch-reviews.json" with { type: "json" };
import { marketInventoryDigest } from "../../scripts/market-catalogue.mjs";

// A replay may target the immutable 216-venue release that supplied these
// fixtures or the current national review. Check identities and assignments.
const december31Fourteenth = "424f9f1d408d99350d683e1b3dada0ac5b95e9d51dd965963a18700a278ef844";
const december31Thirteenth = "cc63078b946dd1cbefab091f2dff54f3fec04c85ec68ae914223e4235cdeec4d";
const december31Twelfth = "00c2ded80016d4cd1c40b9fe009d491c23654320f5989b01bf99e9699844d610";
const december31Eleventh = "cad72c1e6b3973328dd697d74c5a03f56c157f25cbc8b83f3824b3007597aaee";
const december31Tenth = "48146af07c8a35c8720c213af7fb8b8f668d244e145c35e0256497e36530b7f5";
const december31Ninth = "95b7b02910d3e494297a37b948d68543ae34f7f40d6e91ac208e09765d855180";
const december31Eighth = "f2446d587f7fc318129d2760154b1e35d36e731b1827a2098825515afae2cfea";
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
  assert.ok([december8, december12, december31First, december31Second, december31Third, december31Fourth, december31Fifth, december31Sixth, december31Seventh, december31Eighth, december31Ninth, december31Tenth, december31Eleventh, december31Twelfth, december31Thirteenth, december31Fourteenth, reviews.no.inventorySha256].includes(marketInventoryDigest(catalogue)),
    "Unexpected Norwegian replay inventory");
}
