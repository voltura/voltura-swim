const base = "https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/";
const identities = new Map([
  ["fi-inkeroisten-uimahalli", ["Inkeroisten uimahalli", "Opistontie 6, 46900 Kouvola", [10]]],
  ["fi-kuusankosken-uimahalli", ["Kuusankosken uimahalli", "Uimahallintie 8, 45700 Kuusankoski", [10, 10]]],
  ["fi-valkealatalon-uimahalli", ["Valkealatalon uimahalli", "Toikkalantie 5, 45370 Valkeala", [9]]],
]);
const venueUrl = id => `${base}${id.slice(3)}/`;

export function isKouvolaVisitorReview(reviewed) {
  return identities.has(reviewed?.id) && reviewed.sources?.visit?.url === venueUrl(reviewed.id);
}

export function isKouvolaVisitorDestination(market, facility, section) {
  const identity = identities.get(section.id);
  if (!identity) return false;
  const [name, address, smallerPools] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Kouvola" || facility.municipality !== "Kouvola" || facility.municipalityCode !== "286" ||
    !(facility.sections.length === 1 ||
      (section.id === "fi-valkealatalon-uimahalli" &&
        facility.sections.map(entry => entry.id).join() === "fi-valkealatalon-uimahalli,fi-valkealatalon-rantasauna")) ||
    section.address !== address || section.environment !== "indoor" ||
    !(section.website === venueUrl(section.id) || section.id === "fi-inkeroisten-uimahalli" && section.website === base)) return false;

  // Existing named legacy pool slots, not temperature or freshness; do not attach old visitor notes to a replacement basin.
  const sourcePools = [["Pääallas", 25, "lap"], ...smallerPools.map((length, i) => [`Allas ${i + 2}`, length, undefined])];
  return section.pools.length === sourcePools.length && sourcePools.every(([name, length, kind]) =>
    section.pools.filter(pool => pool.name === name && pool.length === length && (pool.swimLength ?? length) === length &&
      pool.kind === kind && (pool.quantity ?? 1) === 1).length === 1);
}
