import { load } from "cheerio";
import { waterTemperature } from "./medley-pool-temperatures.mjs";
import { normal } from "./stockholm.mjs";
import { facilityPageText } from "./visitor-amenities.mjs";

const lengthStatements = {
  "lidingo-simhall": [
    ["Multibassäng", /^Multibassäng \(\d+(?:[,.]\d+)?\s*[*×x]\s*(\d{1,2}(?:[,.]\d+)?) meter,/iu],
  ],
  "myrsjo-badhus": [
    ["Multibassäng", /^(\d{1,2}(?:[,.]\d+)?) meter multibassäng med höj- och sänkbar botten$/iu],
  ],
  "solna-simhall": [
    ["Undervisningsbassäng", /\bUndervisningsbassängen som är (\d{1,2}(?:[,.]\d+)?)\s*[x×]\s*\d+(?:[,.]\d+)? meter\b/iu],
    ["Multibassäng", /\bflexibel multibassäng med höj- och sänkbar botten\. Den är (\d{1,2}(?:[,.]\d+)?)\s*[x×]\s*\d+(?:[,.]\d+)? meter\b/iu],
  ],
  "sora-simhall": [
    ["Undervisningsbassäng", /\ben undervisningsbassäng på (\d{1,2}(?:[,.]\d+)?)\s*[x×]\s*\d+(?:[,.]\d+)? meter\b/iu],
  ],
  "tyreso-aquarena": [
    ["Multibassäng", /\ben multibassäng (\d{1,2}(?:[,.]\d+)?)\s*[x×]\s*\d+(?:[,.]\d+)? m\b/iu],
  ],
};

const schoolUrl = "https://www.nacka.se/uppleva--gora/simhallar/simskola_ansok/";
const nackaSimhallUrl = "https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/";
const nackenbadetUrl = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";

function findPool(pools, kind, pattern) {
  const matches = pools.filter(pool => pool.kind === kind && pattern.test(pool.name));
  return matches.length === 1 ? matches[0] : undefined;
}

function distinct(numbers) {
  const values = new Set(numbers.filter(value => Number.isFinite(value) && value > 0));
  return values.size === 1 ? values.values().next().value : undefined;
}

function lengthFrom(lines, statement) {
  return distinct(lines.map(line => Number(statement.exec(line)?.[1]?.replace(",", "."))));
}

export function applyStockholmMedleyPoolLengths(venue, $, { pools }) {
  if (!Object.hasOwn(lengthStatements, venue.id) || $("link[rel=canonical]").attr("href") !== venue.url + "bad/") return;
  const lines = $("main p, main li").toArray().map(node => normal($(node).text()));
  for (const [name, statement] of lengthStatements[venue.id]) {
    const length = lengthFrom(lines, statement);
    if (!length) continue;
    const alias = new RegExp("^" + name + "(?:en)?$", "iu");
    const pool = findPool(pools, "teaching", alias)
      ?? (venue.id === "tyreso-aquarena" && !lines.some(line => /\bundervisningsbassäng\b/iu.test(line))
        ? findPool(pools, "teaching", /^undervisningsbassäng(?:en)?$/iu) : undefined);
    if (pool) Object.assign(pool, { name, length });
    else if (!pools.some(pool => alias.test(pool.name))) pools.push({ name, kind: "teaching", length });
  }
}

async function officialLines(url, heading, fetchOfficial, trySource) {
  return trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url) throw new Error("Unexpected pool facts page");
    return facilityPageText($, heading);
  });
}

async function collectNackaPoolDepths(section, prior, fetchOfficial, trySource, checkedAt) {
  const lines = await officialLines(nackaSimhallUrl, "Fakta", fetchOfficial, trySource);
  const labels = [
    ["25-metersbassängen", /^\d+ simbanor, 25 meter, med bassängdjup /iu],
    ["Undervisningsbassängen", /^Undervisningsbassäng med bassängdjup /iu],
  ];
  const priorSource = prior?.sources.poolMeasurements;
  const depths = lines ? labels.flatMap(([label, row]) => {
    const depth = lines.find(line => row.test(line))?.match(/bassängdjup (\d+,\d+)\s*[-–]\s*(\d+,\d+) meter\.?$/iu);
    return depth ? [`${label} är ${depth[1]}–${depth[2]} meter djup.`] : [];
  }) : priorSource?.url === nackaSimhallUrl ? (prior.visit?.notes ?? []).filter(note => labels.some(([label]) =>
    note.startsWith(label + " är ") && note.endsWith(" meter djup."))) : [];
  if (!depths.length) return;
  section.sources.poolMeasurements = lines ? { url: nackaSimhallUrl, checkedAt } : priorSource;
  section.visit.notes.push(...depths);
  section.visit.links.push({ title: "Bassängdjup hos Nacka kommun", url: nackaSimhallUrl });
}

export async function collectStockholmMedleyPoolFacts(venue, section, prior, fetchOfficial, trySource, checkedAt) {
  if (venue.id === "huvudstabadet") {
    const url = venue.url + "bassangschema/";
    const lines = await officialLines(url, "Fakta", fetchOfficial, trySource);
    for (const [kind, name, statement] of [
      ["leisure", /^(?:barnbassäng(?:en)?|barnplask)$/iu, /^Barnplask:\s*Djup /iu],
      ["lap", /^50-metersbassäng$/iu, /^50-metersbassäng:\s*Undervisningsdel:/iu],
    ]) {
      const pool = findPool(section.pools, kind, name);
      if (!pool) continue;
      const previous = findPool(prior?.pools ?? [], kind, name);
      applyApproximateTemperature(pool, previous, lines, statement, url, checkedAt,
        /(?:cirka|ca\.?)\s+\d+(?:[,.]\d+)?\s+grader beroende på väderlek\.?$/iu);
      if (pool.temperatureSource?.url === url) section.sources.details ??= pool.temperatureSource;
    }
  }
  if (venue.id === "nacka-simhall") {
    await collectNackaPoolDepths(section, prior, fetchOfficial, trySource, checkedAt);
    const name = /^undervisningsbassäng(?:en)?$/iu;
    const pool = findPool(section.pools, "teaching", name);
    if (!pool) return;
    const lines = await officialLines(schoolUrl, "Om simhallarna", fetchOfficial, trySource);
    const previous = findPool(prior?.pools ?? [], "teaching", name);
    applyApproximateTemperature(pool, previous, lines, /^Nacka simhall ligger vid Nacka Sportcentrum\b/iu, schoolUrl, checkedAt,
      /Temperaturen i undervisningsbassängen är ca\.?\s+\d+(?:[,.]\d+)?\s*°C\./iu);
    if (pool.temperatureSource?.url === schoolUrl) section.sources.details ??= pool.temperatureSource;
  }
  if (venue.id === "nackenbadet") {
    const lines = await officialLines(nackenbadetUrl, "Anläggning", fetchOfficial, trySource);
    const current = lines?.some(line => /^Näckenbadet har tre bassänger: en motions- och träningsbassäng, en separat undervisningsbassäng med höj- och sänkbar botten samt en småbarnspool\./iu.test(line));
    const source = current ? { url: nackenbadetUrl, checkedAt }
      : lines === undefined && prior?.sources.details?.url === nackenbadetUrl ? prior.sources.details : undefined;
    if (!source) {
      if (section.sources.details?.url === nackenbadetUrl) {
        delete section.sources.details;
        delete section.poolCount;
      }
      return;
    }
    if (!section.pools.some(pool => pool.kind === "teaching")) section.pools.push({ name: "Undervisningsbassäng", kind: "teaching" });
    if (!section.pools.some(pool => pool.kind === "leisure")) section.pools.push({ name: "Småbarnspool", kind: "leisure" });
    section.poolCount = 3;
    section.sources.details = source;
  }
  if (venue.id === "solskiftesbadet") {
    const name = /^varmbassäng(?:en)?$/iu;
    const pool = findPool(section.pools, "teaching", name);
    if (!pool) return;
    const url = venue.url + "tillganglighetsinformation-solskiftesbadet/";
    const lines = await officialLines(url, "Simhallen", fetchOfficial, trySource);
    const previous = findPool(prior?.pools ?? [], "teaching", name);
    const length = lines ? lengthFrom(lines, /\bHär finns en (\d{1,2}(?:[,.]\d+)?)-metersbassäng vars djup är/iu)
      : prior?.sources.poolMeasurements?.url === url ? previous?.length : undefined;
    if (length) {
      pool.length = length;
      section.sources.poolMeasurements = lines ? { url, checkedAt } : prior.sources.poolMeasurements;
    } else if (prior?.sources.poolMeasurements?.url === url) {
      delete pool.length;
    }
  }
}

function applyApproximateTemperature(pool, previous, lines, match, url, checkedAt, reading) {
  if (pool.temperature) return;
  if (lines === undefined) {
    if (previous?.temperatureSource?.url !== url || previous.temperatureApproximate === undefined) return;
    pool.temperatureApproximate = previous.temperatureApproximate;
    pool.temperatureSource = previous.temperatureSource;
    return;
  }
  const value = distinct(lines.filter(line => match.test(line)).map(line => waterTemperature(reading.exec(line)?.[0] ?? "")?.[0]));
  if (value) {
    pool.temperatureApproximate = value;
    pool.temperatureSource = { url, checkedAt };
  } else if (pool.temperatureSource?.url === url) {
    delete pool.temperatureApproximate;
    delete pool.temperatureSource;
  }
}
