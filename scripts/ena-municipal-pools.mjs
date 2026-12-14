import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const enaMunicipalPoolsUrl = "https://www.rattvik.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-badhus.html";
const poolNames = ["Stora bassängen", "Barnpool"];

export function enaMunicipalPools(html) {
  const page = load(html), canonical = page("link[rel=canonical]").attr("href");
  const heading = page("main h3#h-Vattentemperatur");
  if (!canonical || new URL(canonical, enaMunicipalPoolsUrl).href !== enaMunicipalPoolsUrl ||
      normal(page("main h1").text()) !== "Simhallen – Enåbadet" || heading.length !== 1) {
    throw new Error("Unrecognized Enåbadet municipal pool page");
  }
  const lines = heading.nextUntil("h2,h3").filter("ul").find("li").toArray().map(node => normal(page(node).text()));
  const reading = pattern => {
    const matches = [...new Set(lines.flatMap(line => pattern.exec(line)?.[1] ?? []).map(s => Number(s.replace(",", "."))))];
    return matches.length === 1 && matches[0] >= 15 && matches[0] <= 45 ? matches[0] : undefined;
  };
  return {
    main: reading(/^Simhallens stora pool och barnpoolen är (\d+(?:[,.]\d+)?) grader[.]$/u),
    jacuzzi: reading(/^Jacuzzin är (\d+(?:[,.]\d+)?) grader[.]$/u),
  };
}

export async function collectEnaMunicipalPools(section, previous, stamp, fetchOfficial, trySource) {
  const current = await trySource(enaMunicipalPoolsUrl, async () => enaMunicipalPools(await fetchOfficial(enaMunicipalPoolsUrl)));
  const source = { url: enaMunicipalPoolsUrl, checkedAt: stamp };
  const last = name => previous?.pools?.find(pool => pool.name === name && pool.temperatureSource?.url === enaMunicipalPoolsUrl);
  const old = name => current === undefined ? last(name) : undefined;
  const hasOtherSource = pool => (pool.temperature !== undefined || pool.temperatureApproximate !== undefined) &&
    pool.temperatureSource?.url !== enaMunicipalPoolsUrl;
  for (const name of poolNames) {
    const matches = section.pools.filter(pool => pool.name === name);
    if (matches.length !== 1 || hasOtherSource(matches[0])) continue;
    const pool = matches[0], prior = old(name);
    if (current?.main !== undefined) {
      // The municipality separately lists a warmer Thursday; do not make the baseline a guaranteed temperature.
      pool.temperatureApproximate = current.main;
      pool.temperatureSource = source;
    } else if (prior?.temperatureApproximate !== undefined) {
      pool.temperatureApproximate = prior.temperatureApproximate;
      pool.temperatureSource = prior.temperatureSource;
    } else if (pool.temperatureSource?.url === enaMunicipalPoolsUrl) {
      delete pool.temperatureApproximate;
      delete pool.temperatureSource;
    }
  }
  const jacuzzi = section.pools.find(pool => pool.name === "Jacuzzi");
  const carry = old("Jacuzzi");
  const fresh = current?.jacuzzi !== undefined ? { name: "Jacuzzi", kind: "leisure",
    temperature: [current.jacuzzi, current.jacuzzi], temperatureSource: source } : carry;
  if (fresh && !jacuzzi) section.pools.push(fresh);
  if (fresh && jacuzzi && !hasOtherSource(jacuzzi)) Object.assign(jacuzzi, fresh);
}
