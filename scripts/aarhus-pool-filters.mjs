import { retireDanishBoardClaim } from "./danish-diving-reviews.mjs";
import { load } from "cheerio";

const root = "https://vigirbyenpuls.dk/svoemmehaller/";
const generalTitle = "Bassiner, sauna, omklædning og opholdsrum";
const commonPage = "bassiner-sauna-omklaedning-og-opholdsrum";
const entries = new Map([
  ["aarhus-svoemmestadion", {
    name: "Aarhus Svømmestadion", page: "bassiner-sauna-og-omklaedning", title: "Bassiner, sauna og omklædning",
    basis: [/Indendørsbassinet er 50 meter langt/u, /dermed svømmes der på 25m \(kortbane\)/u],
    pools: [
      ["Indendørs langbane", "lap", 50, /Indendørsbassinet er 50 meter langt.*?Vandet har en temperatur på (\d{2}) grader/u],
      ["Indendørs kortbane", "lap", 25, /Indendørsbassinet er 50 meter langt.*?Vandet har en temperatur på (\d{2}) grader/u],
    ],
    amenities: { sauna: /Der er sauna i omklædningsafdelingerne/u, accessible: /selv-betjent lift for personer med handicap/u },
  }],
  ["badeanstalten-spanien", {
    name: "Badeanstalten Spanien", page: "svoemmehal-omklaedning-og-opholdsrum", title: "Svømmehal, omklædning, sal og opholdsrum",
    basis: [/Svømmebassin: 25 meters trænings- og motionsbassin/u],
    pools: [
      ["25 m bassin", "lap", 25, /Svømmebassin: 25 meters trænings- og motionsbassin, (\d{2}) grader/u],
      ["Børnebassin", "leisure", undefined, /Børnebassin: Børnebassin med lille rutsjebane for de yngste børn, (\d{2}) grader/u],
      ["Babybassin", "leisure", undefined, /Baby- og varmtvandsbassin: (\d{2}) grader/u],
      ["Spabad", "leisure", undefined, /Spabad: Vandtemperatur på (\d{2}) grader/u],
    ],
    amenities: { sauna: /sauna i både herre- og dameomklædningen/u, hotTub: /Spabad: Vandtemperatur på \d{2} grader/u },
  }],
  ["gellerupbadet", {
    name: "Gellerupbadet", page: commonPage, title: generalTitle, basis: [/25m langt, 155cm dybt/u],
    pools: [
      ["25 m bassin", "lap", 25, /25m langt, 155cm dybt og (\d{2}) grader/u],
      ["Børnebassin", "leisure", undefined, /80cm dybt og (\d{2}) grader varmt/u],
      ["Babybassin", "leisure", undefined, /60cm dybt og (\d{2}) grader varmt/u],
    ],
    amenities: { sauna: /Saunaen i Gellerupbadet er placeret i svømmehallen/u },
  }],
  ["lyseng-svoemmebad", {
    name: "Lyseng Svømmebad", page: commonPage, title: generalTitle, basis: [/25 meter, dybde 1,20-1,80 meter/u],
    pools: [
      ["25 m bassin", "lap", 25, /25 meter, dybde 1,20-1,80 meter, vandtemperatur (\d{2}) grader/u],
      ["Babybassin", "leisure", undefined, /Babybassin på 30m2 fyldt med (\d{2}) grader/u],
      ["Børnebassin", "leisure", 12.5, /12,5 m, dybde 0,90 meter, vandtemperatur (\d{2}) grader/u],
      ["Springbassin", "diving", undefined, /Rundt bassin med en diameter på 12 m, dybde 4,20 m, vandtemperatur (\d{2}) grader/u],
    ],
    amenities: { sauna: /sauna i både herre- og dameomklædningen/u },
  }],
]);

export function aarhusPoolFilterSource(market, facility, section) {
  const slug = facility.id.slice(3);
  const entry = entries.get(slug);
  const website = root + slug + "/";
  if (market === "dk" && entry && facility.name === entry.name && facility.operator === "Aarhus Kommune" &&
      facility.municipalityCode === "751" && facility.id === section.id && section.website === website &&
      section.environment === "indoor" && !section.reservationOnly) return { ...entry, url: website + entry.page, website };
}

export function applyAarhusPoolFilters(entry, section, html, checkedAt) {
  const $ = load(html);
  const normalize = text => text.replace(/\s+/gu, " ").trim();
  const text = $("main p, main li").toArray().map(node => normalize($(node).text())).join(" ");
  if ($('head link[rel="canonical"]').attr("href") !== entry.url || normalize($("main h1").text()) !== entry.title ||
      !entry.basis.every(pattern => pattern.test(text))) throw new Error("Aarhus pool source or basin identity changed");
  const source = { url: entry.url, checkedAt };
  const canUpdate = previous => !previous || [entry.url, entry.website].includes(previous.url) &&
    Date.parse(previous.checkedAt) <= Date.parse(checkedAt);
  const basins = entry.pools.map(([name, kind, length, pattern]) => {
    const temperature = Number(pattern.exec(text)?.[1]);
    if (!(temperature >= 15 && temperature <= 42)) throw new Error("Aarhus temperature missing for " + name);
    return { name, kind, ...(length && { length }), temperature: [temperature, temperature], temperatureSource: source };
  });
  if (!section.pools.some(pool => pool.kind === "lap") || section.pools.some(pool =>
    !basins.some(basin => basin.name === pool.name && basin.kind === pool.kind && basin.length === pool.length) ||
      pool.swimLength !== undefined)) throw new Error("Aarhus catalogue basin layout changed");
  for (const basin of basins) {
    const pool = section.pools.find(item => item.name === basin.name);
    if (!pool) section.pools.push(basin);
    else if (!pool.temperatureMinimumSource && pool.temperatureApproximate === undefined && canUpdate(pool.temperatureSource)) {
      pool.temperature = basin.temperature;
      pool.temperatureSource = source;
    }
  }
  const prior = section.sources.poolMeasurements;
  const federation = section.pools.find(pool => pool.kind === "lap")?.lanesSource;
  if (canUpdate(prior) || prior?.url === federation?.url && federation?.url.startsWith("https://svomning.dk/haller/haller_info.php?") &&
      Date.parse(prior.checkedAt) <= Date.parse(checkedAt)) section.sources.poolMeasurements = source;
  retireDanishBoardClaim(section, source, text);
  for (const [key, pattern] of Object.entries(entry.amenities)) {
    const previous = section.amenities[key];
    if (previous?.available !== false && canUpdate(previous?.source) && pattern.test(text)) {
      section.amenities[key] = { ...previous, available: true, source };
    }
  }
}
