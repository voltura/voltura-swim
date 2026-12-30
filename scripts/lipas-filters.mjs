import { reviewSlot, weeklyReviewSlots } from "./nordic-review-slots.mjs";
import { lipasReviews } from "./lipas-reviews.mjs";

const urlFor = review => "https://api.lipas.fi/v2/sports-sites/" + review.id;
const slots = weeklyReviewSlots(Object.values(lipasReviews).map(urlFor));
const nearby = (point, reference) => Array.isArray(point) && point.length === 2 &&
  point.every((x, i) => Number.isFinite(x) && Math.abs(x - reference[i]) < 0.0001);

function matchesSection(section, review) {
  return section?.environment === "indoor" && section.name === (review.sectionName ?? review.name) &&
    section.sources.facts?.url === (review.factsUrl ?? "https://api.lipas.fi/v1/sports-places/" + review.id) &&
    (!review.website || !section.reservationOnly && section.website === review.website &&
      section.address?.split(",")[0] === review.address) &&
    nearby(section.location, review.point);
}

// The list endpoint omits equipment and named basin types. Check the
// individual record, including its type and point, before using any counts.
function validate(review, text, checkedAt) {
  if (typeof text !== "string" || text.length > 500000) throw Error("Unexpected LIPAS response size");
  const site = JSON.parse(text);
  const geometry = site?.location?.geometries?.features?.[0]?.geometry;
  if (site?.["lipas-id"] !== review.id || site.status !== "active" || site.name !== review.name ||
      (review.address && site.location?.address !== review.address) ||
      site.type?.["type-code"] !== review.type || site.location?.city?.["city-code"] !== Number(review.code) ||
      !(Date.parse(site["event-date"]) <= Date.parse(checkedAt)) ||
      geometry?.type !== "Point" || !nearby(geometry.coordinates, [review.point[1], review.point[0]]))
    throw Error("LIPAS site identity, edition or status changed");
  const pools = site.pools ?? [];
  const amenities = site.facilities;
  const count = height => amenities?.["platforms-" + height + "m-count"];
  const proof = {
    hotTub: () => pools.some(p => p.type === "whirlpool-bath"),
    sauna: () => site.saunas?.some(s => s.type === "sauna"),
    cafe: () => amenities?.["kiosk?"] === true,
    // Small springboards alone do not prove a diving tower. A negative
    // needs every explicit zero and the reviewed shallow main pool.
    divingTower: yes => yes
      ? [5, 7.5, 10].some(h => Number.isInteger(count(h)) && count(h) > 0)
      : [1, 3, 5, 7.5, 10].every(h => count(h) === 0) &&
        pools.some(p => p.type === "main-pool" && Number.isFinite(p["depth-max-m"]) &&
          p["depth-max-m"] > 0 && p["depth-max-m"] < 3) &&
        !pools.some(p => p.type === "diving-pool" || p["depth-max-m"] >= 3),
  };
  for (const [key, available] of Object.entries(review.claims)) {
    if (!proof[key](available)) throw Error("Review changed LIPAS evidence for " + key);
  }
  for (const [type, name, temperature] of review.temperatures ?? []) {
    const matches = pools.filter(p => p.type === type);
    if (matches.length !== 1 || matches[0]["temperature-c"] !== temperature)
      throw Error("Review changed LIPAS basin or temperature for " + name);
  }
}

function eligible(section, review, url) {
  const keys = Object.keys(review.claims).filter(key => {
    const entry = section.amenities[key];
    return entry?.available == null || entry.source?.url === url;
  });
  const pools = review.temperatures?.filter(([, name]) => {
    const pool = section.pools.find(p => p.name === name);
    return !pool || pool.temperatureSource?.url === url ||
      (!pool.temperatureSource && !pool.temperatureMinimumSource && pool.temperature == null &&
       pool.temperatureRangeApproximate == null && pool.temperatureApproximate == null && pool.temperatureMinimum == null);
  }) ?? [];
  return { keys, pools };
}

function install(section, review, source) {
  const { keys, pools } = eligible(section, review, source.url);
  const newer = old => !old?.checkedAt || Date.parse(old.checkedAt) < Date.parse(source.checkedAt);
  let changed = false;
  for (const key of keys) {
    if (!newer(section.amenities[key]?.source)) continue;
    section.amenities[key] = { available: review.claims[key], source };
    changed = true;
  }
  for (const [, name, temperature] of pools) {
    const match = section.pools.find(p => p.name === name);
    if (!newer(match?.temperatureSource)) continue;
    const pool = match ?? { name };
    pool.temperature = [temperature, temperature];
    pool.temperatureSource = source;
    if (!match) section.pools.push(pool);
    changed = true;
  }
  return changed;
}

export function lipasPage(market, facility, checkedAt) {
  if (market !== "fi" || !Object.hasOwn(lipasReviews, facility.id)) return;
  const review = lipasReviews[facility.id];
  const section = facility.sections.find(s => s.id === facility.id);
  if (facility.municipalityCode !== review.code || !matchesSection(section, review)) return;
  const url = urlFor(review);
  const { keys, pools } = eligible(section, review, url);
  if (checkedAt && slots.get(url) !== reviewSlot(checkedAt)) return;
  if (pools.length) keys.push("temperature");
  if (keys.length) return { url, sectionId: section.id, keys };
}

export function applyLipasPage(page, section, text, checkedAt) {
  const review = lipasReviews[page.sectionId];
  if (!review || page.url !== urlFor(review) || section?.id !== page.sectionId || !matchesSection(section, review))
    throw Error("Unexpected LIPAS destination");
  validate(review, text, checkedAt);
  return install(section, review, { url: page.url, checkedAt });
}

// The initial facts were read from these same API records. A short
// collector run can deliver them without pretending to have rechecked them.
export function applyLipasReviews(catalogue, checkedAt) {
  if (catalogue.market !== "fi") return false;
  let changed = false;
  for (const facility of catalogue.facilities) {
    const page = lipasPage(catalogue.market, facility);
    if (!page) continue;
    const review = lipasReviews[page.sectionId];
    if (!(Date.parse(review.at) <= Date.parse(checkedAt))) continue;
    const section = facility.sections.find(s => s.id === page.sectionId);
    if (install(section, review, { url: page.url, checkedAt: review.at })) changed = true;
  }
  return changed;
}
