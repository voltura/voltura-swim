import { porvooId, porvooUrl } from "./porvoo-pool-hours.mjs";

const officialPoolsUrl = porvooUrl + "uimahallin-altaat/";
const legacySource = "https://api.lipas.fi/v1/sports-places/505944";
const legacyCheckedAt = "2026-12-07T17:43:22.149Z";

// The city identifies the public lap basin as 25 m and 27 °C. Only change
// the two exact legacy LIPAS rows, never other rows or newer source evidence.
const isLegacyPool = pool => Object.keys(pool).length === 5 && pool.kind === "lap" &&
  pool.temperatureSource?.url === legacySource && pool.temperatureSource?.checkedAt === legacyCheckedAt;
const isLegacyPorvooLap = pool => isLegacyPool(pool) && pool.name === "Pääallas" &&
  pool.length === 31 && pool.temperature === 32;
const isLegacyPorvoo25 = pool => isLegacyPool(pool) && pool.name === "Allas 2" &&
  pool.length === 25 && pool.temperature === 28;

export function applyPorvooLegacyPoolCorrection(market, facility, section, reviewed, checkedAt) {
  const review = reviewed?.sources?.visit;
  if (market !== "fi" || facility.id !== porvooId || section.id !== porvooId || reviewed?.id !== porvooId ||
      review?.url !== officialPoolsUrl || !(Date.parse(review.checkedAt) <= Date.parse(checkedAt)) ||
      !reviewed.visit?.links?.some(link => link.url === officialPoolsUrl) ||
      reviewed.pools?.some(isLegacyPorvooLap)) return false;

  const badRows = section.pools.filter(isLegacyPorvooLap);
  const old25 = section.pools.filter(isLegacyPorvoo25);
  const reviewed25 = reviewed.pools?.filter(pool => pool.name === "Allas 2" && pool.kind === "lap" && pool.length === 25 &&
    pool.temperature?.length === 2 && pool.temperature.every(value => value === 27) &&
    pool.temperatureSource?.url === officialPoolsUrl && pool.temperatureSource?.checkedAt === review.checkedAt);
  const remove = badRows.length === 1;
  const correct = old25.length === 1 && reviewed25?.length === 1;
  if (!remove && !correct) return false;
  section.pools = section.pools.filter(pool => !remove || pool !== badRows[0]).map(pool => correct && pool === old25[0]
    ? { ...pool, temperature: [...reviewed25[0].temperature], temperatureSource: { ...reviewed25[0].temperatureSource } }
    : pool);
  return true;
}
