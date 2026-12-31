// The shared price page removed its 2026 tables after Danish midnight.
// Both distinct 2027 tariff scopes and all their conditions remain exact
// in the independently reviewed new edition. Do not extend the earlier
// year or accept this projection as evidence for another venue or rule.
const roskildePriceUrl = "https://www.roskildebadene.dk/da-dk/priser/";
const originalDigest = "6ffdc44f0e9598f7dde762b455d5adb42acc8f0d861bc4022dec313dc4988b17";
const currentDigest = "0692e3f8114a48d1abb239fa63f11cd21f688900027ac354c070cefe4204e852";
const observed = "2026-12-31T23:23:01.741Z";
const effective = "2026-12-31T23:00:00Z";
const expires = "2027-12-31T23:00:00Z";
const scopes = new Map([
  ["dk-roskildebadet","Enkeltbillet 2027"],
  ["dk-maglegaardsbadet","Klippekort eller månedsabonnement 2027 – ingen enkeltbillet"],
]);

export function matchesRoskilde2027Edition(rule, digest, checkedAt) {
  return rule.url === roskildePriceUrl && rule.digest === originalDigest &&
    digest === currentDigest && rule.from === effective && rule.until === expires &&
    scopes.has(rule.sectionId) && rule.offer?.scope === scopes.get(rule.sectionId) &&
    Date.parse(checkedAt) >= Date.parse(observed) && Date.parse(checkedAt) < Date.parse(expires);
}
