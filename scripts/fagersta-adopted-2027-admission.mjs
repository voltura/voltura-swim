import { createHash } from "node:crypto";

const api = "https://docs.netpublicator.com/api/public/r72030401/document/";
const meeting = "fbe00a3f5f36102-529b787fb1479824645-c4b44e6b575310416260";
export const fagersta2027Protocol = api + "e8a191b0e417d131a102-8b1a-443d-8230-be4e98d40563?hash=" + meeting;
export const fagersta2027Tariff = api + "e78e1bc1c7d77ed6c556-cc1a-49aa-a02f-f18692733767?hash=" + meeting + "-99bb4f05692110416279";
const protocolDigest = "6eec6c6f567bd24b8b095eaff8e43db0eaa3286da0a36de0997b8dd71cdedc8c";
const tariffDigest = "f9b25dcc141f3830eb1ef0af5ac7cc647801acaaa90f579f5e58c1794365f25e";
// Municipal council 21 December 2026, §142, page 9 adopts the exact
// published VSN proposal. Page 1 of the tariff has unchanged ordinary admissions.
// Do not extend this indoor owner proof to separate outdoor or combination tickets.
const prices = [
  "Vuxen – 80 kr", "Barn och ungdom (7–17 år) – 60 kr", "Barn (3–6 år) – 40 kr",
  "Pensionär, studerande – 60 kr", "Barn (0–2 år) – 0 kr",
];
const period = today => today >= "2027-01-01" && today <= "2027-12-31";
const validate = rule => {
  if (rule.format !== "fagerstaAdopted2027" || rule.url !== fagersta2027Tariff + "#page=1" ||
      rule.title !== "Beslutad entrétaxa 2027" || rule.heading !== "Bad" || rule.validFrom !== "2027-01-01" ||
      rule.validTo !== "2027-12-31" || rule.requiredPriceRows !== prices.length) {
    throw Error("Unexpected Fagersta 2027 tariff owner");
  }
};
export function cachedFagerstaApprovedAdmission(id, rule, previous, stamp, today) {
  validate(rule);
  const age = Date.parse(stamp) - Date.parse(previous?.checkedAt);
  if (id !== "fagerstahallen" || !period(today) || !(age >= 0 && age < 23 * 60 * 60_000) ||
      Date.parse(previous?.checkedAt) < Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title !== rule.title || previous.url !== rule.url || previous.scope !== rule.heading ||
      previous.terms?.length !== 0 || JSON.stringify(previous.prices) !== JSON.stringify(prices)) return;
  return previous;
}
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export async function collectFagerstaApprovedAdmission(rule, fetchOfficial, today, fingerprint = digest) {
  validate(rule);
  if (!period(today)) return { prices: [], terms: [] };
  if (fingerprint(await fetchOfficial(fagersta2027Protocol, "bytes")) !== protocolDigest) {
    throw Error("Fagersta tariff adoption minutes changed");
  }
  if (fingerprint(await fetchOfficial(fagersta2027Tariff, "bytes")) !== tariffDigest) {
    throw Error("Fagersta adopted tariff attachment changed");
  }
  return { prices: [...prices], terms: [] };
}
