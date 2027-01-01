import { createHash } from "node:crypto";

export const boras2027Protocol = "https://www.boras.se/download/18.1162236d1a0adc7e4be80f7d/1790326475948/Fritids-%20och%20folkh%C3%A4lson%C3%A4mnden%202026-09-22%20protokoll.pdf";
export const boras2027Agenda = "https://www.boras.se/download/18.320be1bb1a0862bc6e0501ef/1790232363014/Fritids-%20och%20folkh%C3%A4lson%C3%A4mnden%202026-09-22%20handlingar.pdf";
const protocolDigest = "d3e382403c9943301265908e71e079e608c06024852dfef5c79d392f8159e80e";
const agendaDigest = "a88b7338ef0078260d87e11cf095867014cd7ea49b1e1bff6f2cffeceb7154f2";
// Signed meeting minutes, §89/page17, adopt the 2027 tariffs for private
// customers. Exact attached pages 175, 177 and 180 contain the corresponding
// ordinary single-visit rows. Dalsjöbadet has no such published 2027 row.
const normalRows = (adult, youth, child, reduced, farYouth, farChild) => [
  `Vuxen – ${adult} kr`, `Ungdom (12–17 år) – ${youth} kr`, `Barn (3–11 år) – ${child} kr`,
  `Student (studentlegitimation och id krävs) – ${reduced} kr`,
  `Senior 65+ och sjukpensionär (legitimation krävs) – ${reduced} kr`,
  `FaR vuxen (recept krävs) – ${reduced} kr`, `FaR ungdom (recept krävs) – ${farYouth} kr`,
  `FaR barn (recept krävs) – ${farChild} kr`,
];
const reviewed = new Map([
  ["stadsparksbadet", { page: 175, prices: normalRows(124,84,72,94,63,54) }],
  ["boras-simarena", { page: 177, prices: normalRows(104,73,62,84,55,47) }],
  ["alidebergsbadet", { page: 180, prices: [
    "Vuxen – 65 kr", "Ungdom (12–17 år) – 45 kr", "Barn (3–11 år i vuxens sällskap) – 32 kr",
  ] }],
]);
const period = today => today >= "2027-01-01" && today <= "2027-12-31";
function target(rule) {
  const exact = reviewed.get(rule.borasVenue);
  if (!exact || rule.format !== "borasAdopted2027" || rule.title !== "Beslutad entrétaxa 2027" ||
      rule.url !== boras2027Agenda + "#page=" + exact.page || rule.heading !== "Entré" ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31" ||
      rule.requiredPriceRows !== exact.prices.length) throw Error("Unexpected Borås 2027 tariff owner");
  return exact;
}
export function cachedBorasApprovedAdmission(id, rule, previous, stamp, today) {
  const exact = target(rule);
  const age = Date.parse(stamp) - Date.parse(previous?.checkedAt);
  if (id !== rule.borasVenue || !period(today) || !(age >= 0 && age < 23 * 60 * 60_000) ||
      Date.parse(previous?.checkedAt) < Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title !== rule.title || previous.url !== rule.url || previous.scope !== rule.heading ||
      previous.terms?.length !== 0 || JSON.stringify(previous.prices) !== JSON.stringify(exact.prices)) return;
  return previous;
}
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export async function collectBorasApprovedAdmission(rule, fetchOfficial, today, fingerprint = digest) {
  const exact = target(rule);
  if (!period(today)) return { prices: [], terms: [] };
  // The 15.7 MB attachment is immutable and shared between all three owners
  // by the existing per-run download cache. Revalidate it at most once daily
  // per successfully published owner, never stamp a cached value as fresh.
  const minutes = await fetchOfficial(boras2027Protocol, "bytes");
  if (fingerprint(minutes) !== protocolDigest) throw Error("Borås tariff adoption minutes changed");
  const agenda = await fetchOfficial(boras2027Agenda, "bytes");
  if (fingerprint(agenda) !== agendaDigest) throw Error("Borås adopted tariff attachment changed");
  return { prices: [...exact.prices], terms: [] };
}
