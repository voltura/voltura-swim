import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { facilityPageText, visitorInfoLines } from "./visitor-amenities.mjs";

const number = value => Number(value.replace(",", "."));

export function himlabadetOutdoorDetails($, _url, venue) {
  const rows = facilityPageText($, "Sommarbad mitt i stan!").flatMap(line => line.split(/(?<=\.)\s+/u));
  const notes = [];
  for (const [label, sourceName] of [
    ["50-metersbassängen", "50-metersbassängen"],
    ["Mellanbassängen", "Mellanbassängen"],
    ["Plaskbassängen", "Barnplasken"],
  ]) {
    const pattern = new RegExp(`^${sourceName} (\\d{1,3})\\s*[-–]\\s*(\\d{1,3}) cm djup\\.$`, "u");
    const matches = rows.map(row => pattern.exec(row)).filter(Boolean);
    if (matches.length !== 1) continue;
    const [, shallow, deep] = matches[0];
    if (Number(shallow) <= Number(deep)) notes.push(`${label} är ${shallow}–${deep} centimeter djup.`);
  }
  return { pools: venue.pools, notes, schedules: [] };
}

export function svedalaOutdoorPoolDetails($, _url, venue) {
  const rows = facilityPageText($, "Bassänger");
  const notes = [];
  const pools = venue.pools.map(pool => {
    const label = { lap: "Simbassäng", teaching: "Undervisnings-?bassäng" }[pool.kind];
    if (!label) return pool;
    const pattern = new RegExp(`^${label}, (\\d+(?:,\\d+)?)\\s*[x×]\\s*(\\d+(?:,\\d+)?) meter\\. Djup (\\d+(?:,\\d+)?)\\s*[-–]\\s*(\\d+(?:,\\d+)?) meter\\.$`, "iu");
    const readings = rows.flatMap(row => pattern.exec(row)?.slice(1) ?? []);
    if (readings.length !== 4) return pool;
    const [length, width, minimum, maximum] = readings;
    if (number(width) <= 0 || number(length) < number(width) || number(minimum) > number(maximum)) return pool;
    notes.push(`${pool.name} är ${length} × ${width} meter och ${minimum}–${maximum} meter djup.`);
    return { ...pool, length: number(length) };
  });
  if (venue.id === "bara-badsjo" && rows.includes("En stor bassäng som är rundformad med sluttande golv")) {
    notes.push("Stora bassängen är rund och har sluttande botten.");
  }
  const weather = facilityPageText($, "Vattentemperatur").some(line => /^Temperaturen kan skilja sig något från dag till dag beroende på vädret/iu.test(line));
  if (weather) notes.push("Vattentemperaturen varierar med vädret.");
  return { pools, notes, schedules: [] };
}

export function parkbadetKronanDetails($, url, venue, checkedAt) {
  const lines = facilityPageText($, venue.name);
  const description = lines.find(line => /^Huvudbassängen\b/iu.test(line)) ?? "";
  const size = description.match(/^Huvudbassängen är (\d{1,2})\s*[x×]\s*(\d{1,2}) meter\b/iu);
  const water = description.match(/vattentemperatur på (cirka )?([\d., –-]+(?:grader|°\s*C))/iu);
  const temperature = water && temperatures(water[2], true).temperature;
  const reading = temperature && (water[1] && temperature[0] === temperature[1]
    ? { temperatureApproximate: temperature[0] }
    : { temperature });
  const pools = size ? [{ name: "Huvudbassäng", kind: "lap", length: Number(size[1]), ...reading,
    ...(reading && { temperatureSource: { url, checkedAt } }) }] : [];
  if (/För de små barnen finns en liten badbassäng/iu.test(lines.join(" "))) {
    pools.push({ name: "Barnbassäng", kind: "leisure" });
  }
  const directions = lines.find(line => /^Parkbadet Kronan ligger i /iu.test(line));
  const depth = description.match(/vattnet är som djupast (\d+(?:[,.]\d+)?) meter/iu)?.[1];
  const notes = [size && `Huvudbassängen är ${size[1]} × ${size[2]} meter${depth ? " och som djupast " + depth + " meter" : ""}.`,
    directions].filter(Boolean);
  return { pools, notes, schedules: [] };
}

export function koppelhallanDetails($) {
  // The river bathing site has the same name elsewhere on the shared municipal page.
  const lines = facilityPageText($, "Tempererat Utomhusbad");
  const description = lines.find(line => /^Koppelhällan består av /iu.test(line)) ?? "";
  const count = description.match(/^Koppelhällan består av (två|tre|fyra|[1-9]\d?) tempererade utomhuspooler\b/iu)?.[1];
  const pools = count ? [{ name: "Tempererade utomhuspooler", kind: "leisure",
    quantity: ({ två: 2, tre: 3, fyra: 4 })[count.toLowerCase()] ?? Number(count) }] : [];
  const directions = description.match(/Området ligger (?:intill|bredvid|vid) [^.!?]+[.!?]?/iu)?.[0];
  return { pools, notes: directions ? [directions] : [], schedules: [] };
}

export function ronnebyPoolDetails($, _url, venue) {
  const lines = facilityPageText($, venue.name);
  const text = lines.join(" ");
  const basin = text.match(/Simhallen har en (\d{1,2}) meters bassäng( och bastu)?\b/iu);
  const pools = basin ? [{ name: "Simbassäng", kind: "lap", length: Number(basin[1]) }] : [];
  const amenities = [];
  if (basin?.[2]) amenities.push("sauna");
  const lift = lines.find(line => /finns en stollift som hjälpmedel för att underlätta badet/iu.test(line));
  if (lift) amenities.push("accessible");
  const depth = text.match(/Bassängen har en grund del med ett djup från [\d,]+ meter till [\d,]+ meter samt en djupare del med ett djup på [\d,]+ meter\./iu)?.[0];
  return { pools, amenities, notes: [depth, lift].filter(Boolean), schedules: [] };
}

export function piteaPoolDetails($, url, venue, checkedAt) {
  const rows = $("main .panel").filter((_, panel) =>
    normal($(panel).children(".panel-heading").text()) === venue.poolPanel).find(".panel-body p");
  const notes = [];
  const localized = value => String(value).replace(".", ",");
  const pools = venue.pools.map(pool => {
    const scoped = rows.filter((_, row) => {
      const label = normal($(row).children("strong").text());
      return label === pool.name || !label && venue.pools.length === 1;
    });
    const measurements = scoped.toArray().flatMap(row => {
      const copy = $(row).clone();
      copy.children("strong").remove();
      const text = normal(copy.text());
      const reading = text.match(/^Bassängens mått (\d{1,2}(?:[.,]\d+)?)\s*[x×]\s*(\d{1,2}(?:[.,]\d+)?) m, djup (\d(?:[.,]\d+)?)\s*[-–]\s*(\d(?:[.,]\d+)?) m, vattentemp (\d{2}(?:[.,]\d+)?)°$/u);
      return reading ? [reading.slice(1).map(number)] : [];
    });
    if (measurements.length !== 1) return pool;
    const [sideA, sideB, shallow, deep, water] = measurements[0];
    const length = Math.max(sideA, sideB), width = Math.min(sideA, sideB);
    if (width <= 0 || shallow > deep || water <= 0 || water > 45) return pool;
    const sizes = [length, width, shallow, deep].map(localized);
    notes.push(`${pool.name} är ${sizes[0]} × ${sizes[1]} meter och ${sizes[2]}–${sizes[3]} meter djup.`);
    return { ...pool, length, temperature: [water, water], temperatureSource: { url, checkedAt } };
  });
  if (notes.length) return { pools, notes, schedules: [] };
}

export function hakkasPoolDetails($, _url, venue) {
  const inventory = facilityPageText($, venue.name).find(line => /^Här finns en /iu.test(line) && /bassäng/iu.test(line)) ?? "";
  const items = inventory.replace(/^Här finns /iu, "").replace(/\.$/u, "").split(/,\s+|\s+(?:samt|och)\s+/iu);
  const length = items[0].match(/^en (\d{1,2}(?:[.,]\d+)?)\s*[-– ]meters?\s*bassäng$/iu);
  const amenities = [];
  if (items.some(item => /^(?:ett )?(?:mini)?gym$/iu.test(item))) amenities.push("gym");
  if (items.some(item => /^(?:en )?bastu$/iu.test(item))) amenities.push("sauna");
  const pools = length ? [{ name: "Simbassäng", kind: "lap", length: number(length[1]) }] : [];
  return { pools, amenities, notes: [], schedules: [] };
}

export function halmstadOutdoorPoolDetails($, _url, venue) {
  const rows = facilityPageText($, "Bassängdjup");
  const labels = new Map([
    ["Stora bassängen", "Motionsbassängen"],
    ["Mellanbassängen", "Undervisningsbassängen"],
    ["Lilla bassängen", venue.id === "simstadion-brottet" ? "Småbarnsbassängen" : "Barnbassängen"],
    ["Lilla bassängens djup", "Barnbassängen"],
    ["Hopphålan", "Hopphålan"],
  ]);
  const depths = new Map();
  for (const row of rows) {
    const reading = row.match(/^([^:]+):\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*cm$/u);
    if (!reading) continue;
    const [, label, minimum, maximum] = reading;
    const pool = labels.get(label);
    if (!pool || maximum && Number(maximum) < Number(minimum)) continue;
    const depth = maximum ? minimum + "–" + maximum : minimum;
    if (depths.has(pool) && depths.get(pool) !== depth) depths.set(pool, null);
    else depths.set(pool, depth);
  }
  const notes = [...depths].flatMap(([pool, depth]) => depth ? [`${pool} är ${depth} centimeter djup.`] : []);
  return { pools: venue.pools, notes, schedules: [] };
}

export function malmoOutdoorPoolDetails($, _url, venue) {
  if (venue.id === "segevangsbadet") {
    const sizes = $(".sa-paragraph__body p").toArray().flatMap(node => {
      const description = normal($(node).text());
      if (!/^Segevångsbadet byggdes\b/iu.test(description)) return [];
      const size = description.match(/\ben (\d{1,2})\s*m\s*[x×]\s*(\d{1,2})\s*m undervisningsbassäng\b/iu);
      return size ? [size.slice(1).map(Number)] : [];
    });
    if (sizes.length !== 1 || sizes[0].some(size => size <= 0)) return { pools: venue.pools, notes: [], schedules: [] };
    const length = Math.max(...sizes[0]), width = Math.min(...sizes[0]);
    const pools = venue.pools.map(pool => pool.kind === "teaching" ? { ...pool, length } : pool);
    return { pools, notes: [`Undervisningsbassängen är ${length} × ${width} meter.`], schedules: [] };
  }
  const intro = visitorInfoLines($).find(line =>
    line.startsWith(venue.name + " består av ") && /\b50-metersbassäng\b/iu.test(line))?.split(".")[0] ?? "";
  const pools = [...venue.pools];
  if (/\ben undervisningsbassäng\b/iu.test(intro)) pools.push({ name: "Undervisningsbassäng", kind: "teaching" });
  const splash = intro.match(/\ben (plaskbassäng|plaskpool)\b/iu)?.[1];
  if (splash) pools.push({ name: splash === "plaskpool" ? "Plaskpool" : "Plaskbassäng", kind: "leisure" });
  return { pools, notes: [], schedules: [] };
}

export function lundOutdoorPoolDetails($, _url, venue) {
  const descriptions = facilityPageText($, venue.name);
  const namedStart = "På " + venue.name + " finns ";
  const inventory = descriptions.find(line =>
    (line.startsWith(namedStart) || line.startsWith(venue.name + " är ett friluftsbad med ")) && /bassäng/iu.test(line));
  if (!inventory) return;
  const pools = [];
  const lap = inventory.match(/(\d{1,2})[- ]metersbassäng/iu);
  if (lap) pools.push({ name: lap[1] + "-metersbassäng", kind: "lap", length: Number(lap[1]) });
  else if (/\ben simbassäng/iu.test(inventory)) pools.push({ ...venue.pools.find(pool => pool.kind === "lap"), name: "Simbassäng", kind: "lap" });
  for (const [name, kind] of [["Undervisningsbassäng", "teaching"], ["Barnbassäng", "leisure"], ["Plaskbassäng", "leisure"], ["Hoppbassäng", "diving"]]) {
    if (inventory.toLocaleLowerCase("sv").includes(name.toLocaleLowerCase("sv"))) pools.push({ name, kind });
  }
  if (!pools.length) return undefined;
  const hasKiosk = descriptions.flatMap(line => line.split(/(?<=[.!?])\s+/u)).some(sentence =>
    sentence.startsWith(namedStart) && /(?:,|\boch)\s+(?:en )?kiosk\.?$/iu.test(sentence));
  const amenities = hasKiosk ? ["cafe"] : [];
  const temperature = facilityPageText($, "Vattentemperatur").find(line =>
    /^Temperaturen på friluftsbaden är generellt \d{2} grader men det är väderberoende\.$/iu.test(line));
  const notes = temperature ? [temperature] : [];
  const panel = $("main h3").filter((_, node) => normal($(node).text()) === venue.name)
    .closest(".consid-accordion").next(".consid-accordion__content");
  const depthRows = panel.find("h3").filter((_, node) => normal($(node).text()) === "Bassängmått").next("ul").children("li");
  const dimensions = depthRows.toArray().flatMap(node => {
    const match = normal($(node).text()).match(/^(?:(\d{2})-metersbassäng|(Undervisningsbassäng(?:en)?|Hoppbassäng|Plasken))\. Djup (\d{1,3}(?:[-–]\d{1,3}){0,2}) cm\.$/iu);
    if (!match) return [];
    const [, length, label, depth] = match;
    const pool = length ? { name: `${length}-metersbassäng`, length: Number(length), kind: "lap" }
      : /^Undervisning/iu.test(label) ? { name: "Undervisningsbassäng", kind: "teaching" }
      : /^Hoppbassäng$/iu.test(label) ? { name: "Hoppbassäng", kind: "diving" }
      : { name: "Plaskbassäng", kind: "leisure" };
    return [{ pool, note: `${pool.name}. Djup ${depth.replaceAll("-", "–")} cm.` }];
  });
  // Use the more specific depth list only when it accounts for the complete basin inventory.
  if (dimensions.length === pools.length && new Set(dimensions.map(({ pool }) => pool.name)).size === pools.length) {
    notes.unshift(...dimensions.map(({ note }) => note));
    return { pools: dimensions.map(({ pool }) => pool), notes, amenities, schedules: [] };
  }
  return { pools, notes, amenities, schedules: [] };
}

const swedishCounts = new Map([["en", 1], ["två", 2], ["tre", 3], ["fyra", 4], ["fem", 5], ["sex", 6], ["sju", 7], ["åtta", 8], ["nio", 9], ["tio", 10]]);
const laneNumber = value => swedishCounts.get(value.toLowerCase()) ?? Number(value);

export function poolMeasurements(text) {
  const size = text.match(/(\d+(?:[.,]\d+)?)\s*(?:[-– ]meters(?:bassäng|banor)|[x×]\s*\d+(?:[.,]\d+)?\s*meter\b)/iu);
  const laneCount = text.match(/(?<![\p{L}\d])(\d+|en|två|tre|fyra|fem|sex|sju|åtta|nio|tio)(?:\s*st\b|\s+stycken)?\s+(?:motionssim|sim)?banor\b/iu);
  const degrees = text.match(/(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*grader\b/iu);
  const length = size && number(size[1]);
  const lanes = laneCount && laneNumber(laneCount[1]);
  const min = degrees && number(degrees[1]), max = degrees && number(degrees[2] ?? degrees[1]);
  return { ...(length > 0 && { length }), ...(lanes > 0 && { lanes }), ...(min > 0 && max >= min && max <= 45 && { temperature: [min, max] }) };
}

export function sorredsbadetPoolDetails($) {
  const heading = $("main h1").filter((_, node) => /^Sörredsbadet\b/iu.test(normal($(node).text()))).first();
  const introduction = normal(heading.nextUntil("h1,h2,h3", "p").text());
  const length = introduction.match(/Simhallen är utrustad med en (?:relativt grund )?(\d{1,2}(?:[.,]\d+)?)\s*[-– ]?meters?\s*bassäng\b/iu);
  const pools = length ? [{ name: "Simbassäng", kind: "lap", length: number(length[1]) }] : [];
  return { pools, schedules: [], notes: [] };
}

function temperatures(text, valueOnly = false, prefix) {
  const original = valueOnly ? text.trim().replace(/\.$/u, "") : text;
  const value = valueOnly ? original.replace(/^(?:cirka|ca\.?)\s+/iu, "") : original;
  const range = value.replace(/\bmellan\s+(\d{1,2}(?:[.,]\d+)?)\s+och\s+(\d{1,2}(?:[.,]\d+)?)/giu, "$1–$2");
  const match = range.match(/(\d{1,2}(?:[.,]\d+)?)(?:(?:\s*[-–]\s*|\s+till\s+)(\d{1,2}(?:[.,]\d+)?))?\s*(?:[°º]\s*C\b|[°º](?!\p{L}|\s*F(?!\p{L}))|(?:- ?|varma\s+)?grad(?:er|ig[at])\b)/iu);
  if (!match || (valueOnly && match[0] !== range)) return {};
  const min = number(match[1]), max = number(match[2] ?? match[1]);
  if (!(min > 0 && min <= max && max <= 45)) return {};
  if (prefix !== undefined) {
    // At some named sources the qualifier belongs to the reviewed prefix;
    // at others it sits in the value. Only a qualifier directly before the
    // selected degrees counts. "Cirka 65 kvadratmeter" is about floor area.
    const before = prefix + original.slice(0, original.length - value.length) + range.slice(0, match.index);
    if (/(?:^|\s)(?:cirka|ca\.?|omkring|kring|runt|ungefär)\s*$/iu.test(before)) {
      return min === max ? { temperatureApproximate: min } : { temperatureRangeApproximate: [min, max] };
    }
  }
  return { temperature: [min, max] };
}

export function hagabadetPoolDetails($, url, venue, checkedAt) {
  const lines = facilityPageText($, "Badanläggning");
  const lap = lines.find(line => /^25 meters-bassäng med en temperatur på /iu.test(line));
  const splash = lines.find(line => /^Plaskbassäng med temperatur på cirka /iu.test(line));
  const temperature = temperatures(lap?.match(/^25 meters-bassäng med en temperatur på ([\d,]+ grader)\./iu)?.[1] ?? "", true).temperature;
  const approximate = temperatures(splash?.match(/^Plaskbassäng med temperatur på cirka ([\d,]+ grader)\b/iu)?.[1] ?? "", true).temperature;
  const thursday = temperatures(lap?.match(/\. Varje torsdag är det ([\d,]+ grader)\./iu)?.[1] ?? "", true).temperature;
  const temperatureSource = { url, checkedAt };
  const pools = venue.pools.map(pool => {
    if (pool.name === "25 m" && temperature) return { ...pool, temperature, temperatureSource };
    if (pool.name === "Plaskbassäng" && approximate) return { ...pool, temperatureApproximate: approximate[0], temperatureSource };
    return pool;
  });
  if (lines.some(line => /^Bubbelpool\.?$/iu.test(line))) pools.push({ name: "Bubbelpool", kind: "leisure" });
  const notes = thursday ? [`På torsdagar håller 25-metersbassängen ${String(thursday[0]).replace(".", ",")} grader.`] : [];
  return { pools, notes, schedules: [] };
}

export async function collectActicPoolTemperature(venue, section, prior, fetchOfficial, trySource, checkedAt) {
  const { url, heading } = venue.swimSchool;
  const laps = section.pools.filter(pool => pool.kind === "lap" && pool.length === 25);
  if (laps.length !== 1 || laps[0].temperature) return;
  const [lap] = laps;
  const current = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if (normal($("main h1").first().text()) !== "Simskola" || normal($("main h2").first().text()) !== heading) {
      throw new Error("Unrecognized Actic swim school page for " + venue.name);
    }
    // Actic's Delphinenbadet facility page describes a single swimming basin.
    const delphinen = venue.id === "delphinenbadet" && section.pools.length === 1;
    const entries = $(delphinen ? "main li" : "main p").toArray().map(node => normal($(node).text()));
    const prefix = delphinen ? /^Vattentemperatur:\s*/iu
      : /^Simskolan bedrivs i en 25-metersbassäng med en vattentemperatur på\s*/iu;
    const readings = entries.filter(entry => prefix.test(entry)).map(entry => {
      const value = entry.replace(prefix, "").match(/^(?:(?:ca\.?|cirka)\s+)?\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:grader\b|°\s*C)/iu);
      return value && temperatures(value[0]).temperature;
    }).filter(Boolean);
    return readings.length === 1 ? { temperature: readings[0], temperatureSource: { url, checkedAt } } : {};
  });
  const reading = current ?? prior?.pools?.find(pool =>
    pool.name === lap.name && pool.kind === lap.kind && pool.length === lap.length && pool.temperatureSource?.url === url);
  if (!reading?.temperature) return;
  const { temperature, temperatureSource } = reading;
  section.pools = section.pools.map(pool => pool === lap ? { ...pool, temperature, temperatureSource } : pool);
  section.sources.details ??= temperatureSource;
}

function refreshPoolReadings(section, prior, config, html, source, field, read, sourceField = field + "Source") {
  const { heading, headings = {}, prefixes = {}, allPoolsPrefix, suffixes = {}, selector, selectors = {}, splitLineBreaks, splitSentences, splitOn } = config;
  const qualified = field === "temperature" && config.preserveApproximation;
  const fields = qualified ? ["temperature", "temperatureApproximate", "temperatureRangeApproximate"] : [field];
  const apply = (pool, values, evidence) => {
    if (qualified && (pool.temperatureMinimum || pool.temperatureSource && pool.temperatureSource.url !== evidence.url)) return pool;
    const updated = { ...pool };
    for (const key of fields) delete updated[key];
    return { ...updated, ...values, [sourceField]: evidence };
  };
  const $ = html === undefined ? undefined : load(html);
  const selectedLines = selection => $(selection).toArray().flatMap(node => {
    if (!splitLineBreaks) return [normal($(node).text())];
    const copy = $(node).clone();
    copy.find("br").replaceWith("\n");
    return copy.text().split("\n").map(normal);
  });
  const selected = $ && selector ? selectedLines(selector) : undefined;
  const lines = selected ?? ($ ? (heading ? facilityPageText($, heading) : visitorInfoLines($)) : []);
  section.pools = section.pools.map(pool => {
    const poolHeading = headings[pool.name];
    const poolSelector = selectors[pool.name];
    const prefix = (prefixes[pool.name] ?? allPoolsPrefix)?.toLocaleLowerCase("sv");
    const suffix = suffixes[pool.name]?.toLocaleLowerCase("sv");
    if (!prefix && !suffix && !poolHeading) return pool;
    if (!$) {
      if (pool[sourceField]?.checkedAt === source.checkedAt) return pool;
      const last = prior?.pools?.find(item => item.name === pool.name && item.kind === pool.kind
        && item[sourceField]?.url === source.url);
      const saved = fields.find(key => last?.[key] !== undefined);
      return saved ? apply(pool, { [saved]: last[saved] }, last[sourceField]) : pool;
    }
    const scopedLines = poolSelector ? selectedLines(poolSelector) : poolHeading ? facilityPageText($, poolHeading) : lines;
    const groups = splitOn ? scopedLines.flatMap(line => line.split(splitOn)) : scopedLines;
    const poolLines = splitSentences ? groups.flatMap(line => line.split(/(?<=[.!?])\s+/u)) : groups;
    const readings = poolLines.filter(line => {
      const lower = line.toLocaleLowerCase("sv");
      return (!prefix || lower.startsWith(prefix)) && (!suffix || lower.endsWith(suffix));
    }).map(line => read(line, prefix?.length ?? 0)).filter(Boolean);
    if (readings.length && readings.every(value => JSON.stringify(value) === JSON.stringify(readings[0]))) {
      return apply(pool, qualified ? readings[0] : { [field]: readings[0] }, source);
    }
    if (!fields.some(key => pool[key] !== undefined) || pool[sourceField]?.url !== source.url) return pool;
    const updated = { ...pool };
    for (const key of fields) delete updated[key];
    delete updated[sourceField];
    return updated;
  });
}

export function refreshNamedPoolTemperatures(section, prior, config, html, source) {
  const field = config.approximate ? "temperatureApproximate" : "temperature";
  refreshPoolReadings(section, prior, config, html, source, field, (line, prefixLength) => {
    // A standalone reading excludes lower bounds, targets and activity-specific temperatures.
    const text = config.valueOnly ? line.slice(prefixLength) : line;
    const [water] = text.split(config.valueBefore, 1);
    // This source separates its seasonal water temperatures with a slash.
    const reading = config.seasonalRange ? water.replace(/(?<=\d)\s*\/\s*(?=\d)/gu, "–") : water;
    if (config.preserveApproximation) {
      const prefix = config.valueOnly ? line.slice(0, prefixLength) : "";
      const result = temperatures(reading, config.valueOnly, prefix);
      return Object.keys(result).length ? result : undefined;
    }
    const temperature = temperatures(reading, config.valueOnly).temperature;
    if (!config.approximate) return temperature;
    return temperature && temperature[0] === temperature[1] ? temperature[0] : undefined;
  }, "temperatureSource");
  if (config.approximate && config.replaceEqualParsedExact) {
    // At these reviewed sources the generic parser could turn "cirka" into an exact singleton.
    // Replace only equal values confirmed by this current scoped reading.
    section.pools = section.pools.map(pool => {
      if (pool.temperatureApproximate === undefined || pool.temperatureSource?.url !== source.url ||
          pool.temperatureSource.checkedAt !== source.checkedAt || pool.temperature?.length !== 2 ||
          !pool.temperature.every(value => value === pool.temperatureApproximate)) return pool;
      const { temperature: _overprecise, ...rest } = pool;
      return rest;
    });
  }
}

export function refreshNamedPoolTemperatureMinimums(section, prior, config, html, source) {
  const label = config.minimumLabel === "från" ? "från" : "minst";
  const value = config.minimumLabel === "eller varmare"
    ? String.raw`\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:grader|°\s*C)\s+eller varmare`
    : String.raw`\s+${label}\s+(\d{1,2}(?:[.,]\d+)?)\s*(?:grader|°\s*C)`;
  const end = config.suffix ?? String.raw`[.!]?$`;
  const pattern = new RegExp(config.statement + value + "(?=" + end + ")", "iu");
  refreshPoolReadings(section, prior, config, html, source, "temperatureMinimum", line => {
    const match = pattern.exec(line);
    const minimum = match && number(match[1]);
    if (minimum > 0 && minimum <= 45) return minimum;
  });
}

export function refreshNamedPoolLaneCounts(section, prior, config, html, source) {
  refreshPoolReadings(section, prior, config, html, source, "lanes", (line, prefixLength) => {
    const description = line.slice(prefixLength);
    if (!config.countRemainingLanes) {
      const listed = line.match(/^Simbanor:\s*(.*)$/iu);
      if (listed) return /^[1-9]\d?\.?$/u.test(listed[1]) ? Number.parseInt(listed[1], 10) : undefined;
      return poolMeasurements(description).lanes;
    }
    // Both groups must be explicit, including the lanes described as the remainder.
    const allocation = description.match(/^\s*(\p{L}+|\d{1,2}) banor avsedda för motionssim och de (\p{L}+|\d{1,2}) resterande banorna är för bad och lek\./iu);
    if (!allocation) return;
    const used = laneNumber(allocation[1]), remaining = laneNumber(allocation[2]);
    return used > 0 && remaining > 0 ? used + remaining : undefined;
  });
}

function scheduleLinks($, anchors, source, titleFor, origin = new URL(source).origin) {
  const links = new Map();
  for (const anchor of anchors.toArray()) {
    const title = titleFor(normal($(anchor).text()));
    if (!title) continue;
    const href = $(anchor).attr("href")?.trim();
    if (!href || href.startsWith("#")) continue;
    const url = URL.parse(href, source);
    if (url?.origin !== origin || url.protocol !== "https:" || url.username || url.password) continue;
    links.set(url.href, { title, url: url.href });
  }
  return [...links.values()];
}

const namedBasins = new Map([
  ["simbassäng", "lap"], ["barnbassäng", "leisure"], ["bubbelpool", "leisure"],
  ["multibassängen", "teaching"], ["motions-/simbassängen", "lap"], ["hopp- och lekbassängen", "diving"],
  ["barnbassängen", "leisure"], ["bubbelpoolen", "leisure"], ["varmvattenbassängen", "teaching"],
]);

export function skellefteaPoolDetails($, source) {
  const panel = $("h2 button").filter((_, node) => normal($(node).text()) === "Våra bassänger")
    .closest(".sol-collapsible").children(".sv-decoration-content");
  const pools = [], notes = [];
  for (const node of panel.find("p").toArray()) {
    const paragraph = $(node), text = normal(paragraph.text());
    const name = normal(paragraph.children("strong").first().text()).replace(/[:,]$/u, "");
    const kind = namedBasins.get(name.toLocaleLowerCase("sv"));
    if (kind) {
      const restricted = /allmänna tiderna är bara för dig med speciella behov/iu.test(text);
      pools.push({
        name: restricted ? name + " (för personer med särskilda behov)" : name,
        kind,
        ...temperatures(text),
        ...(restricted && { restricted: true }),
      });
      if (restricted || /(?:djup|avsats)/iu.test(text)) notes.push(text);
      continue;
    }
    const length = text.match(/^Vi har en (\d+(?:[.,]\d+)?) meters (?:sim)?bassäng\b/iu);
    if (length) pools.push({ name: "Simbassäng", kind: "lap", length: number(length[1]) });
    else if (/badbassäng med höj- och sänkbart golv/iu.test(text)) pools.push({ name: "Badbassäng med höj- och sänkbart golv", kind: "lap" });
    if (length || /badbassäng med höj- och sänkbart golv/iu.test(text)) {
      if (/barn(?:pool|bassäng)/iu.test(text)) pools.push({ name: "Barnbassäng", kind: "leisure" });
      if (/bubbelpool/iu.test(text)) pools.push({ name: "Bubbelpool", kind: "leisure" });
    }
  }
  const schedules = scheduleLinks($, panel.find("a[href]"), source, text => {
    if (/bokningsschemat för multibassängen/iu.test(text)) return "Bokningsschema för multibassängen";
    if (/schemat för varmvattenbassängen/iu.test(text)) return "Schema för varmvattenbassängen";
  });
  return { pools, schedules, notes };
}

export function vallentunaPoolDetails($, source) {
  const kinds = new Map([["Stora bassängen", "lap"], ["Lilla bassängen", "teaching"], ["Bubbelpoolen", "leisure"], ["Plaskpoolen", "leisure"]]);
  const pools = new Map();
  for (const node of $("p").toArray()) {
    const paragraph = $(node).clone();
    paragraph.find("br").replaceWith("\n");
    for (const line of paragraph.text().split("\n")) {
      const match = normal(line).match(/^([^:]+):\s*(.*)$/u);
      if (!match || !kinds.has(match[1])) continue;
      const [, name, details] = match;
      const dimensions = details.match(/\b(\d+(?:[.,]\d+)?)\s*[×x]\s*\d+(?:[.,]\d+)?\s*meter\b/iu);
      const lanes = details.match(/\b(\d+) banor\b/iu);
      pools.set(name, { name, kind: kinds.get(name), ...(dimensions && { length: number(dimensions[1]) }),
        ...(lanes && { lanes: Number(lanes[1]) }), ...temperatures(details) });
    }
  }
  return { pools: [...pools.values()], notes: [], schedules: scheduleLinks($, $("a[href]"), source,
    text => /^schema simhall$/iu.test(text) ? "Schema simhall" : undefined) };
}

export function botkyrkaPoolDetails(section, html) {
  const $ = load(html);
  const heading = $("main h2").filter((_, node) => normal($(node).text()) === section.name).first();
  const text = normal(heading.closest(".sv-text-portlet").next(".sv-text-portlet").find("p").text());
  const main = text.match(/(\d{1,2})-meters bassäng med (\d{1,2}) banor/iu);
  if (!main) throw new Error("Missing pool description for " + section.name);
  const pools = [{ name: "Simbassäng", kind: "lap", length: Number(main[1]), lanes: Number(main[2]) }];
  if (/grundare bassäng för barn/iu.test(text)) pools.push({ name: "Barnbassäng", kind: "leisure" });
  return { pools, notes: [], amenities: /en liten cafeteria/iu.test(text) ? ["cafe"] : [] };
}

export function huddingePoolDetails($) {
  const headings = $("main h2");
  const block = title => headings.filter((_, node) => normal($(node).text()) === title).first().nextUntil("h2");
  const kinds = new Map([["Bassäng med vattenrutschkana", "leisure"], ["Bubbelpool", "leisure"], ["Hoppbassäng", "diving"],
    ["Undervisningsbassäng", "teaching"], ["Djungellandet", "leisure"]]);
  const pools = [];
  const poolNotes = [];
  const divingHours = block("Hoppbassängen").filter("p").toArray().some(node =>
    /^På lördagar och söndagar är svikten och hoppbassängen öppna under simhallens öppettider\.$/iu.test(normal($(node).text())));
  for (const node of block("Våra bassänger").filter("ul").children("li").toArray()) {
    const row = normal($(node).text());
    const name = row.match(/^([^:]+):/u)?.[1];
    if (!name) continue;
    const kind = /^\d{1,2}-metersbassäng$/iu.test(name) ? "lap" : kinds.get(name);
    const [measurement, ...rules] = row.split(/(?<=[.!?])\s+/u);
    const cm = measurement.match(/\bdjup mellan (\d{1,3})\s*cm\s*[-–]\s*(\d{1,3})\s*cm\b/iu);
    const metres = measurement.match(/\b(\d{1,2}(?:[.,]\d+)?) meter djup\b/iu);
    const depth = cm && Number(cm[1]) <= Number(cm[2]) ? [Number(cm[1]) / 100, Number(cm[2]) / 100]
      : metres ? [number(metres[1]), number(metres[1])] : undefined;
    if (kind) pools.push({ name, kind, ...poolMeasurements(measurement), ...(depth && { depth }) });
    if (name === "25-metersbassäng") {
      const guaranteed = rules.find(rule => /^Två motionsbanor är alltid öppna för allmänheten under simhallens öppettider\.$/iu.test(rule));
      const extraCrawl = rules.find(rule => /^När det finns plats kan vi även öppna banor för crawl\.$/iu.test(rule));
      if (guaranteed) poolNotes.push([guaranteed, extraCrawl].filter(Boolean).join(" "));
    }
    if (name === "Hoppbassäng" && divingHours && rules.some(rule => /^Där finns en enmeterssvikt\.$/iu.test(rule))) {
      poolNotes.push("Hoppbassängen har en enmeterssvikt. Svikt och hoppbassäng är öppna under simhallens öppettider på lördagar och söndagar.");
    }
  }
  const notes = ["Bubbelpoolen", "Vuxensim", "Djungellandet"].map(title => normal(block(title).filter("p").first().text()))
    .filter(text => text.length > 0 && text.length <= 320);
  return { pools, schedules: [], notes: [...poolNotes, ...notes] };
}

export function ekeroPoolDetails($, source) {
  const pools = [];
  const notes = [];
  const kinds = new Map([["Multibassängen", "teaching"], ["Undervisningsbassängen", "teaching"],
    ["Rekreationsbassängen", "leisure"], ["Barnbassängen", "leisure"]]);
  for (const node of $("main h4").toArray()) {
    const heading = $(node), name = normal(heading.text());
    const length = name.match(/^(\d{1,2})-metersbassängen$/iu);
    const kind = length ? "lap" : kinds.get(name);
    if (kind) pools.push({ name, kind, ...(length && { length: Number(length[1]) }), ...temperatures(heading.next("p").text()) });
    if (kind === "lap") {
      const access = heading.nextUntil("h2,h3,h4", "p").toArray().map(item => normal($(item).text()))
        .find(text => /^Hopptornet, svikten och klätterväggen är öppna när personal finns på plats\b/iu.test(text) && text.length <= 240);
      if (access) notes.push(access);
    }
  }
  const schedule = $("main h2,main h3").filter((_, node) => normal($(node).text()) === "Bassängschema").first();
  const schedules = scheduleLinks($, schedule.parent().find("a[href]"), source,
    text => /^Bokningar i (?:multi|undervisnings|\d+ meters)bassängen$/iu.test(text) ? text : undefined, "https://ekero.interbook.se");
  return { pools, schedules, notes };
}

export function midgardsbadetOutdoorDetails($, url, venue, checkedAt, previous) {
  const main = $("main").clone();
  main.find("[hidden],[aria-hidden=true i],[inert],template,noscript,script,style").remove();
  const heading = main.find("h2").filter((_, node) => normal($(node).text()) === "Bassänger");
  if (heading.length !== 1) return;
  const block = heading.nextUntil("h2,h3");
  const notes = block.filter("p").toArray().map(node => normal($(node).text()))
    .filter(text => /^Temperaturen i utomhusbassängerna/iu.test(text));
  const note = notes.length === 1 ? notes[0] : "";
  const reading = /^Temperaturen i utomhusbassängerna är (omkring |cirka |ungefär )?(\d{1,2}(?:[.,]\d+)?)\s*[-–]\s*(\d{1,2}(?:[.,]\d+)?) grader(?: lite beroende på väder och temperatur i luften)?\.$/iu.exec(note);
  const low = reading && number(reading[2]), high = reading && number(reading[3]);
  const types = new Map([["hoppbassäng", "diving"], ["simbassängsdel", "lap"], ["baddel", "leisure"], ["liten pool för de minsta barnen", "leisure"]]);
  const pools = [];
  for (const node of block.filter("ul").find("li").toArray()) {
    const name = normal($(node).text()).match(/^en (.+?) om cirka /iu)?.[1];
    if (!types.has(name)) continue;
    const pool = { name: name[0].toLocaleUpperCase("sv") + name.slice(1), kind: types.get(name) };
    if (low > 0 && low < high && high <= 45) {
      pool[reading[1] ? "temperatureRangeApproximate" : "temperature"] = [low, high];
      if (url && checkedAt) pool.temperatureSource = { url, checkedAt };
    } else if (previous?.id === venue?.id && url) {
      const old = previous?.pools?.find(p => p.name === pool.name && p.kind === pool.kind
        && p.temperatureSource?.url === url && p.temperatureSource.checkedAt);
      if (old?.temperatureRangeApproximate || old?.temperature) {
        const field = old.temperatureRangeApproximate ? "temperatureRangeApproximate" : "temperature";
        pool[field] = old[field];
        pool.temperatureSource = old.temperatureSource;
      }
    }
    pools.push(pool);
  }
  if (!pools.length) return;
  return { pools, schedules: [], notes: note ? [note] : [] };
}

export function harjedalenPoolDetails($, venue) {
  const card = $("main li a[href]").filter((_, node) => {
    const href = $(node).attr("href");
    return URL.canParse(href, venue.directory) && new URL(href, venue.directory).href === venue.url;
  });
  const description = normal(card.find("p").text());
  if (card.length !== 1 || !description) throw new Error("Missing municipal directory entry for " + venue.name);
  const items = description.toLocaleLowerCase("sv").split(/\s*[,;]\s*/u);
  return {
    pools: items.includes("simbassäng") ? [{ name: "Simbassäng" }] : [],
    amenities: items.includes("bastu") ? ["sauna"] : [],
    notes: [],
  };
}

const rosenlundBasins = new Map([
  ["Simbassäng", "lap"], ["Hoppbassäng", "diving"], ["Undervisningsbassäng", "teaching"], ["Äventyrsbadet", "leisure"],
]);

export function rosenlundPoolDetails($, source) {
  const pools = [], notes = [], amenities = [];
  if ($("link[rel=canonical]").attr("href") === source) {
    const descriptions = $("main p").toArray().map(node => normal($(node).text()));
    if (descriptions.some(row => /I hoppbassängen finns [^.]*hopptorn med avsatser/iu.test(row))) amenities.push("divingTower");
    if (descriptions.some(row => /^Café Doppet ligger intill entrékassan/iu.test(row))) amenities.push("cafe");
    if (descriptions.some(row => /^Här finns [^.]*relaxavdelning\p{L}* med en varmare bassäng och bubbelpool/iu.test(row))) amenities.push("hotTub");
    for (const heading of $("main .sol-collapsible-header h2")) {
      const name = normal($(heading).text()), kind = rosenlundBasins.get(name);
      if (!kind) continue;
      const panel = $(heading).closest(".sv-script-portlet").next(".sol-decoration-expand");
      const rows = panel.find("li").toArray().map(node => normal($(node).text()));
      const temperature = rows.find(row => /^Temperatur:\s*\d+(?:[,.]\d+)?(?:\s*[-–]\s*\d+(?:[,.]\d+)?)? grader\.?$/iu.test(row));
      const length = rows.find(row => /^(?:Storlek|Längd):/iu.test(row))?.match(/:\s*(\d+(?:[,.]\d+)?)\s*(?:x|m\b)/iu);
      const teachingArea = name === "Undervisningsbassäng" && rows.find(row => /^Mått inomhus:/iu.test(row));
      const teachingLengths = teachingArea
        ? Array.from(teachingArea.matchAll(/\blängd:\s*(\d+(?:[,.]\d+)?)\s*[x×]\s*\d+(?:[,.]\d+)?\s*m\b/giu), match => number(match[1]))
        : [];
      const lanes = rows.find(row => /^Banor:/iu.test(row));
      const publicLanes = lanes?.match(/^Banor:\s*(\d+) stycken för träning och motionssim\b/iu);
      const basinLength = length ? number(length[1]) : teachingLengths[0];
      pools.push({ name, kind, ...poolMeasurements(temperature ?? ""), ...(basinLength && { length: basinLength }),
        ...(publicLanes && { lanes: Number(publicLanes[1]) }) });
      if (teachingLengths.length === 2 && descriptions.some(row => /\bhopp- och plaskbassäng\b/iu.test(row))) {
        pools.push({ name: "Plaskbassäng", kind: "leisure", length: teachingLengths[1] });
      }
      if (publicLanes) notes.push(name + " – " + lanes);
      const massage = name === "Äventyrsbadet" && rows.find(row => /^Massagepool:/iu.test(row));
      if (massage) pools.push({ name: "Massagepool i äventyrsbadet", kind: "leisure", ...poolMeasurements(/^Massagepool:\s*[\d., –-]+ grader\.?$/iu.test(massage) ? massage : "") });
    }
  }
  return { pools, notes, amenities, schedules: [] };
}

export function norrahammarPoolDetails($, source) {
  const pools = [], amenities = [];
  if ($("link[rel=canonical]").attr("href") === source) {
    const inventory = $("main .sv-text-portlet-content li").filter((_, node) => /^Simbassäng:/iu.test(normal($(node).text()))).first().parent("ul");
    for (const node of inventory.children("li")) {
      const row = normal($(node).text());
      const name = /^(Simbassäng|Barnpool):/u.exec(row)?.[1] ?? (/^Relaxavdelning:\s*Massagepool\b/u.test(row) ? "Massagepool i relaxavdelningen" : undefined);
      if (!name) continue;
      const water = row.match(/\bVattentemperatur\s+(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)? grader)(?:\.|$)/iu);
      const size = row.match(/^Simbassäng:\s*(\d+(?:[.,]\d+)?)\s*x\s*\d+(?:[.,]\d+)? meter\b/iu);
      pools.push({ name, kind: name === "Simbassäng" ? "lap" : "leisure", ...poolMeasurements(water?.[1] ?? ""), ...(size && { length: number(size[1]) }) });
      if (name === "Massagepool i relaxavdelningen") amenities.push("relaxArea");
    }
  }
  return { pools, notes: [], amenities, schedules: [] };
}
export function sommarlandPoolDetails($, url) {
  if ($("link[rel=canonical]").attr("href") !== url || normal($("main h1").first().text()) !== "Attraktioner") return;
  // The park describes Nedre Sagopool as a slide landing pool only.
  const attractions = [["vagpoolen", "Vågpoolen"], ["ovre-sagopool", "Övre Sagopool"], ["mellan-sagopool", "Mellan Sagopool"]];
  const linked = new Set($("main a[href^='/attraktioner/']").toArray().map(node => $(node).attr("href").split("/").at(-1)));
  const pools = attractions.filter(([path]) => linked.has(path)).map(([, name]) => ({ name, kind: "leisure" }));
  if (pools.length) return { pools, notes: [], schedules: [] };
}
