const lahtiPoolsUrl = "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/";
const identities = new Map([
  ["fi-lahden-uimahalli", ["Lahden uimahalli", "Svinhufvudinkatu 8, 15110 LAHTI", 8.4]],
  ["fi-kivimaan-uimahalli", ["Kivimaan uimahalli", "Katajapolku 4, 15210 Lahti", 9]],
  ["fi-nastolan-uimahalli", ["Nastolan uimahalli", "Urheilutie 4, 15550 Nastola", 12.4]],
  ["fi-saksalan-uimahalli", ["Saksalan uimahalli", "Pyökkipolku 2, 15520 LAHTI", 9]],
]);

export function isLahtiVisitorReview(section, source) {
  return identities.has(section.id) && source?.url === `${lahtiPoolsUrl}${section.id.slice(3)}/`;
}

export function isLahtiVisitorDestination(market, facility, section) {
  const identity = identities.get(section.id);
  if (!identity) return false;
  const [name, address, smallerPool] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Lahti" || facility.municipality !== "Lahti" || facility.municipalityCode !== "398" ||
    facility.sections.length !== 1 || section.address !== address || section.environment !== "indoor" ||
    !(section.website === lahtiPoolsUrl || isLahtiVisitorReview(section, { url:section.website }))) return false;

  // Match the existing basin identity without normalizing or replacing temperatures.
  const pools = [["Pääallas", 25, "lap"], ["Allas 2", smallerPool, undefined]];
  return section.pools.length === pools.length && pools.every(([name, length, kind]) =>
    section.pools.filter(pool => pool.name === name && pool.length === length && (pool.swimLength ?? length) === length &&
      pool.kind === kind && (pool.quantity ?? 1) === 1).length === 1);
}
