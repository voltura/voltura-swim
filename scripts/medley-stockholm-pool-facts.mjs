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
const tabyProjectUrl = "https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2023-04-24/agenda/bilaga-1-referensprojektpdf?downloadMode=open#page=1";
const measurementLink = "Bassängmått hos Medley";
const tabyProjectLink = "Täby simhalls färdigställda bassänger";
const measurementNote = {
  "solna-simhall": /^(?:(?:25-metersbassängen|Undervisningsbassängen) är .* meter djup|Multibassängen är .* Maxdjupet är \d+(?:,\d+)? meter)\.$/u,
  "sora-simhall": /^(?:(?:25-metersbassängen|Undervisningsbassängen) är .* djup|Barnplasket är cirka \d+ centimeter djupt)\.$/u,
  "taby-simhall": /^(?:50-metersbassängen är 50 × 25 meter och .* meter djup|Multibassängerna är .* reglerbart djup 0–1,8 meter)\.$/u,
};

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

function teaser($, heading) {
  const headings = $("main h3").filter((_, node) => normal($(node).text()) === heading);
  return headings.length === 1 ? normal(headings.next().text()) : "";
}

export function appendStockholmMedleyPoolNotes(venue, $, visit) {
  const url = venue.url + "bad/";
  if (!Object.hasOwn(measurementNote, venue.id) || $("link[rel=canonical]").attr("href") !== url) return;
  const notes = [];
  if (venue.id === "solna-simhall") {
    const overview = $("main article > p").toArray().map(node => normal($(node).text()))
      .find(line => /^Nya Solna simhall invigdes\b/iu.test(line)) ?? "";
    const lap = overview.match(/\b25 metersbassängen[^.()]*\(djup (\d+,\d+)\s*[-–]\s*(\d+,\d+) meter\)/iu);
    if (lap) notes.push(`25-metersbassängen är ${lap[1]}–${lap[2]} meter djup.`);
    const teaching = overview.match(/\bUndervisningsbassängen som är (\d+)[x×](\d+(?:,\d+)?) meter med (\d+(?:,\d+)?) meters djup/iu);
    if (teaching) notes.push(`Undervisningsbassängen är ${teaching[1]} × ${teaching[2]} meter och ${teaching[3]} meter djup.`);
    const multi = overview.match(/\bmultibassäng med höj- och sänkbar botten\. Den är (\d+)[x×](\d+(?:,\d+)?) meter med (\d+(?:,\d+)?) meters djup/iu);
    if (multi) notes.push(`Multibassängen är ${multi[1]} × ${multi[2]} meter och har höj- och sänkbar botten. Maxdjupet är ${multi[3]} meter.`);
  }
  if (venue.id === "sora-simhall") {
    const overview = teaser($, "Bassänger");
    const lap = overview.match(/^Vi har en stor bassäng på 25[x×](\d+(?:,\d+)?) meter med ett djup på (\d+(?:,\d+)?) m\b/iu);
    if (lap) notes.push(`25-metersbassängen är 25 × ${lap[1]} meter och ${lap[2]} meter djup.`);
    const teaching = overview.match(/\ben undervisningsbassäng på (\d+)[x×](\d+(?:,\d+)?) meter med ett djup på (\d+)\s*[-–]\s*(\d+) cm/iu);
    if (teaching) notes.push(`Undervisningsbassängen är ${teaching[1]} × ${teaching[2]} meter och ${teaching[3]}–${teaching[4]} centimeter djup.`);
    const splash = teaser($, "Barnplask").match(/\bPlaskbassängen är cirka (\d+) cm djup\./iu);
    if (splash) notes.push(`Barnplasket är cirka ${splash[1]} centimeter djupt.`);
  }
  // The completed reference project gives the as-built measurements. Require the current
  // operator's inventory to still describe the same lap and adjustable multi-purpose pools.
  if (venue.id === "taby-simhall" && /\b50\s*[x×]\s*25 meter delbar simbassäng[^.]*\btvå varma multibassänger med höj- och sänkbar botten\b/iu.test(teaser($, "Bassänger"))) {
    visit.notes.push("50-metersbassängen är 50 × 25 meter och 1,2–3,8 meter djup.",
      "Multibassängerna är 12,5 × 6 meter respektive 16,5 × 8 meter och har reglerbart djup 0–1,8 meter.");
    visit.links.push({ title: tabyProjectLink, url: tabyProjectUrl });
  }
  if (notes.length) {
    visit.notes.push(...notes);
    visit.links.push({ title: measurementLink, url });
  }
}

export function retainStockholmMedleyPoolNotes(venue, visit, prior) {
  if (!Object.hasOwn(measurementNote, venue.id)) return;
  const [title, url] = venue.id === "taby-simhall"
    ? [tabyProjectLink, tabyProjectUrl] : [measurementLink, venue.url + "bad/"];
  const link = prior?.links.find(link => link.title === title && link.url === url);
  if (!link) return;
  const notes = prior.notes.filter(note => measurementNote[venue.id].test(note));
  if (!notes.length) return;
  visit.notes.push(...notes);
  visit.links.push(link);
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
  if (venue.id === "tyreso-aquarena") {
    const url = "https://www.tyreso.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/simhallar.html";
    const verified = await trySource(url, async () => {
      const $ = load(await fetchOfficial(url));
      const canonical = $("link[rel=canonical]").attr("href");
      if (!canonical || new URL(canonical, url).href !== url) throw new Error("Unexpected Tyresö pool inventory page");
      const lines = facilityPageText($, "Tyresö Aquarena");
      if (!lines.some(line => /\bfamiljebad med rutschbana, bubbelpool, strömkanal och barnbassäng\b/iu.test(line))) {
        throw new Error("Missing Tyresö Aquarena family-pool inventory");
      }
      return { url, checkedAt };
    });
    const previous = prior?.sources.poolMeasurements?.url === url ? prior.sources.poolMeasurements : undefined;
    if (verified || previous) {
      const records = [["Bubbelpool", /^bubbelpool(?:en)?$/iu], ["Strömbassäng", /^ström(?:bassäng|kanal)(?:en)?$/iu]];
      for (const [name, pattern] of records) {
        if (section.pools.some(pool => pattern.test(pool.name))) continue;
        const carried = prior?.pools?.find(pool => pool.kind === "leisure" && pattern.test(pool.name));
        if (verified || carried) section.pools.push(carried || { name, kind: "leisure" });
      }
      section.sources.poolMeasurements = verified ?? previous;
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
    const teachingName = /^undervisningsbassäng(?:en)?$/iu;
    const pool = findPool(section.pools, "teaching", teachingName);
    if (!pool || (pool.temperature !== undefined || pool.temperatureApproximate !== undefined) && pool.temperatureSource?.url !== schoolUrl) return;
    const application = await officialLines(schoolUrl, "Om simhallarna", fetchOfficial, trySource);
    const previous = findPool(prior?.pools ?? [], "teaching", teachingName);
    const currentTemperature = application && distinct(application
      .filter(line => /^Näckenbadet ligger vid Saltsjöbadens Idrottsplats, Neglingevägen 2 i Saltsjöbaden[.]/iu.test(line))
      .map(line => Number(/Temperaturen i undervisningsbassängen är (\d+(?:[,.]\d+)?)\s*°C(?:[.]|$)/iu.exec(line)?.[1]?.replace(",", "."))));
    if (currentTemperature && currentTemperature >= 15 && currentTemperature <= 38) {
      pool.temperature = [currentTemperature, currentTemperature];
      pool.temperatureSource = { url: schoolUrl, checkedAt };
    } else if (application === undefined && previous?.temperatureSource?.url === schoolUrl && previous.temperature) {
      pool.temperature = previous.temperature;
      pool.temperatureSource = previous.temperatureSource;
    } else if (pool.temperatureSource?.url === schoolUrl) {
      delete pool.temperature;
      delete pool.temperatureSource;
    }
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
    const ownDepth = /^12-metersbassängen är \d(?:,\d+)?–\d(?:,\d+)? m djup[.]$/u;
    const spans = lines?.flatMap(line => {
      const match = /\bHär finns en 12-metersbassäng vars djup är mellan (\d{2,3}) cm till (\d(?:[,.]\d+)?) m[.]/iu.exec(line);
      if (!match) return [];
      const from = Number(match[1]) / 100, to = Number(match[2].replace(",", "."));
      return from > 0 && from <= to && to <= 5
        ? [`12-metersbassängen är ${String(from).replace(".", ",")}–${String(to).replace(".", ",")} m djup.`] : [];
    });
    const notes = [...new Set(spans ?? [])];
    const note = notes.length === 1 ? notes[0] : lines === undefined && prior?.sources.poolMeasurements?.url === url
      ? prior.visit?.notes.find(value => ownDepth.test(value)) : undefined;
    if (note || section.visit?.notes.some(value => ownDepth.test(value))) {
      const visit = section.visit ?? { notes: [], links: [] };
      section.visit = { notes: [...visit.notes.filter(value => !ownDepth.test(value)), ...(note ? [note] : [])],
        links: note && !visit.links.some(link => link.url === url) ? [...visit.links, { title: measurementLink, url }] : visit.links };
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
