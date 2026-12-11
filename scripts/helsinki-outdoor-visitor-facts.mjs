const base = "https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/";
const sites = new Map([
  ["fi-kumpulan-maauimala", ["Kumpulan maauimala", "Allastie 1, 00560 Helsinki", 25, "kumpulan-maauimala",
    "https://liikunta.hel.fi/fi/pages/liikuntapaikat/uimahallit"]],
  ["fi-uimastadion-maauimala", ["Uimastadion / Maauimala", "Hammarskjöldintie 5, 00250 Helsinki", 50, "uimastadion",
    "https://palvelukartta.hel.fi/fi/unit/41047"]],
]);

export function isHelsinkiOutdoorReview(section, source) {
  const identity = sites.get(section.id);
  return Boolean(identity && source?.url === base + identity[3]);
}

export function isHelsinkiOutdoorDestination(market, facility, section) {
  const identity = sites.get(section.id);
  if (!identity) return false;
  const [name, address, length, leaf, oldWebsite] = identity;
  if (market !== "fi" || facility.id !== section.id || facility.name !== name || section.name !== name ||
    facility.operator !== "Helsinki" || facility.municipality !== "Helsinki" || facility.municipalityCode !== "091" ||
    facility.sections.length !== 1 || section.address !== address || section.environment !== "outdoor" ||
    (section.website !== oldWebsite && section.website !== base + leaf)) return false;
  const [pool] = section.pools;
  return section.pools.length === 1 && pool.name === "Pääallas" && pool.kind === "lap" && pool.length === length &&
    (pool.swimLength ?? length) === length && (pool.quantity ?? 1) === 1;
}
