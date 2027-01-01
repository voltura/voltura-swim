import assert from "node:assert/strict";
import reviews from "../../data/nordic-launch-reviews.json" with { type: "json" };
import { marketInventoryDigest } from "../../scripts/market-catalogue.mjs";

// A replay may target the immutable 216-venue release that supplied these
// fixtures or the current national review. Check identities and assignments.
const january1BeforeUllensvang = "21cd860a6a178276a9d5d767ee0fad80ce199a614f6c610eba03bd2597a1dd3a";
const december31ThirtyFirst = "10cd7b2665cc3fefe83908c05aca12c0e46870cdac2ec97b52ab6b7cc3199f50";
const december31TwentyNinth = "8a12d6530a65ee6b0d2f12eb7ae2628a5d16f265485733277b03a96abec81b8d";
const december31TwentyEighth = "640358102ff20cac3b10c3dc049483923245275f4c3f5b22e9e2d85780e93e0e";
const december31TwentySeventh = "623857f8112c5498391532eae648b91f2e0fcdec90266c968f2721b36a8ff947";
const december31TwentySixth = "8fb8972430e92c0ee88471e09242ad494947acae9b717e6eebad3e61929535e1";
const december31TwentyFifth = "19d289598a6d30aa1af5a5f6b01f5bf32aa3cfe34658d76d7c7dbec5eaad0c79";
const december31TwentyFourth = "7a23acb36d792a9b8c4c120a5cf9e0487a2394d151f0284866ac990d06737cb2";
const december31TwentyThird = "5b31b8d446f006b7eacdeb594be5e74b1a2570697aa143bde7f411a05408c735";
const december31TwentySecond = "a4b4e719a75a91ba7ba40b600408c1a88f81d7f17add9dcf5050194c1f733811";
const december31TwentyFirst = "6a80278c45932e091f3d9d3516e4c76a95ed26afb2e5333e55e2b203b8bc46e5";
const december31Twentieth = "d2cbbb11d958c30078aa2dd01aded1ca46de355768491f6b94d6abb16bb3692e";
const december31Nineteenth = "71bfdd2ec8f3ec7e17ab7d096af9e81368ec429e1b6d52802f5c880bb3f7adfd";
const december31Eighteenth = "e1cb036bc45dd8b824442d7630e718ce0857e6bf3479593e175b8dee72618680";
const december31Seventeenth = "44032b068336dc7646b679ef987124c41a38f2d383ea70bbf4fcbbec9240c306";
const december31Sixteenth = "9b99d4f87dbedb853dbc9307c20b127612d7192ce46393ea3f168c44e8dc37f6";
const december31Fifteenth = "64700273fdf7304f346592c2d65f1881cacf516eaea195d94baa929b1221a5e2";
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
  assert.ok(["aa6c9df77297ddb306968401da4ffdd94576837f2c88318cf0b4b92eb5fb9ef0","07135c16220bb7093ce8d51cadb341b758cab8c497236698c529d38654b8b269","a709ce6881f042536133566cca5ab4cbb6aaeecd2ca6be54cf34ccda8638f7a0","37e71f24aafd01952414711bc4f75d898556503f9884d439f61de46a9a766f10","2b8440f900d7e9e6e3b214ff04fc3e6e806acf85b7a54ed5644f7b5833a9d92e", january1BeforeUllensvang, december8, december12, december31First, december31Second, december31Third, december31Fourth, december31Fifth, december31Sixth, december31Seventh, december31Eighth, december31Ninth, december31Tenth, december31Eleventh, december31Twelfth, december31Thirteenth, december31Fourteenth, december31Fifteenth, december31Sixteenth, december31Seventeenth, december31Eighteenth, december31Nineteenth, december31Twentieth, december31TwentyFirst, december31TwentySecond, december31TwentyThird, december31TwentyFourth, december31TwentyFifth, december31TwentySixth, december31TwentySeventh, december31TwentyEighth, december31TwentyNinth, december31ThirtyFirst, "263b0c8fd069efadaac9043ce87df2c3f25c27a4d209190e672ce1edf25f8452", reviews.no.inventorySha256].includes(marketInventoryDigest(catalogue)),
    "Unexpected Norwegian replay inventory");
}

// The six exact January 1 Ullensvang additions did not exist in December's
// historical inventory fixtures; keep those immutable historical digests.
export const ullensvangAdditionIds=["no-hauso-folkebading","no-jondal-symjehall","no-kinsarvik-folkebading","no-odda-folkebad","no-roldal-folkebading","no-skare-folkebading"];
export const postUllensvangAdditionIds=["no-sandviken-sjobad","no-halsa-svommehall","no-kyrksaeterora-svommehall","no-lavik-symjehall","no-askoy-arena","no-askoy-terapibad","no-elvetun-svommebasseng","no-breivikbotn-folkebad","no-skjervoy-svommehall"];
export function withoutUllensvangAdditions(facilities) {
  return facilities.filter(f=>![...ullensvangAdditionIds,...postUllensvangAdditionIds].includes(f.id));
}

// Older venue-addition tests reconstruct their historical inventories.
// Remove only the specifically reviewed later additions (one new section, Sagene, the Senja cohort Valle/Frøya/Bykle and Kvinnherad).
export function withoutLaterNorwegianAdditions(facilities) {
  const later=new Set([...ullensvangAdditionIds,...postUllensvangAdditionIds,"no-sagene-folkebad","no-finnsnes-folkebad","no-senjahopen-svommehall","no-husoy-svommebasseng","no-vangsvik-svommebasseng","no-stonglandseidet-svommebasseng","no-gibostad-svommebasseng","no-medby-svommehall","no-fjordgard-svommebasseng","no-valle-kultursenter-symjehall","no-froya-svommehall","no-bykle-samfunnshus-symjehall","no-hatlestrand-svommehall","no-rosendal-svommehall","no-undarheim-svommehall","no-velledalen-symjehall","no-hap-i-havet","no-volla-svommehall"]);
  return facilities.filter(f=>!later.has(f.id)).map(f=>f.id==="no-norefjell-velvaere-spa"?{...f,sections:f.sections.filter(s=>s.id!=="no-norefjell-boseter-bad-trening")}:f);
}
