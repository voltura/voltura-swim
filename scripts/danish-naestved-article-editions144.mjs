// After the effective date the operator removed its prior 2026 table.
// The current native edition was reviewed on 2 Jan: the exact 2027
// weekday/weekend-holiday prices and all existing ticket conditions agree.
// The historic midnight transition and original proof are preserved.
export const naestvedCurrentDigest144 = "60d98bd63f01a0d674888fad69526f284b7a972e821f97ef9f2cf2e9bb347049";
const original = "f01a9b558f59bbbdc4b40004a7be656db254fed10821977d4b33d02a6a8534d3";
export const naestvedCurrentObserved144 = "2027-01-02T06:28:00Z";
const effective = "2026-12-31T23:00:00Z";
const expires = "2027-12-31T23:00:00Z";
export function matchesNaestved2027Edition144(rule,digest,checkedAt) {
  return rule.sectionId === "dk-naestved-svoemmehal" &&
    rule.url === "https://www.naestvedsvoemmehal.dk/planlaeg-dit-besoeg" &&
    rule.digest === original && digest === naestvedCurrentDigest144 &&
    rule.from === effective && rule.until === expires &&
    rule.offer?.scope === "Enkeltbillet 2027 – hverdag / weekend og ferie" &&
    Date.parse(checkedAt) >= Date.parse(naestvedCurrentObserved144) &&
    Date.parse(checkedAt) < Date.parse(expires);
}
