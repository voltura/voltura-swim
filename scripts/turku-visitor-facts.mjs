const root = "https://www.turku.fi/";
const venues = new Map([
  ["fi-kupittaan-uimala", ["Kupittaan uimala", "Blomberginaukio 12, 20520 TURKU", "outdoor", 25, "kupittaan-maauimala"]],
  ["fi-petreliuksen-uimahalli", ["Petreliuksen uimahalli", "Ruiskatu 2, 20720 TURKU", "indoor", 25, "petreliuksen-uimahalli"]],
  ["fi-samppalinnan-maauimala", ["Samppalinnan maauimala", "Volter Kilven katu 2, 20800 TURKU", "outdoor", 50, "samppalinnan-maauimala"]],
]);

export function isTurkuVisitorReview(section, source) {
  const identity = venues.get(section.id);
  return Boolean(identity && source?.url === root + identity[4] + "/" + identity[4] + "n-altaat-tilat-ja-palvelut");
}

export function isTurkuVisitorDestination(market, facility, section) {
  const identity = venues.get(section.id);
  if (!identity) return false;
  const [name, address, environment, length, leaf] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Turku" || facility.municipality !== "Turku" || facility.municipalityCode !== "853" ||
    facility.sections.length !== 1 || section.address !== address || section.environment !== environment ||
    section.website !== root + leaf) return false;
  const [pool] = section.pools;
  return section.pools.length === 1 && pool.name === "Pääallas" && pool.kind === "lap" && pool.length === length &&
    (pool.swimLength ?? length) === length && (pool.quantity ?? 1) === 1;
}
