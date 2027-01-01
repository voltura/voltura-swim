import { createHash } from "node:crypto";

export const osthammar2027Tariff = "https://www.osthammar.se/globalassets/dokument/moteshandlingar/kommunfullmaktige/2026/2026-12-15/protokoll-kf-2026-12-15.pdf";
const tariffDigest = "a1ace5dc54171906dfb22697f86017a206f46762efae2fdfe066cb9c0d66cac0";
// Signed council minutes 15 December 2026 §132/page26 adopt the attached
// 2027 tariff. Page196 identifies the exact three public admission rows
// with five age/category columns. Under-11 prices are not specified there.
const reviewed = new Map([["alundabadet", [105, 50]], ["gimo-simhall", [75, 35]], ["osterbybruks-simhall", [75, 35]]]);
const period = today => today >= "2027-01-01" && today <= "2027-12-31";
function target(rule) {
  const row = reviewed.get(rule.osthammarVenue);
  if (!row || rule.format !== "osthammarAdopted2027" || rule.url !== osthammar2027Tariff + "#page=196" ||
      rule.title !== "Beslutad entrétaxa 2027" || rule.heading !== "Dagsinträde" ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31" || rule.requiredPriceRows !== 5) {
    throw Error("Unexpected Östhammar 2027 tariff owner");
  }
  const [adult, reduced] = row;
  return [
    `Vuxen (20–69 år) – ${adult} kr`, `Ungdom (11–13 år) – ${reduced} kr`,
    `Ungdom (14–19 år) – ${reduced} kr`, `Student – ${reduced} kr`, `Pensionär – ${reduced} kr`,
  ];
}
export function cachedOsthammarApprovedAdmission(id, rule, previous, stamp, today) {
  const prices = target(rule);
  const age = Date.parse(stamp) - Date.parse(previous?.checkedAt);
  if (id !== rule.osthammarVenue || !period(today) || !(age >= 0 && age < 23 * 60 * 60_000) ||
      Date.parse(previous?.checkedAt) < Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title !== rule.title || previous.url !== rule.url || previous.scope !== rule.heading ||
      previous.terms?.length !== 0 || JSON.stringify(previous.prices) !== JSON.stringify(prices)) return;
  return previous;
}
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export async function collectOsthammarApprovedAdmission(rule, fetchOfficial, today, fingerprint = digest) {
  const prices = target(rule);
  if (!period(today)) return { prices: [], terms: [] };
  if (fingerprint(await fetchOfficial(osthammar2027Tariff, "bytes")) !== tariffDigest) {
    throw Error("Östhammar adopted tariff attachment changed");
  }
  return { prices, terms: [] };
}
