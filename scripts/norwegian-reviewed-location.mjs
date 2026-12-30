// The facility's route description and map link both identify Kanalvegen
// 100. Aktivitetsvegen is the bus stop, not the visitor entrance.
// https://www.jessheimbadet.no/nyheter/parkering/
// https://www.jessheimbadet.no/faq/ (the named map target, not its viewport)
const oldAddress = "Aktivitetsveien 11, 2050 Jessheim";
const newAddress = "Kanalvegen 100, 2069 Jessheim";
const oldPoint = [60.076, 11.133];
const newPoint = [60.1483297, 11.1912798];
const proof = { url: "https://www.jessheimbadet.no/faq/", checkedAt: "2026-12-30T04:34:27.812Z" };

function samePlace(facility, section, address, point) {
  return facility?.id === "no-jessheimbadet" && facility.name === "Jessheimbadet" &&
    facility.operator === "Jessheimbadet" && facility.municipalityCode === "3209" &&
    facility.municipality === "Ullensaker" && facility.sections.length === 1 &&
    section?.id === facility.id && section.name === facility.name && section.environment === "indoor" &&
    section.website === "https://www.jessheimbadet.no/" && section.address === address &&
    section.location?.length === 2 && point.every((x, i) => section.location[i] === x);
}

export function correctedJessheimDestination(facility, section, priorAddress) {
  return priorAddress === oldAddress && samePlace(facility, section, newAddress, newPoint) &&
    section.sources.location?.url === proof.url && section.sources.location.checkedAt === proof.checkedAt;
}

export function applyJessheimLocation(facility, section, entry, checkedAt) {
  if (!(Date.parse(checkedAt) >= Date.parse(proof.checkedAt)) ||
      !samePlace(entry?.facility, entry?.section, oldAddress, oldPoint) ||
      !samePlace(facility, section, oldAddress, oldPoint) ||
      entry.section.sources.location || section.sources.location) return false;
  section.location = [...newPoint];
  section.address = newAddress;
  section.sources.location = { ...proof };
  return true;
}
