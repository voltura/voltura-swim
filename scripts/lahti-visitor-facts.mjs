const lahtiPoolsUrl = "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/";
// The fourth element marks halls whose reviewed seed gained a measured
// Kylmävesiallas (suomi.fi pool measurements, 2026-12-12); older snapshots
// without it remain the same destination.
const identities = new Map([
  ["fi-lahden-uimahalli", ["Lahden uimahalli", "Svinhufvudinkatu 8, 15110 LAHTI", 8.4, false]],
  ["fi-kivimaan-uimahalli", ["Kivimaan uimahalli", "Katajapolku 4, 15210 Lahti", 9, true]],
  ["fi-nastolan-uimahalli", ["Nastolan uimahalli", "Urheilutie 4, 15550 Nastola", 12.4, true]],
  ["fi-saksalan-uimahalli", ["Saksalan uimahalli", "Pyökkipolku 2, 15520 LAHTI", 9, false]],
]);

export function isLahtiVisitorReview(section, source) {
  return identities.has(section.id) && source?.url === `${lahtiPoolsUrl}${section.id.slice(3)}/`;
}

export function isLahtiVisitorDestination(market, facility, section) {
  const identity = identities.get(section.id);
  if (!identity) return false;
  const [name, address, smallerPool, coldPool] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Lahti" || facility.municipality !== "Lahti" || facility.municipalityCode !== "398" ||
    facility.sections.length !== 1 || section.address !== address || section.environment !== "indoor" ||
    !(section.website === lahtiPoolsUrl || isLahtiVisitorReview(section, { url:section.website }))) return false;

  // Match the existing basin identity without normalizing or replacing temperatures.
  // Dual-accept the reviewed Kylmävesiallas where seeded; any other extra,
  // renamed or resized basin still fails closed.
  const pools = [["Pääallas", 25, "lap"], ["Allas 2", smallerPool, undefined]];
  const extra = section.pools.filter(pool => !pools.some(([poolName]) => pool.name === poolName));
  return pools.every(([name, length, kind]) =>
    section.pools.filter(pool => pool.name === name && pool.length === length && (pool.swimLength ?? length) === length &&
      pool.kind === kind && (pool.quantity ?? 1) === 1).length === 1) &&
    (extra.length === 0 || (coldPool && extra.length === 1 && extra[0].name === "Kylmävesiallas" &&
      (extra[0].quantity ?? 1) === 1));
}
