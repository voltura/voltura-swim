const base = "https://svoemkbh.kk.dk";
const overview = base + "/swimming-facilities/lifte-paa-svoemkbhs-anlaeg";
const centres = base + "/swimming-facilities/swimming-centres/";
const verifiedAt = "2026-12-11T16:58:00.000Z";
const shared = "Bed en livredder om at gøre liften klar. Du eller din ledsager skal selv betjene den; personalet er ikke uddannet til at betjene den.";
const entries = new Map([
  ["dk-frankrigsgade", {
    website: centres + "frankrigsgade",
    article: base + "/nyheder/lifte-i-frankrigsgade-svoemmehal",
    twoCeilingLifts: true,
    note: "Der er en loftlift til niveauskift ved hvert af de to bassiner: 25-meterbassinet og undervisningsbassinet.",
  }],
  ["dk-valby", {
    website: centres + "valby",
    article: base + "/nyheder/lift-i-vandkulturhuset",
    note: "Valby Vandkulturhus har en mobil personlift til niveauskift. Kommunen angiver ikke, hvilke bassiner den kan bruges ved.",
  }],
  ["dk-oebro-hallen", {
    website: centres + "oebro-hallen",
    article: base + "/nyheder/lift-i-oebro-hallen",
    note: "Øbro-Hallen har en mobil personlift til niveauskift. Kommunen angiver ikke, hvilke bassiner den kan bruges ved.",
  }],
]);

// Dedicated accessibility provenance leaves the general visitor proof alone.
// Refuse a different destination or an existing accessibility editor's newer
// or independently sourced decision rather than overriding that evidence.
export function applyCopenhagenLiftAccess(market, facility, section, asOf) {
  const entry = entries.get(facility.id);
  if (!entry || market !== "dk" || facility.operator !== "Københavns Kommune" ||
      facility.municipalityCode !== "101" || section.id !== facility.id || section.website !== entry.website ||
      section.environment !== "indoor" || section.reservationOnly === true ||
      !section.pools?.some(pool => pool.kind === "lap")) return false;
  // The ceiling-lift article covers the two original basins only. It is
  // not proof for a replacement pool or an expanded facility layout.
  if (entry.twoCeilingLifts && (section.pools.length !== 2 ||
      (section.poolCount !== undefined && section.poolCount !== 2) ||
      !section.pools.some(pool => pool.kind === "lap" && pool.length === 25) ||
      !section.pools.some(pool => pool.kind === "teaching" && pool.length === 10))) return false;
  const now = Date.parse(asOf);
  const proof = Date.parse(verifiedAt);
  if (!Number.isFinite(now) || now < proof) return false;
  const previous = section.sources?.accessibility;
  if (previous && (previous.url !== entry.article || !Number.isFinite(Date.parse(previous.checkedAt)) ||
      Date.parse(previous.checkedAt) >= proof)) return false;

  const links = [...(section.visit?.links ?? [])];
  for (const link of [
    { title: "Kommunens vejledning om liften", url: entry.article },
    { title: "Lifte i SvømKBH", url: overview },
  ]) {
    if (!links.some(existing => existing.url === link.url)) links.push(link);
  }
  section.visit = {
    ...section.visit,
    notes: [...new Set([...(section.visit?.notes ?? []), entry.note + " " + shared])],
    links,
  };
  section.sources = { ...section.sources, accessibility: { url: entry.article, checkedAt: verifiedAt } };
  return true;
}


export function applyCopenhagenLiftFacts(candidate, checkedAt) {
  if (candidate.market !== "dk") return false;
  let changed = false;
  for (const facility of candidate.facilities) {
    for (const section of facility.sections) {
      if (applyCopenhagenLiftAccess(candidate.market, facility, section, checkedAt)) changed = true;
    }
  }
  return changed;
}
