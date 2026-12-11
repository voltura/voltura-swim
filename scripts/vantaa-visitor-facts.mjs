const root = "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/";
const halls = new Map([
  ["fi-hakunilan-uimahalli", ["Hakunilan uimahalli", "Sotungintie 17, 01200 VANTAA", [14.5, 10, 5, 4]]],
  ["fi-korson-uimahalli", ["Korson uimahalli", "Kisatie 29, 01450 VANTAA", []]],
]);

export function isVantaaVisitorReview(section, source) {
  return halls.has(section.id) && source?.url === root + section.id.slice(3);
}

export function isVantaaVisitorDestination(market, facility, section) {
  const identity = halls.get(section.id);
  if (!identity) return false;
  const [name, address, smallerPools] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Vantaa" || facility.municipality !== "Vantaa" || facility.municipalityCode !== "092" ||
    facility.sections.length !== 1 || section.address !== address || section.environment !== "indoor" ||
    !isVantaaVisitorReview(section, {url:section.website})) return false;
  const pools = [["Pääallas", 25, "lap"], ...smallerPools.map((length, i) => ["Allas " + (i + 2), length, undefined])];
  return section.pools.length === pools.length && pools.every(([name, length, kind]) =>
    section.pools.filter(p => p.name === name && p.length === length && (p.swimLength ?? length) === length &&
      p.kind === kind && (p.quantity ?? 1) === 1).length === 1);
}
