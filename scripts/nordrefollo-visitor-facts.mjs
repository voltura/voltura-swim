const root = "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/";
const destinations = new Map([
  ["no-langhusbadet", ["Langhusbadet", "Berghagan 6A", "langhus-bad/"]],
  ["no-sofiemyrhallen", ["Sofiemyrhallen", "Holbergs vei 39, 1412 Sofiemyr", "Sofiemyr-svommehall/"]],
  ["no-krakstad-svommehall", ["Kråkstad svømmehall", "Skolebakken 1B", "Krakstad-bad/"]],
]);

// Facts-only review. Do not copy these notes/amenities to renamed or remapped
// venues or promote them to hours, named-pool access or a Planner cutoff.
export function allowNordreFolloVisitorReview(market, facility, section, source, checkedAt) {
  const identity = destinations.get(section.id);
  if (!identity || source?.url !== root + identity[2]) return true;
  return market === "no" && facility.id === section.id &&
    facility.name === identity[0] && section.name === identity[0] &&
    facility.operator === "Nordre Follo kommune" && facility.municipality === "Nordre Follo" &&
    facility.municipalityCode === "3207" && facility.sections.length === 1 &&
    section.address === identity[1] && section.environment === "indoor" &&
    (section.website === source.url ||
      (section.id === "no-langhusbadet" && section.website === "https://www.nordrefollo.kommune.no/langhusbad")) &&
    Date.parse(source.checkedAt) <= Date.parse(checkedAt);
}
