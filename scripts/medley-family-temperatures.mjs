import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { waterTemperature } from "./medley-pool-temperatures.mjs";

// The family-bath descriptions link the water temperature to a named pool.
// A venue-wide minimum/maximum also appears on many pages and is never a pool reading.
const reviewedFamilyPages = new Set(["centralbadet", "hjortensbergsbadet", "jarfallabadet", "logarangsbadet",
  "munktellbadet", "sollentuna-sim-och-sporthall", "taby-simhall", "tyreso-aquarena", "vilundabadet"]);

const names = new Map([
  ["stora bassängen", ["Simbassäng", "lap"]], ["äventyret", ["Äventyrsbad", "leisure"]],
  ["hoppbassängen", ["Hoppbassäng", "diving"]], ["undervisningsbassäng", ["Undervisningsbassäng", "teaching"]],
  ["undervisningsbassängen", ["Undervisningsbassäng", "teaching"]], ["multibassängen", ["Multibassäng", "teaching"]],
  ["multibassängerna", ["Multibassäng", "teaching"]], ["croco island", ["Croco Island", "leisure"]],
]);

function basinKey(pool) {
  if (pool.kind === "lap") return "lap";
  const name = pool.name.toLowerCase();
  if (/^(?:multibassäng|undervisningsbassäng|hoppbassäng|varmbassäng|bubbelpool)(?:en)?$/u.test(name)) return name.replace(/en$/u, "");
  if (/^barnbassäng(?:en)?$|^barnplask$|^croco island$/u.test(name)) return "barnplask";
  return name;
}

export function familyPoolTemperatures($) {
  const pools = new Map();
  const add = (name, kind, reading, quantity) => {
    const temperature = waterTemperature(reading);
    if (!temperature) return;
    const pool = { name, kind, temperature, ...(quantity && { quantity }) };
    const key = basinKey(pool), prior = pools.get(key);
    if (prior === null || prior && String(prior.temperature) !== String(temperature)) pools.set(key, null);
    else pools.set(key, pool);
  };
  for (const node of $("main article p")) {
    const line = normal($(node).text()).replace(/^Bassänger för lek och motion\s*/iu, "");
    if (/just nu|för tillfället|tidigare|vattnet höjs|under babysim|vid babysim|temperaturen höjs/iu.test(line)) continue;
    for (const match of line.matchAll(/\b[Ii] (stora bassängen(?: och äventyret)?|undervisningsbassängen(?: och Croco Island)?|multibassängen|undervisnings- och multibassängerna) (?:är vattentemperaturen )?(?:ca\.?|cirka)\s+(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*[°º]\s*C)\b/gu)) {
      const labels = match[1].toLowerCase().replace("undervisnings- och", "undervisningsbassängen och").split(" och ");
      for (const label of labels) add(...names.get(label), match[2]);
    }
    const pair = line.match(/\btvå multibassänger med (\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)? graders värme)\b/iu);
    if (pair) add("Multibassäng", "teaching", pair[1], 2);
    const warm = line.match(/\ben varmbassäng med behagliga (\d+(?:[.,]\d+)?\s*[°º]\s*C) i vattnet/iu);
    if (warm) add("Varmbassäng", "leisure", warm[1]);
    if (/^(?:1 )?bubbelpool \d/iu.test(line)) add("Bubbelpool", "leisure", line);
    // Single-basin paragraphs name the basin first, then describe its dimensions and usual temperature.
    const label = line.match(/^(?:I vår )?(Undervisningsbassäng(?:en)?|Multibassängen|Hoppbassängen)\b/iu)?.[1]?.toLowerCase();
    if (label && /temperatur(?:en)?\s+(?:i undervisningsbassängen\s+)?(?:håller |är )?\d/iu.test(line)) add(...names.get(label), line);
    if (/^(?:Den (?:stora bassängen|största simbassängen)|Här i [^.]*har vi (?:en )?\d+-metersbassäng)\b/iu.test(line)
      && /(?:temperatur(?:en)? (?:på |är )?\d|håller \d+(?:[.,]\d+)? graders temperatur)/iu.test(line)) add("Simbassäng", "lap", line);
  }
  for (const node of $("main article li")) {
    const adultHotTub = normal($(node).text()).match(/^Vuxenbubbelpool (\d+(?:[.,]\d+)?)\s*[°º]$/iu);
    if (adultHotTub) add("Vuxenbubbelpool", "leisure", adultHotTub[1] + "°C");
  }
  return [...pools.values()].filter(Boolean);
}

const familyDepthLink = "Bassängdjup i Täbys familjebad";
const familyDepthPatterns = [
  ["Barnplasket", /^Barnplask, djup (\d+,\d+) meter$/iu],
  ["Bassängen med strömkanal och vattenfall", /^Bassäng med strömkanal och vattenfall (\d+,\d+) meter djup$/iu],
  ["Barnbubbelpoolen", /^Barnbubbelpool (\d+,\d+) meter$/iu],
];

function tabyFamilyDepths($) {
  const lines = $("main article .fact-box li").toArray().map(node => normal($(node).text()));
  return familyDepthPatterns.flatMap(([label, pattern]) => {
    const values = new Set(lines.flatMap(line => pattern.exec(line)?.slice(1) ?? []));
    return values.size === 1 ? [`${label} är ${values.values().next().value} meter ${label === "Barnplasket" ? "djupt" : "djup"}.`] : [];
  });
}

const logarangenPoolNames = ["Multibassäng", "Hoppbassäng", "Undervisningsbassäng"];
const familyDimensionsLink = "Bassängmått hos Medley";

function logarangenFamilyDimensions($) {
  const lines = $("main article p").toArray().map(node =>
    normal($(node).text()).replace(/^Bassänger för lek och motion\s*/iu, ""));
  const dimensions = logarangenPoolNames.flatMap(name => {
    const pattern = new RegExp(`^${name}en är (\\d+(?:,\\d+)?)\\s*[x×]\\s*(\\d+(?:,\\d+)?)\\s*meter med ett djup på (\\d+(?:,\\d+)?)(?:\\s*[-–]\\s*(\\d+(?:,\\d+)?))? meter och (?:med )?höj- och sänkbar botten\\.`, "iu");
    const matches = lines.map(line => pattern.exec(line)).filter(Boolean);
    if (matches.length !== 1) return [];
    const [, sideA, sideB, minimum, maximum] = matches[0];
    const ordered = [sideA, sideB].sort((a, b) => Number(b.replace(",", ".")) - Number(a.replace(",", ".")));
    const [length, width] = ordered;
    const depth = maximum ? `har reglerbart djup ${minimum}–${maximum} meter.`
      : `har höj- och sänkbar botten med ett angivet djup på ${minimum} meter.`;
    return [{ name, length: Number(length.replace(",", ".")), note: `${name}en är ${length} × ${width} meter och ${depth}` }];
  });
  const lap = lines.find(line => line.startsWith("Den stora bassängen passar utmärkt för motionssimning"));
  const lapDepth = lap?.match(/\bBassängen är (\d+)\s*[x×]\s*(\d+) meter och har ett djup på 23an på (\d+,\d+)\s*[-–]\s*(\d+(?:,\d+)?)m och 25an på (\d+(?:,\d+)?)m\./u);
  if (lapDepth) dimensions.unshift({
    note: `50-metersbassängen är ${lapDepth[1]} × ${lapDepth[2]} meter. Djupet är ${lapDepth[3]}–${lapDepth[4]} meter i 23-metersdelen och ${lapDepth[5]} meter i 25-metersdelen.`,
  });
  const splash = lines.find(line => /^Och för de allra minsta finns ett leklandskap,/iu.test(line))
    ?.match(/, (\d+)\s*[-–]\s*(\d+) cm,/u);
  if (splash) dimensions.push({ note: `Barnplasket är ${splash[1]}–${splash[2]} centimeter djupt.` });
  return dimensions;
}

function applyLogarangenDimensions(section, current, prior, url) {
  const priorEvidence = prior?.visit?.links.some(link => link.url === url && link.title === familyDimensionsLink);
  const dimensions = current ?? (priorEvidence ? prior.pools.filter(pool => logarangenPoolNames.includes(pool.name)) : []);
  for (const { name, length } of dimensions) {
    const pool = section.pools.find(pool => pool.name === name);
    if (pool && length) pool.length = length;
  }
  const notes = current?.map(({ note }) => note) ?? (priorEvidence
    ? prior.visit.notes.filter(note => /^(?:50-metersbassängen|Multibassängen|Hoppbassängen|Undervisningsbassängen|Barnplasket) är \d/iu.test(note)) : []);
  if (!notes.length) return;
  section.visit ??= { notes: [], links: [] };
  section.visit.notes.push(...notes);
  section.visit.links.push({ title: familyDimensionsLink, url });
}

export async function collectFamilyPoolTemperatures(venue, section, prior, facts, fetchOfficial, trySource, checkedAt) {
  if (!reviewedFamilyPages.has(venue.id)) return;
  const url = venue.url + (venue.id === "sollentuna-sim-och-sporthall" ? "familjebad/" : "bad/familjebad/");
  if (!facts) {
    if (prior?.sources.details?.url === url) section.sources.details = prior.sources.details;
    if (venue.id !== "taby-simhall" && venue.id !== "logarangsbadet") return;
  }
  const current = facts && await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url) throw new Error("Unrecognized Medley family-bath page");
    return {
      readings: familyPoolTemperatures($).map(pool => ({ ...pool, temperatureSource: { url, checkedAt } })),
      depths: venue.id === "taby-simhall" ? tabyFamilyDepths($) : [],
      dimensions: venue.id === "logarangsbadet" ? logarangenFamilyDimensions($) : undefined,
    };
  });
  if (venue.id === "taby-simhall") {
    const depths = current?.depths ?? (prior?.visit?.links.some(link => link.url === url && link.title === familyDepthLink)
      ? prior.visit.notes.filter(note => familyDepthPatterns.some(([label]) => note.startsWith(label + " är ") && / meter djupt?\.$/u.test(note))) : []);
    if (depths.length) {
      section.visit ??= { notes: [], links: [] };
      section.visit.notes.push(...depths);
      section.visit.links.push({ title: familyDepthLink, url });
    }
  }
  if (venue.id === "logarangsbadet" && !facts) applyLogarangenDimensions(section, undefined, prior, url);
  if (!facts) return;
  const readings = current?.readings ?? prior?.pools?.filter(pool => pool.temperatureSource?.url === url) ?? [];
  if (!readings.length && venue.id !== "logarangsbadet") return;
  for (const reading of readings) {
    const matches = section.pools.filter(pool => basinKey(pool) === basinKey(reading));
    // The basic Medley parser uses the teaching category for a multibassäng.
    if (!matches.length && reading.name === "Multibassäng" && !/undervisningsbassäng/iu.test(load(facts)("main").text())) {
      matches.push(...section.pools.filter(pool => /^undervisningsbassäng$/iu.test(pool.name)));
    }
    if (matches.length > 1 || reading.kind === "lap" && !matches.length) continue;
    const pool = matches[0];
    if (pool) {
      if (pool.temperature) continue;
      Object.assign(pool, { ...(reading.kind !== "lap" && { name: reading.name }), temperature: reading.temperature,
        temperatureSource: reading.temperatureSource, ...(reading.quantity && { quantity: reading.quantity }) });
    } else section.pools.push(reading);
  }
  const evidence = section.pools.find(pool => pool.temperatureSource?.url === url);
  if (evidence) section.sources.details = evidence.temperatureSource;
  if (venue.id === "logarangsbadet") applyLogarangenDimensions(section, current?.dimensions, prior, url);
}
